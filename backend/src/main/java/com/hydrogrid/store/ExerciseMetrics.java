package com.hydrogrid.store;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.EnumMap;
import java.util.Locale;
import java.util.Map;

@Component
class ExerciseMetrics {
    enum DispatchStrategy { SINGLE_UNIT, MULTI_UNIT }
    enum SyncOperation { SOS, MISSION, FLEET_MISSION }

    private record Receipts(Counter accepted, Counter replayed) {}

    private final Map<DispatchStrategy, Counter> confirmations = new EnumMap<>(DispatchStrategy.class);
    private final Map<SyncOperation, Receipts> receipts = new EnumMap<>(SyncOperation.class);

    ExerciseMetrics(MeterRegistry registry) {
        for (DispatchStrategy strategy : DispatchStrategy.values()) {
            confirmations.put(strategy, Counter.builder("hydrogrid.dispatch.confirmations")
                    .description("Committed exercise dispatch confirmations")
                    .tag("strategy", tag(strategy))
                    .register(registry));
        }
        for (SyncOperation operation : SyncOperation.values()) {
            receipts.put(operation, new Receipts(receiptCounter(registry, operation, "accepted"),
                    receiptCounter(registry, operation, "replayed")));
        }
    }

    void dispatchConfirmed(DispatchStrategy strategy) {
        afterCommit(confirmations.get(strategy));
    }

    void syncReceipt(SyncOperation operation, boolean replayed) {
        Receipts counters = receipts.get(operation);
        afterCommit(replayed ? counters.replayed() : counters.accepted());
    }

    private static Counter receiptCounter(MeterRegistry registry, SyncOperation operation, String outcome) {
        return Counter.builder("hydrogrid.sync.receipts")
                .description("Committed exercise SOS and mission receipts for immediate submissions and device queue replay")
                .tags("operation", tag(operation), "outcome", outcome)
                .register(registry);
    }

    private static String tag(Enum<?> value) {
        return value.name().toLowerCase(Locale.ROOT);
    }

    private static void afterCommit(Counter counter) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                counter.increment();
            }
        });
    }
}
