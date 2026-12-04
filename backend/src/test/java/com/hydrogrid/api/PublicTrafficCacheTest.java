package com.hydrogrid.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.data.redis.RedisConnectionFailureException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class PublicTrafficCacheTest {
    @Test
    @SuppressWarnings("unchecked")
    void roundTripAndExpiry() throws Exception {
        var redis = mock(StringRedisTemplate.class);
        ValueOperations<String, String> values = mock(ValueOperations.class);
        when(redis.opsForValue()).thenReturn(values);
        var mapper = new ObjectMapper().findAndRegisterModules();
        var metrics = new SimpleMeterRegistry();
        var cache = new PublicTrafficCache(redis, mapper, metrics);
        var snapshot = new TrafficFeed.Snapshot("available", Instant.parse("2026-12-04T00:00:00Z"), null, List.of());
        cache.write(snapshot);
        String json = mapper.writeValueAsString(snapshot);
        verify(values).set(anyString(), eq(json), eq(Duration.ofMinutes(5)));
        when(values.get(anyString())).thenReturn(json);
        assertEquals(snapshot, cache.read());
        assertEquals(1.0, metrics.counter("hydrogrid.redis.traffic.cache", "outcome", "hit").count());
    }

    @Test
    void redisFailureDoesNotEscape() {
        var redis = mock(StringRedisTemplate.class);
        when(redis.opsForValue()).thenThrow(new RedisConnectionFailureException("offline"));
        var metrics = new SimpleMeterRegistry();
        var cache = new PublicTrafficCache(redis, new ObjectMapper(), metrics);
        assertNull(cache.read());
        assertDoesNotThrow(() -> cache.write(new TrafficFeed.Snapshot("available", null, null, List.of())));
        assertEquals(1.0, metrics.counter("hydrogrid.redis.traffic.cache", "outcome", "read_error").count());
        assertEquals(1.0, metrics.counter("hydrogrid.redis.traffic.cache", "outcome", "write_error").count());
    }
}
