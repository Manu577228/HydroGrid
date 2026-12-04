package com.hydrogrid.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import java.time.Duration;
import io.micrometer.core.instrument.MeterRegistry;

@Component
@ConditionalOnProperty(name = "hydrogrid.redis-enabled", havingValue = "true")
class PublicTrafficCache {
    private static final String KEY = "hydrogrid:public:traffic:bengaluru:v1";
    private final StringRedisTemplate redis;
    private final ObjectMapper mapper;
    private final MeterRegistry metrics;
    PublicTrafficCache(StringRedisTemplate redis, ObjectMapper mapper, MeterRegistry metrics) {
        this.redis = redis;
        this.mapper = mapper;
        this.metrics = metrics;
    }
    TrafficFeed.Snapshot read() {
        try {
            String value = redis.opsForValue().get(KEY);
            if (value == null) { count("miss"); return null; }
            var snapshot = mapper.readValue(value, TrafficFeed.Snapshot.class);
            boolean valid = "available".equals(snapshot.status()) && snapshot.events() != null;
            count(valid ? "hit" : "miss");
            return valid ? snapshot : null;
        } catch (Exception e) {
            count("read_error");
            return null;
        }
    }
    void write(TrafficFeed.Snapshot snapshot) {
        try {
            redis.opsForValue().set(KEY, mapper.writeValueAsString(snapshot), Duration.ofMinutes(5));
        } catch (Exception e) {
            count("write_error");
            // The provider and local cache remain available when Redis is down.
        }
    }
    private void count(String outcome) {
        metrics.counter("hydrogrid.redis.traffic.cache", "outcome", outcome).increment();
    }
}
