# Optional Kafka and Redis preview

Run locally: `docker compose -f compose.yaml -f compose.streaming.yaml up -d --build`.

Kafka publishes committed realtime outbox events to hydrogrid.realtime.v1, keyed by session UUID. Publication is at least once: downstream consumers must deduplicate by event ID. Existing PostgreSQL/STOMP delivery remains independent. Pending Kafka rows are retained while Kafka is enabled; monitor backlog and disk usage. Do not mix Kafka-enabled and disabled replicas against the same database, since disabled replicas retain the original expiry behavior.

Redis shares successful public Bengaluru traffic snapshots for at most five minutes. No credentials, private GPS or SOS payloads are cached. Provider and local cache remain the fallback. Account rate limits remain PostgreSQL-backed.

The overlay is local-only, single broker, no TLS or authentication, and is not production HA. Do not expose these services publicly. Both features default off. An audit consumer records event IDs with a unique database constraint, exposes accepted/duplicate counters, and retries failed messages three times before publishing to hydrogrid.realtime.v1.DLT. Redis exposes cache outcome counters. Audit receipts require a retention policy before production; DLT payloads require restricted access and retention. Cross-replica overlay configuration, integration tests and performance measurements are follow-up work. No benchmark claims are made.

## Two replicas

Set a local JWT signing key and run `docker compose -f compose.yaml -f compose.scaling.yaml -f compose.streaming.yaml -f compose.streaming.scaling.yaml up -d --build`. Both replicas use the same broker and Redis. Scheduler pool size is three to avoid a blocked Kafka relay monopolizing the default scheduler. Unit tests cover receipt outcome handling and Redis serialization/failure fallback; these are mock-based, not broker integration evidence.

## Infrastructure smoke checks

`bash deploy/check-streaming.sh` runs against a fresh disposable Compose database in CI. It inserts synthetic outbox rows, checks broker delivery and receipts, republishes an event, stops and restarts Kafka, and checks Redis connectivity and API health during Redis downtime. It does not exercise the actual traffic provider cache during an outage or measure throughput. Never run against production or an existing local database with these fixture IDs.

## Benchmark protocol

The streaming CI job runs `bash deploy/benchmark-streaming.sh` after smoke checks on a disposable stack. It measures 200 sequential health requests per mode after 20 warmups, and a 200-event synthetic burst with database receipt latency and observed drain throughput. The enabled run precedes the disabled run on the same runner; order and runner noise are confounders. This is burst throughput, not sustained capacity, and health latency is not dispatch latency or Redis cache speed. Raw timings and JSON summary are uploaded as `streaming-benchmark`. No improvement is claimed until measurements are available.

## Observed streaming benchmark (2026-12-04)

[CI run 47291219432](https://github.com/Manu577228/HydroGrid/actions/runs/47291219432), revision `a13c6f8506f23d09b3f23409a213bc0df3d0c078`: all three jobs passed. The 200-event synthetic burst delivered 200 receipts in 11.52 seconds (17.37 events/s observed drain throughput); mean receipt latency 5.57 s, p95 10.27 s. Sequential health probes (200 per mode) measured mean/p95 3.073/3.678 ms disabled and 3.671/4.311 ms enabled. This is a single CI runner observation, not a production capacity or dispatch latency claim. Redis cache speed was not measured. The relay's batch size and polling delay limit burst drain rate; the existing scoped PostgreSQL/STOMP path remains independent.

## Relay tuning experiment

The follow-up relay uses batches of up to 100, a 250 ms fixed delay, asynchronous submission followed by bounded acknowledgement waits, and marks only acknowledged events. Failed or uncertain sends remain pending and may be replayed. The 12-second shared acknowledgement budget starts after submission; producer submission itself can block. Database locks remain held during publication. The previous measured results above are the baseline, not evidence for this tuning. Re-run the same CI benchmark to evaluate the change.
