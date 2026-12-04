# Optional Kafka and Redis preview

Run locally: `docker compose -f compose.yaml -f compose.streaming.yaml up -d --build`.

Kafka publishes committed realtime outbox events to hydrogrid.realtime.v1, keyed by session UUID. Publication is at least once: downstream consumers must deduplicate by event ID. Existing PostgreSQL/STOMP delivery remains independent. Pending Kafka rows are retained while Kafka is enabled; monitor backlog and disk usage. Do not mix Kafka-enabled and disabled replicas against the same database, since disabled replicas retain the original expiry behavior.

Redis shares successful public Bengaluru traffic snapshots for at most five minutes. No credentials, private GPS or SOS payloads are cached. Provider and local cache remain the fallback. Account rate limits remain PostgreSQL-backed.

The overlay is local-only, single broker, no TLS or authentication, and is not production HA. Do not expose these services publicly. Both features default off. Kafka consumers, DLT, cross-replica overlay configuration, integration tests and performance measurements are follow-up work. No benchmark claims are made.
