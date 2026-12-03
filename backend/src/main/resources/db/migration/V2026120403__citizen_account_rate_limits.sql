CREATE TABLE citizen_account_rate_limits (
    bucket bytea PRIMARY KEY CHECK (octet_length(bucket) = 32),
    attempts smallint NOT NULL CHECK (attempts BETWEEN 1 AND 120),
    expires_at timestamptz NOT NULL
);

CREATE INDEX citizen_account_rate_limits_expiry_idx ON citizen_account_rate_limits (expires_at);
