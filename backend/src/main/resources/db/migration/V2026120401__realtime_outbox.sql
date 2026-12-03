CREATE TABLE realtime_outbox (
    id uuid PRIMARY KEY,
    session_id uuid NOT NULL REFERENCES demo_sessions(id) ON DELETE CASCADE,
    event_type varchar(64) NOT NULL,
    entity_id uuid,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX realtime_outbox_created_idx ON realtime_outbox (created_at, id);
CREATE INDEX realtime_outbox_session_idx ON realtime_outbox (session_id);

CREATE TABLE realtime_delivery_receipts (
    event_id uuid NOT NULL REFERENCES realtime_outbox(id) ON DELETE CASCADE,
    instance_id varchar(64) NOT NULL,
    PRIMARY KEY (event_id, instance_id)
);
