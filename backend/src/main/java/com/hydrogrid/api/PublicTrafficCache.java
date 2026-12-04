package com.hydrogrid.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import java.time.Duration;

@Component
@ConditionalOnProperty(name = "hydrogrid.redis-enabled", havingValue = "true")
class PublicTrafficCache {
    private static final String KEY = "hydrogrid:public:traffic:bengaluru:v1";
    private final StringRedisTemplate redis;
    private final ObjectMapper mapper;
    PublicTrafficCache(StringRedisTemplate redis, ObjectMapper mapper) {
        this.redis = redis;
        this.mapper = mapper;
    }
    TrafficFeed.Snapshot read() {
        try {
            String value = redis.opsForValue().get(KEY);
            if (value == null) return null;
            var snapshot = mapper.readValue(value, TrafficFeed.Snapshot.class);
            return "available".equals(snapshot.status()) && snapshot.events() != null ? snapshot : null;
        } catch (Exception e) {
            return null;
        }
    }
    void write(TrafficFeed.Snapshot snapshot) {
        try {
            redis.opsForValue().set(KEY, mapper.writeValueAsString(snapshot), Duration.ofMinutes(5));
        } catch (Exception e) {
            // The provider and local cache remain available when Redis is down.
        }
    }
}
