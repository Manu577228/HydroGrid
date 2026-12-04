package com.hydrogrid.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.TopicPartition;

@Configuration
@ConditionalOnProperty(name = "hydrogrid.kafka-enabled", havingValue = "true")
class KafkaRecoveryConfiguration {
    @Bean
    NewTopic realtimeTopic() {
        return TopicBuilder.name("hydrogrid.realtime.v1").partitions(3).replicas(1).build();
    }
    @Bean
    NewTopic realtimeDeadLetterTopic() {
        return TopicBuilder.name("hydrogrid.realtime.v1.DLT").partitions(3).replicas(1).build();
    }
    @Bean
    DefaultErrorHandler kafkaErrorHandler(KafkaTemplate<String, String> template) {
        var recoverer = new DeadLetterPublishingRecoverer(template,
                (record, error) -> new TopicPartition("hydrogrid.realtime.v1.DLT", record.partition()));
        recoverer.setFailIfSendResultIsError(true);
        return new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 3L));
    }
}
