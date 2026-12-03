package com.hydrogrid.store;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;

@Component
public class AccountRateLimiter {
    private static final String HMAC = "HmacSHA256";
    private static final String KEY_CONTEXT = "hydrogrid/citizen-account-rate-limits/v1";
    private static final int CLEANUP_BATCH_SIZE = 2_048;
    private static final int CLEANUP_BATCHES = 4;
    private final JdbcClient database;
    private final SecretKey bucketKey;

    public enum Axis {
        REGISTER_ADDRESS(5), LOGIN_ADDRESS(20), LOGIN_EMAIL(8), REFRESH_ADDRESS(120);

        private final int maximum;

        Axis(int maximum) {
            this.maximum = maximum;
        }
    }

    public AccountRateLimiter(JdbcClient database, @Qualifier("hydroGridTokenKey") SecretKey tokenKey) {
        this.database = database;
        this.bucketKey = new SecretKeySpec(hmac(tokenKey, KEY_CONTEXT), HMAC);
    }

    public boolean allow(Axis axis, String identity) {
        var bucket = hmac(bucketKey, axis.name() + ":" + identity);
        return database.sql("""
                INSERT INTO citizen_account_rate_limits AS rate (bucket, attempts, expires_at)
                VALUES (:bucket, 1, statement_timestamp() + INTERVAL '10 minutes')
                ON CONFLICT (bucket) DO UPDATE SET
                    attempts = CASE WHEN rate.expires_at <= statement_timestamp()
                                    THEN 1 ELSE rate.attempts + 1 END,
                    expires_at = CASE WHEN rate.expires_at <= statement_timestamp()
                                      THEN EXCLUDED.expires_at ELSE rate.expires_at END
                WHERE rate.expires_at <= statement_timestamp() OR rate.attempts < :maximum
                """)
                .param("bucket", bucket).param("maximum", axis.maximum).update() == 1;
    }

    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT1M")
    public void clearExpired() {
        for (int batch = 0; batch < CLEANUP_BATCHES; batch++) {
            int deleted = database.sql("""
                    WITH expired AS (
                        SELECT bucket FROM citizen_account_rate_limits
                        WHERE expires_at <= statement_timestamp()
                        ORDER BY expires_at
                        LIMIT :limit
                        FOR UPDATE SKIP LOCKED
                    )
                    DELETE FROM citizen_account_rate_limits AS rate USING expired
                    WHERE rate.bucket = expired.bucket
                    """)
                    .param("limit", CLEANUP_BATCH_SIZE).update();
            if (deleted < CLEANUP_BATCH_SIZE) break;
        }
    }

    private static byte[] hmac(SecretKey key, String value) {
        try {
            var mac = Mac.getInstance(HMAC);
            mac.init(key);
            return mac.doFinal(value.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Cannot derive the citizen account rate limit key", ex);
        }
    }
}
