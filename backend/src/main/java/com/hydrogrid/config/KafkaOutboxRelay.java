package com.hydrogrid.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.slf4j.LoggerFactory;

@Component
@ConditionalOnProperty(name = "hydrogrid.kafka-enabled", havingValue = "true")
public class KafkaOutboxRelay {
    private final JdbcClient db;
    private final KafkaTemplate<String, String> kafka;
    private final ObjectMapper mapper;
    public KafkaOutboxRelay(JdbcClient db, KafkaTemplate<String, String> kafka, ObjectMapper mapper) {
        this.db = db;
        this.kafka = kafka;
        this.mapper = mapper;
    }
    @Scheduled(fixedDelayString = "${HYDROGRID_KAFKA_POLL_DELAY:PT0.25S}")
    @Transactional
    public void relay() {
        var pending = db.sql("""
                SELECT id, session_id, event_type, entity_id FROM realtime_outbox
                WHERE kafka_published_at IS NULL
                ORDER BY created_at, id LIMIT 100 FOR UPDATE SKIP LOCKED
                """).query((r, i) -> new Event(r.getObject("id", UUID.class),
                r.getObject("session_id", UUID.class), r.getString("event_type"),
                r.getObject("entity_id", UUID.class))).list();
        var sends = new java.util.ArrayList<java.util.concurrent.CompletableFuture<org.springframework.kafka.support.SendResult<String, String>>>(pending.size());
        try {
            for (var event : pending) {
                sends.add(kafka.send("hydrogrid.realtime.v1", event.sessionId().toString(), mapper.writeValueAsString(event)));
            }
        } catch (Exception e) {
            LoggerFactory.getLogger(getClass()).warn("Kafka batch submission deferred: {}", e.getClass().getSimpleName());
        }
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(12);
        for (int i = 0; i < sends.size(); i++) {
            var event = pending.get(i);
            try {
                sends.get(i).get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            } catch (Exception e) {
                LoggerFactory.getLogger(getClass()).warn("Kafka outbox delivery deferred: {}", e.getClass().getSimpleName());
                continue;
            }
            db.sql("UPDATE realtime_outbox SET kafka_published_at = now() WHERE id = :id")
                    .param("id", event.id()).update();
        }
    }
    public record Event(UUID id, UUID sessionId, String type, UUID entityId) {}
}
