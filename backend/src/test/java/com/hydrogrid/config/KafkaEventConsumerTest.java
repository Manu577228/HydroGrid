package com.hydrogrid.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class KafkaEventConsumerTest {
    @Test
    void duplicateReceiptIsCountedWithoutRepeatingInsertEffect() throws Exception {
        var db = mock(JdbcClient.class);
        var statement = mock(JdbcClient.StatementSpec.class);
        when(db.sql(anyString())).thenReturn(statement);
        when(statement.param(eq("id"), any(UUID.class))).thenReturn(statement);
        when(statement.update()).thenReturn(1, 0);
        var mapper = new ObjectMapper();
        var metrics = new SimpleMeterRegistry();
        var consumer = new KafkaEventConsumer(db, mapper, metrics);
        var event = new KafkaOutboxRelay.Event(UUID.randomUUID(), UUID.randomUUID(), "incident", null);
        String payload = mapper.writeValueAsString(event);
        consumer.consume(payload);
        consumer.consume(payload);
        assertEquals(1.0, metrics.counter("hydrogrid.kafka.events", "outcome", "accepted").count());
        assertEquals(1.0, metrics.counter("hydrogrid.kafka.events", "outcome", "duplicate").count());
    }
    @Test
    void invalidEventNeverTouchesDatabase() {
        var db = mock(JdbcClient.class);
        var consumer = new KafkaEventConsumer(db, new ObjectMapper(), new SimpleMeterRegistry());
        assertThrows(IllegalArgumentException.class, () -> consumer.consume("{}"));
        verifyNoInteractions(db);
    }
}
