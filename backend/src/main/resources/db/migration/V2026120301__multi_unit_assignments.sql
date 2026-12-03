-- Additive schema; existing single-unit missions remain unchanged.
-- Future dispatch transactions must reserve rescue_units and insert assignments atomically.
CREATE TABLE incident_unit_assignments (
    session_id uuid NOT NULL,
    incident_id uuid NOT NULL,
    unit_id uuid NOT NULL,
    allocated_people integer NOT NULL CHECK (allocated_people > 0),
    status text NOT NULL DEFAULT 'ASSIGNED'
        CHECK (status IN ('ASSIGNED', 'EN_ROUTE', 'ON_SCENE', 'RESOLVED')),
    assigned_at timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz,
    CHECK ((status = 'RESOLVED') = (resolved_at IS NOT NULL)),
    PRIMARY KEY (session_id, incident_id, unit_id),
    FOREIGN KEY (session_id, incident_id)
        REFERENCES incidents(session_id, id) ON DELETE CASCADE,
    FOREIGN KEY (session_id, unit_id)
        REFERENCES rescue_units(session_id, id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX incident_unit_assignments_active_unit_idx
    ON incident_unit_assignments(session_id, unit_id)
    WHERE status <> 'RESOLVED';

CREATE TABLE incident_unit_actions (
    session_id uuid NOT NULL,
    client_id uuid NOT NULL,
    incident_id uuid NOT NULL,
    unit_id uuid NOT NULL,
    status text NOT NULL CHECK (status IN ('EN_ROUTE', 'ON_SCENE', 'RESOLVED')),
    PRIMARY KEY (session_id, client_id),
    FOREIGN KEY (session_id, incident_id, unit_id)
        REFERENCES incident_unit_assignments(session_id, incident_id, unit_id) ON DELETE CASCADE
);
