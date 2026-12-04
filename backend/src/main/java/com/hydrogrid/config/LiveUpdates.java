/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║              ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗              ║
 *  ║              ████╗ ████║██╔══██╗████╗  ██║██║   ██║              ║
 *  ║              ██╔████╔██║███████║██╔██╗ ██║██║   ██║              ║
 *  ║              ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║              ║
 *  ║              ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝              ║
 *  ║              ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝               ║
 *  ║                                                                  ║
 *  ║                            HYDRO GRID                            ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR     : Manu Bharadwaj                                     ║
 *  ║  GITHUB     : https://github.com/Manu577228                      ║
 *  ║  YOUTUBE    : https://www.youtube.com/@code-with-Bharadwaj       ║
 *  ║  PORTFOLIO  : https://manu-bharadwaj-portfolio.vercel.app/       ║
 *  ║  DEPLOYMENT : https://hydrogrid-response.vercel.app/             ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

package com.hydrogrid.config;

import com.hydrogrid.api.Models.Update;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Component
public class LiveUpdates {
    private final JdbcClient db;
    private final SimpMessagingTemplate messaging;
    private final SimpUserRegistry subscribers;
    private final String instance;
    @Value("${hydrogrid.kafka-enabled:false}")
    private boolean kafkaEnabled;

    public LiveUpdates(JdbcClient db, SimpMessagingTemplate messaging, SimpUserRegistry subscribers,
                       @Value("${HYDROGRID_EVENT_INSTANCE_ID:}") String instance) {
        this.db = db;
        this.messaging = messaging;
        this.subscribers = subscribers;
        this.instance = instance.isBlank() ? UUID.randomUUID().toString() : instance.strip();
        if (!this.instance.matches("[A-Za-z0-9][A-Za-z0-9._-]{0,63}")) {
            throw new IllegalArgumentException("HYDROGRID_EVENT_INSTANCE_ID must be 1–64 letters, digits, dots, hyphens or underscores");
        }
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void publish(UUID session, String type, UUID entityId) {
        db.sql("""
                INSERT INTO realtime_outbox (id, session_id, event_type, entity_id)
                VALUES (:id, :session, :type, :entity)
                """).param("id", UUID.randomUUID()).param("session", session)
                .param("type", type).param("entity", entityId).update();
    }

    @Scheduled(fixedDelayString = "${HYDROGRID_EVENT_POLL_DELAY:PT0.5S}")
    public void relay() {
        if (subscribers.getUserCount() == 0) return;
        // Read committed events that this node has yet to deliver. A higher insert
        // ID can commit before a lower one, so a monotonically advancing cursor is unsafe.
        var pending = db.sql("""
                SELECT e.id, e.session_id, e.event_type, e.entity_id
                FROM realtime_outbox e
                WHERE e.created_at >= now() - interval '15 minutes'
                  AND NOT EXISTS (
                    SELECT 1 FROM realtime_delivery_receipts r
                    WHERE r.event_id = e.id AND r.instance_id = :instance
                  )
                ORDER BY e.created_at, e.id
                LIMIT 200
                """).param("instance", instance).query((row, index) -> new OutboxEvent(
                row.getObject("session_id", UUID.class),
                new Update(row.getObject("id", UUID.class), row.getString("event_type"),
                        row.getObject("entity_id", UUID.class)))).list();
        for (var event : pending) {
            // Each replica hands the invalidation to its own broker. Delivery may
            // repeat if a process exits between the handoff and receipt commit.
            messaging.convertAndSend(WebSocketConfiguration.UPDATE_TOPIC + event.session(), event.update());
            db.sql("""
                    INSERT INTO realtime_delivery_receipts (event_id, instance_id)
                    VALUES (:event, :instance)
                    ON CONFLICT DO NOTHING
                    """).param("event", event.update().id()).param("instance", instance).update();
        }
    }

    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT1M")
    public void expire() {
        db.sql("""
                DELETE FROM realtime_outbox
                WHERE id IN (
                    SELECT id FROM realtime_outbox
                    WHERE created_at < now() - interval '30 minutes'
                      AND (NOT :kafkaEnabled OR kafka_published_at IS NOT NULL)
                    ORDER BY created_at, id LIMIT 5000
                )
                """).param("kafkaEnabled", kafkaEnabled).update();
    }

    private record OutboxEvent(UUID session, Update update) {}
}
