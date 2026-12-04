ALTER TABLE realtime_outbox ADD COLUMN kafka_published_at timestamptz;
CREATE INDEX realtime_outbox_kafka_pending_idx ON realtime_outbox (created_at, id)
    WHERE kafka_published_at IS NULL;
