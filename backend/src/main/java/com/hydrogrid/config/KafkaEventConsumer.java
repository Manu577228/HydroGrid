package com.hydrogrid.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "hydrogrid.kafka-enabled", havingValue = "true")
public class KafkaEventConsumer {
    private final JdbcClient db;
    private final ObjectMapper mapper;
    private final MeterRegistry metrics;

    public KafkaEventConsumer(JdbcClient db, ObjectMapper mapper, MeterRegistry metrics) {
        this.db = db;
        this.mapper = mapper;
        this.metrics = metrics;
    }

    @KafkaListener(topics = "hydrogrid.realtime.v1", groupId = "hydrogrid-event-audit-v1")
    public void consume(String payload) throws Exception {
        var event = mapper.readValue(payload, KafkaOutboxRelay.Event.class);
        if (event.id() == null || event.sessionId() == null || event.type() == null
                || event.type().isBlank() || event.type().length() > 64) {
            throw new IllegalArgumentException("Invalid realtime event");
        }
        int inserted = db.sql("""
                INSERT INTO kafka_event_receipts (event_id) VALUES (:id)
                ON CONFLICT DO NOTHING
                """).param("id", event.id()).update();
        metrics.counter("hydrogrid.kafka.events", "outcome", inserted == 1 ? "accepted" : "duplicate").increment();
    }
}
