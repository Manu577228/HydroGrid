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

package com.hydrogrid;

import com.fasterxml.jackson.databind.JsonNode;
import io.micrometer.core.instrument.MeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.autoconfigure.actuate.observability.AutoConfigureObservability;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.WebSocket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.stream.StreamSupport;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

@Testcontainers(disabledWithoutDocker = true)
@AutoConfigureObservability
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "hydrogrid.field-access-code=" + HydroGridIntegrationTest.TEST_FIELD_CODE)
class HydroGridIntegrationTest {
    static final String TEST_FIELD_CODE = "test-only-field-workspace-access-code";
    private static final String FLOOD_CODE = "integration-test-only-flood-account-code";
    private static final String DISPATCH_CODE = "integration-test-only-dispatch-account-code";
    private static final String VIEWER_CODE = "integration-test-only-traffic-viewer-access";
    private static final String COORDINATOR_CODE = "integration-test-only-ops-coordinator-code";
    private static final String METRICS_TOKEN = "metrics-integration-test-token";

    @Container
    static final PostgreSQLContainer<?> POSTGIS = new PostgreSQLContainer<>(DockerImageName.parse(
            System.getProperty("hydrogrid.postgis.image", "postgis/postgis:16-3.5"))
            .asCompatibleSubstituteFor("postgres"));

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGIS::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGIS::getUsername);
        registry.add("spring.datasource.password", POSTGIS::getPassword);
        registry.add("HYDROGRID_ACTUATOR_EXPOSURE", () -> "health,prometheus");
        registry.add("HYDROGRID_MONITORING_TOKEN", () -> METRICS_TOKEN);
        registry.add("hydrogrid.operator-accounts", () -> String.join(",",
                "qa-flood:FLOOD:" + sha256(FLOOD_CODE), "qa-dispatch:DISPATCH:" + sha256(DISPATCH_CODE),
                "qa-coordinator:COORDINATOR:" + sha256(COORDINATOR_CODE),
                "qa-viewer:TRAFFIC_VIEWER:" + sha256(VIEWER_CODE)));
    }

    @Autowired
    TestRestTemplate http;

    @Autowired
    SimpUserRegistry subscribers;

    @Autowired
    MeterRegistry metrics;

    @Autowired
    org.springframework.jdbc.core.simple.JdbcClient jdbc;

    @Autowired
    org.springframework.transaction.PlatformTransactionManager transactions;

    @Autowired
    com.hydrogrid.config.LiveUpdates liveUpdates;

    @LocalServerPort
    int port;

    @Test
    void outboxRollsBackAndDeliversIndependentlyToEachReplica() {
        UUID session = UUID.randomUUID();
        token(session, "COORDINATOR");
        UUID entity = UUID.randomUUID();
        var tx = new org.springframework.transaction.support.TransactionTemplate(transactions);
        tx.executeWithoutResult(status -> {
            liveUpdates.publish(session, "QA_ROLLBACK", entity);
            status.setRollbackOnly();
        });
        assertThat(jdbc.sql("SELECT count(*) FROM realtime_outbox WHERE entity_id = :entity")
                .param("entity", entity).query(Long.class).single()).isZero();

        var brokerA = org.mockito.Mockito.mock(org.springframework.messaging.simp.SimpMessagingTemplate.class);
        var brokerB = org.mockito.Mockito.mock(org.springframework.messaging.simp.SimpMessagingTemplate.class);
        var registry = org.mockito.Mockito.mock(SimpUserRegistry.class);
        org.mockito.Mockito.when(registry.getUserCount()).thenReturn(1);
        var a = new com.hydrogrid.config.LiveUpdates(jdbc, brokerA, registry, "qa-" + UUID.randomUUID());
        var b = new com.hydrogrid.config.LiveUpdates(jdbc, brokerB, registry, "qa-" + UUID.randomUUID());
        tx.executeWithoutResult(status -> liveUpdates.publish(session, "QA_COMMIT", entity));
        var event = jdbc.sql("SELECT id FROM realtime_outbox WHERE entity_id = :entity")
                .param("entity", entity).query(UUID.class).single();
        var update = new com.hydrogrid.api.Models.Update(event, "QA_COMMIT", entity);
        String topic = "/topic/updates/" + session;
        // Drain any earlier fixture events as well as the event under test.
        await().atMost(Duration.ofSeconds(10)).untilAsserted(() -> {
            a.relay();
            b.relay();
            org.mockito.Mockito.verify(brokerA).convertAndSend(topic, update);
            org.mockito.Mockito.verify(brokerB).convertAndSend(topic, update);
        });
        a.relay();
        b.relay();
        org.mockito.Mockito.verify(brokerA, org.mockito.Mockito.times(1)).convertAndSend(topic, update);
        org.mockito.Mockito.verify(brokerB, org.mockito.Mockito.times(1)).convertAndSend(topic, update);
    }

    @Test
    void outboxRetriesFailedBrokerHandoffWithoutRecordingPrematureReceipt() {
        UUID session = UUID.randomUUID();
        token(session, "COORDINATOR");
        UUID entity = UUID.randomUUID();
        String instance = "qa-" + UUID.randomUUID();
        var broker = org.mockito.Mockito.mock(org.springframework.messaging.simp.SimpMessagingTemplate.class);
        var registry = org.mockito.Mockito.mock(SimpUserRegistry.class);
        org.mockito.Mockito.when(registry.getUserCount()).thenReturn(1);
        var relay = new com.hydrogrid.config.LiveUpdates(jdbc, broker, registry, instance);
        var tx = new org.springframework.transaction.support.TransactionTemplate(transactions);
        tx.executeWithoutResult(status -> liveUpdates.publish(session, "QA_RETRY", entity));
        UUID event = jdbc.sql("SELECT id FROM realtime_outbox WHERE entity_id = :entity")
                .param("entity", entity).query(UUID.class).single();
        var update = new com.hydrogrid.api.Models.Update(event, "QA_RETRY", entity);
        String topic = "/topic/updates/" + session;
        org.mockito.Mockito.doThrow(new IllegalStateException("test broker unavailable"))
                .doNothing().when(broker).convertAndSend(topic, update);

        // Earlier fixture events may occupy the first batch. Drain until the
        // deliberately failing handoff is reached.
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> {
            for (int batch = 0; batch < 100; batch++) relay.relay();
        }).isInstanceOf(IllegalStateException.class).hasMessage("test broker unavailable");
        assertThat(jdbc.sql("""
                SELECT count(*) FROM realtime_delivery_receipts
                WHERE event_id = :event AND instance_id = :instance
                """).param("event", event).param("instance", instance).query(Long.class).single()).isZero();

        // Reconstruct the relay with the same identity to exercise restart recovery.
        var restarted = new com.hydrogrid.config.LiveUpdates(jdbc, broker, registry, instance);
        restarted.relay();
        restarted.relay();
        org.mockito.Mockito.verify(broker, org.mockito.Mockito.times(2)).convertAndSend(topic, update);
        assertThat(jdbc.sql("""
                SELECT count(*) FROM realtime_delivery_receipts
                WHERE event_id = :event AND instance_id = :instance
                """).param("event", event).param("instance", instance).query(Long.class).single()).isEqualTo(1L);
    }

    @Test
    void healthRemainsPublicAndMetricsRequireDedicatedAuthorization() {
        for (String path : List.of("/actuator/health", "/actuator/health/liveness", "/actuator/health/readiness")) {
            var probe = http.getForEntity(path, JsonNode.class);
            assertThat(probe.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(probe.getBody().path("status").asText()).isEqualTo("UP");
            assertThat(probe.getBody().has("components")).isFalse();
        }
        String metrics = "/actuator/prometheus";
        assertThat(http.getForEntity(metrics, String.class).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get(metrics, token(UUID.randomUUID(), "COORDINATOR")).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);

        var headers = new HttpHeaders();
        String requestId = UUID.randomUUID().toString();
        headers.set("X-Request-ID", requestId);
        var health = http.exchange("/api/health", HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);
        assertThat(health.getHeaders().getFirst("X-Request-ID")).isEqualTo(requestId);
        headers.set("X-Request-ID", "invalid-request-id");
        var regenerated = http.exchange("/api/health", HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);
        assertThat(regenerated.getHeaders().getFirst("X-Request-ID")).matches("[0-9a-f-]{36}");

        headers.setBearerAuth(METRICS_TOKEN);
        var scrape = http.exchange(metrics, HttpMethod.GET, new HttpEntity<>(headers), String.class);
        assertThat(scrape.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(scrape.getBody()).contains("http_server_requests_seconds_bucket", "hikaricp_connections_active",
                "jvm_memory_used_bytes");
        assertThat(get("/actuator/env", METRICS_TOKEN).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    void fieldAccessKeepsGpsAndTestReportsPrivateAndReplaysOnlyOnce() throws Exception {
        String boardPath = "/api/field/board";
        String locationPath = "/api/field/location";
        String reportPath = "/api/field/reports";
        var status = http.getForEntity("/api/field/status", JsonNode.class);
        assertThat(status.getBody().path("available").asBoolean()).isTrue();
        assertThat(http.getForEntity(boardPath, JsonNode.class).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(get(boardPath, token(UUID.randomUUID(), "COORDINATOR")).getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(http.postForEntity("/api/field/access", Map.of("code", "incorrect"), JsonNode.class)
                .getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        String owner = fieldToken();
        String observer = fieldToken();
        String device = get(boardPath, owner).getBody().path("deviceId").asText();
        assertThat(get("/api/incidents", owner).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(post(locationPath, owner, Map.of("label", "QA handset", "lat", 95, "lng", 77.6, "accuracy", 8))
                .getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(post(locationPath, owner, Map.of("label", "QA handset", "lat", 12.97, "lng", 77.6, "accuracy", 8))
                .getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(post(locationPath, owner, Map.of("label", "QA handset", "lat", 12.98, "lng", 77.6, "accuracy", 5))
                .getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(request(locationPath, observer, null, HttpMethod.DELETE).getStatusCode())
                .isEqualTo(HttpStatus.NO_CONTENT);

        var board = get(boardPath, observer);
        assertThat(board.getHeaders().getCacheControl()).contains("no-store");
        var positions = board.getBody().path("positions");
        assertThat(positions.size()).isEqualTo(1);
        assertThat(positions.get(0).path("id").asText()).isEqualTo(device);
        assertThat(positions.get(0).path("lat").asDouble()).isEqualTo(12.98);
        assertThat(request(locationPath, owner, null, HttpMethod.DELETE).getStatusCode())
                .isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(get(boardPath, observer).getBody().path("positions").size()).isZero();

        var report = Map.of("clientId", UUID.randomUUID(), "lat", 12.97, "lng", 77.6, "accuracy", 8,
                "note", "Test only");
        var receipts = race(() -> post(reportPath, owner, report), () -> post(reportPath, owner, report));
        assertThat(receipts).allSatisfy(receipt -> assertThat(receipt.getStatusCode()).isEqualTo(HttpStatus.OK));
        String reportId = receipts.getFirst().getBody().path("id").asText();
        assertThat(receipts.getLast().getBody().path("id").asText()).isEqualTo(reportId);
        var reports = get(boardPath, observer).getBody().path("reports");
        assertThat(reports.size()).isEqualTo(1);
        assertThat(reports.get(0).path("id").asText()).isEqualTo(reportId);
    }

    private String fieldToken() {
        var response = http.postForEntity("/api/field/access", Map.of("code", TEST_FIELD_CODE), JsonNode.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return response.getBody().path("token").asText();
    }

    @Test
    void operatorObservationsRequireTheCorrectScopeAndPreserveFreshProvenance() {
        String boardPath = "/api/ops/board";
        String observationsPath = "/api/ops/observations";
        assertThat(http.getForEntity("/api/ops/status", JsonNode.class).getBody().path("available").asBoolean()).isTrue();
        assertThat(http.getForEntity(boardPath, JsonNode.class).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(get(boardPath, fieldToken()).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get(boardPath, token(UUID.randomUUID(), "COORDINATOR")).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        var wrongAccount = http.postForEntity("/api/ops/access", Map.of("operator", "qa-flood", "code", DISPATCH_CODE), JsonNode.class);
        assertThat(wrongAccount.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        String flood = operatorToken("qa-flood", FLOOD_CODE);
        String dispatch = operatorToken("qa-dispatch", DISPATCH_CODE);
        assertThat(get("/api/field/board", flood).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get("/api/ops/traffic-feed", flood).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get("/api/ops/traffic-feed", operatorToken("qa-coordinator", COORDINATOR_CODE))
                .getBody().path("status").asText()).isEqualTo("not_configured");
        var board = get(boardPath, flood);
        assertThat(board.getHeaders().getCacheControl()).contains("no-store");
        assertThat(board.getBody().path("scope").asText()).isEqualTo("FLOOD");

        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        String site = "test-" + UUID.randomUUID();
        var observation = Map.of("kind", "FLOOD", "siteId", site, "label", "QA water depth site",
                "lat", 12.98, "lng", 77.60, "observedAt", now, "sourceRef", "qa-reading-1", "value", 24);
        assertThat(post(observationsPath, dispatch, observation).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        var saved = post(observationsPath, flood, observation);
        assertThat(saved.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(saved.getBody().path("reportedBy").asText()).isEqualTo("qa-flood");
        assertThat(Instant.parse(saved.getBody().path("expiresAt").asText())).isEqualTo(now.plus(Duration.ofMinutes(30)));
        assertThat(post(observationsPath, flood, observation).getBody()).isEqualTo(saved.getBody());

        String viewer = operatorToken("qa-viewer", VIEWER_CODE);
        assertThat(get(boardPath, viewer).getBody().path("observations").isEmpty()).isTrue();
        assertThat(get("/api/ops/traffic-feed", viewer).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(post(observationsPath, viewer, observation).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);

        var older = new java.util.HashMap<String, Object>(observation);
        older.put("observedAt", now.minusSeconds(60));
        older.put("sourceRef", "qa-older-reading");
        assertThat(post(observationsPath, flood, older).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        var matching = StreamSupport.stream(get(boardPath, flood).getBody().path("observations").spliterator(), false)
                .filter(row -> site.equals(row.path("siteId").asText())).toList();
        assertThat(matching).singleElement().satisfies(row -> {
            assertThat(row.path("sourceRef").asText()).isEqualTo("qa-reading-1");
            assertThat(row.path("value").asDouble()).isEqualTo(24);
        });
    }

    @Test
    void operatorHandoffRequiresDispatcherAndReplaysOrderedTransitions() throws Exception {
        String path = "/api/ops/handoffs";
        String flood = operatorToken("qa-flood", FLOOD_CODE);
        String dispatch = operatorToken("qa-dispatch", DISPATCH_CODE);
        String coordinator = operatorToken("qa-coordinator", COORDINATOR_CODE);
        UUID id = UUID.randomUUID();
        String reference = "QA-EXTERNAL-" + id;
        var relay = Map.of("id", id, "reference", reference, "state", "RELAYED");
        var acknowledge = Map.of("id", id, "reference", reference, "expectedState", "RELAYED", "state", "ACKNOWLEDGED");
        var close = Map.of("id", id, "reference", reference, "expectedState", "ACKNOWLEDGED", "state", "CLOSED");

        assertThat(post(path, flood, relay).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(post(path, dispatch, acknowledge).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(post(path, dispatch, relay).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(post(path, dispatch, close).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        var attempts = race(() -> post(path, dispatch, acknowledge), () -> post(path, coordinator, acknowledge));
        assertThat(attempts).allSatisfy(response -> assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK));
        assertThat(attempts.getFirst().getBody()).isEqualTo(attempts.getLast().getBody());
        assertThat(post(path, coordinator, close).getBody().path("state").asText()).isEqualTo("CLOSED");

        assertThat(get("/api/ops/board", flood).getBody().path("handoffs").isEmpty()).isTrue();
        var handoffs = get("/api/ops/board", dispatch).getBody().path("handoffs");
        assertThat(StreamSupport.stream(handoffs.spliterator(), false)
                .filter(row -> id.toString().equals(row.path("id").asText())).toList()).singleElement()
                .satisfies(row -> assertThat(row.path("state").asText()).isEqualTo("CLOSED"));
    }

    private String operatorToken(String operator, String code) {
        var access = http.postForEntity("/api/ops/access", Map.of("operator", operator, "code", code), JsonNode.class);
        assertThat(access.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(access.getHeaders().getCacheControl()).contains("no-store");
        return access.getBody().path("token").asText();
    }

    private static String sha256(String input) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    @Test
    void dashboardHoursMatchBengaluruTimeAndRemainScopedToTheirExercise() {
        UUID exercise = UUID.randomUUID();
        String coordinator = token(exercise, "COORDINATOR");
        String dashboard = "/api/dashboard?hours=24";
        var initial = get(dashboard, coordinator);
        assertThat(initial.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(initial.getBody().path("summary").path("active").asInt()).isEqualTo(6);
        assertThat(initial.getBody().path("summary").path("medianDispatch").isNull()).isTrue();
        assertThat(initial.getBody().path("activity")).allSatisfy(bucket ->
                assertThat(Instant.parse(bucket.path("bucket").asText()).atZone(ZoneId.of("Asia/Kolkata")).getMinute())
                        .isZero());
        assertThat(StreamSupport.stream(initial.getBody().path("activity").spliterator(), false)
                .mapToInt(bucket -> bucket.path("reported").asInt()).sum()).isEqualTo(6);

        String reportId = createIncident(coordinator);
        String review = "/api/incidents/" + reportId;
        var reviewed = post(review + "/triage", coordinator, Map.of("severity", "HIGH", "reason", "Field verification"));
        assertThat(reviewed.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(get(review + "/timeline", coordinator).getBody().toString()).contains("Field verification");
        assertThat(get(dashboard, coordinator).getBody().path("summary").path("active").asInt()).isEqualTo(7);
        assertThat(get(dashboard, token(UUID.randomUUID(), "COORDINATOR"))
                .getBody().path("summary").path("active").asInt()).isEqualTo(6);
        assertThat(get(dashboard, token(exercise, "CITIZEN")).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    void stompDeliversCommittedUpdatesAndRejectsOtherSessions() throws Exception {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        var inbox = new StompInbox();
        try (var client = HttpClient.newHttpClient()) {
            var socket = client.newWebSocketBuilder().connectTimeout(Duration.ofSeconds(5))
                    .subprotocols("v12.stomp")
                    .buildAsync(URI.create("ws://localhost:" + port + "/ws"), inbox).get(5, TimeUnit.SECONDS);
            try {
                socket.sendText("CONNECT\naccept-version:1.2\nAuthorization:Bearer " + coordinator + "\n\n\0", true).join();
                assertThat(inbox.next()).startsWith("CONNECTED");
                String topic = "/topic/updates/" + session;

                socket.sendText("SUBSCRIBE\nid:1\ndestination:" + topic + "\n\n\0", true).join();
                await().atMost(Duration.ofSeconds(5))
                        .until(() -> !subscribers.findSubscriptions(subscription -> subscription.getDestination().equals(topic)).isEmpty());
                String incident = createIncident(coordinator);
                assertThat(inbox.next()).startsWith("MESSAGE").contains(topic, "SOS_REPORTED", incident);

                socket.sendText("SUBSCRIBE\nid:2\ndestination:/topic/updates/" + UUID.randomUUID() + "\n\n\0", true).join();
                assertThat(inbox.next()).startsWith("ERROR");
            } finally {
                socket.abort();
            }
        }
    }

    @Test
    void duplicateSosIsStoredAndAuditedOnceAndSessionCannotLeak() throws Exception {
        UUID session = UUID.randomUUID();
        String citizen = token(session, "CITIZEN");
        String coordinator = token(session, "COORDINATOR");
        var report = report(UUID.randomUUID());
        double accepted = receipts("sos", "accepted");
        double replayed = receipts("sos", "replayed");
        var outcomes = race(() -> post("/api/incidents", citizen, report), () -> post("/api/incidents", citizen, report));

        assertThat(outcomes).allSatisfy(outcome -> assertThat(outcome.getStatusCode()).isEqualTo(HttpStatus.OK));
        assertThat(receipts("sos", "accepted")).isEqualTo(accepted + 1);
        assertThat(receipts("sos", "replayed")).isEqualTo(replayed + 1);
        String id = outcomes.getFirst().getBody().get("id").asText();
        assertThat(outcomes.getLast().getBody().get("id").asText()).isEqualTo(id);
        assertThat(outcomes.getFirst().getBody().get("summary").asText()).isEqualTo("Flood rescue request");
        assertThat(get("/api/incidents/" + id + "/timeline", coordinator).getBody().size()).isEqualTo(1);
        assertThat(get("/api/incidents", citizen).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);

        String otherCoordinator = token(UUID.randomUUID(), "COORDINATOR");
        assertThat(get("/api/incidents/" + id + "/timeline", otherCoordinator).getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void fleetAdvisoryIsReadOnlyAndWorkspaceScoped() {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        String incident = createIncident(coordinator);
        String other = token(UUID.randomUUID(), "COORDINATOR");
        String foreignIncident = createIncident(other);
        String path = "/api/fleet/advisory";
        var expectedIds = StreamSupport.stream(get("/api/incidents", coordinator).getBody().spliterator(), false)
                .filter(i -> "REPORTED".equals(i.path("status").asText()) && i.path("assignedUnitId").isNull())
                .map(i -> i.path("id").asText()).toList();
        var beforeUnits = get("/api/units", coordinator).getBody();
        var beforeAudit = get("/api/audit", coordinator).getBody();
        var response = get(path, coordinator);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        var advisory = response.getBody();
        assertThat(advisory.path("pending").asInt()).isEqualTo(expectedIds.size());
        assertThat(advisory.path("considered").asInt()).isEqualTo(expectedIds.size());
        assertThat(advisory.path("omittedIncidents").asInt()).isZero();
        assertThat(advisory.path("assignments").size() + advisory.path("unplannedIncidentIds").size()).isEqualTo(expectedIds.size());
        var actualIds = new java.util.ArrayList<String>();
        advisory.path("assignments").forEach(a -> actualIds.add(a.path("incidentId").asText()));
        advisory.path("unplannedIncidentIds").forEach(a -> actualIds.add(a.asText()));
        assertThat(actualIds).containsExactlyInAnyOrderElementsOf(expectedIds);
        assertThat(advisory.toString()).contains(incident).doesNotContain(foreignIncident);
        assertThat(get("/api/units", coordinator).getBody()).isEqualTo(beforeUnits);
        assertThat(get("/api/audit", coordinator).getBody()).isEqualTo(beforeAudit);
        assertThat(get(path, token(session, "RESPONDER")).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(http.getForEntity(path, JsonNode.class).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(get(path, other).getBody().toString()).contains(foreignIncident).doesNotContain(incident);
    }

    @Test
    void multiUnitPlanIsScopedAndDoesNotReserveUnits() {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        String incident = createIncident(coordinator);
        String path = "/api/incidents/" + incident + "/multi-unit-plan";
        var before = get("/api/units", coordinator).getBody();
        var response = get(path, coordinator);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().has("feasible")).isTrue();
        assertThat(response.getBody().path("requested").asInt()).isPositive();
        assertThat(get("/api/units", coordinator).getBody()).isEqualTo(before);
        assertThat(get(path, token(session, "RESPONDER")).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get(path, token(UUID.randomUUID(), "COORDINATOR")).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(http.getForEntity(path, JsonNode.class).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Autowired
    org.springframework.jdbc.core.simple.JdbcClient fleetDb;

    @Test
    void fleetDispatchRaceAndIndividualMissionReplay() throws Exception {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        String responder = token(session, "RESPONDER");
        String a = createIncident(coordinator);
        String b = createIncident(coordinator);
        // Controlled fixture: exactly two eligible units, neither sufficient alone.
        fleetDb.sql("UPDATE rescue_units SET status = 'BUSY' WHERE session_id = :session")
                .param("session", session).update();
        var node = fleetDb.sql("SELECT node_id FROM incidents WHERE id = :id")
                .param("id", UUID.fromString(a)).query(String.class).single();
        var ids = List.of(UUID.randomUUID(), UUID.randomUUID());
        for (UUID id : ids) {
            fleetDb.sql("""
                    INSERT INTO rescue_units(id, session_id, name, node_id, capacity, equipment, status)
                    VALUES (:id, :session, 'Fleet test', :node, 2, ARRAY['BOAT','MEDICAL'], 'AVAILABLE')
                    """).param("id", id).param("session", session).param("node", node).update();
        }
        var body = Map.of("unitIds", ids);
        String first = "/api/incidents/" + a;
        String second = "/api/incidents/" + b;
        double confirmations = dispatchConfirmations("multi_unit");
        double accepted = receipts("fleet_mission", "accepted");
        double replayed = receipts("fleet_mission", "replayed");
        assertThat(post(first + "/multi-unit-dispatch", responder, body).getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
        var results = race(() -> post(first + "/multi-unit-dispatch", coordinator, body),
                () -> post(second + "/multi-unit-dispatch", coordinator, body));
        assertThat(results.stream().map(r -> r.getStatusCode().value()).toList())
                .containsExactlyInAnyOrder(204, 409);
        assertThat(dispatchConfirmations("multi_unit")).isEqualTo(confirmations + 1);
        String winner = results.getFirst().getStatusCode().is2xxSuccessful() ? first : second;
        String loser = winner.equals(first) ? second : first;
        assertThat(get(loser + "/unit-assignments", coordinator).getBody().size()).isZero();
        assertThat(get(winner + "/unit-assignments", responder).getBody().size()).isEqualTo(2);
        assertThat(post(winner + "/status", responder, action("EN_ROUTE")).getStatusCode())
                .isEqualTo(HttpStatus.CONFLICT);
        for (int i = 0; i < ids.size(); i++) {
            String path = winner + "/unit-assignments/" + ids.get(i) + "/status";
            assertThat(post(path, responder, action("ON_SCENE")).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
            assertThat(post(path, responder, action("EN_ROUTE")).getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(post(path, responder, action("ON_SCENE")).getStatusCode()).isEqualTo(HttpStatus.OK);
            var complete = action("RESOLVED");
            var result = post(path, responder, complete);
            assertThat(result.getStatusCode()).isEqualTo(HttpStatus.OK);
            assertThat(result.getBody().path("status").asText()).isEqualTo(i == 0 ? "ASSIGNED" : "RESOLVED");
            assertThat(post(path, responder, complete).getStatusCode()).isEqualTo(HttpStatus.OK);
        }
        assertThat(fleetDb.sql("SELECT count(*) FROM rescue_units WHERE session_id = :session AND id IN (:ids) AND status = 'AVAILABLE'")
                .param("session", session).param("ids", ids).query(Integer.class).single()).isEqualTo(2);
        assertThat(receipts("fleet_mission", "accepted")).isEqualTo(accepted + 6);
        assertThat(receipts("fleet_mission", "replayed")).isEqualTo(replayed + 2);
    }

    @Test
    void simultaneousDispatchCannotDoubleBookAndMissionReplayReleasesUnitOnce() throws Exception {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        String responder = token(session, "RESPONDER");
        String a = createIncident(coordinator);
        String b = createIncident(coordinator);
        var first = get("/api/incidents/" + a + "/recommendations", coordinator).getBody().get("candidates").get(0);
        String unit = first.get("unitId").asText();
        var firstPath = "/api/incidents/" + a + "/dispatch";
        var secondPath = "/api/incidents/" + b + "/dispatch";
        Map<String, String> assignment = Map.of("unitId", unit);
        double confirmations = dispatchConfirmations("single_unit");
        double accepted = receipts("mission", "accepted");
        double replayed = receipts("mission", "replayed");

        var results = race(() -> post(firstPath, coordinator, assignment), () -> post(secondPath, coordinator, assignment));
        assertOneSuccessAndOneConflict(results);
        boolean firstWon = results.getFirst().getStatusCode().is2xxSuccessful();
        assertThat(post(firstWon ? firstPath : secondPath, coordinator, assignment).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(dispatchConfirmations("single_unit")).isEqualTo(confirmations + 1);
        String mission = "/api/incidents/" + (firstWon ? a : b) + "/status";
        assertThat(post(mission, responder, action("ON_SCENE")).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        var departure = action("EN_ROUTE");
        assertThat(post(mission, responder, departure).getBody().get("status").asText()).isEqualTo("EN_ROUTE");
        assertThat(post(mission, responder, departure).getBody().get("status").asText()).isEqualTo("EN_ROUTE");
        assertThat(post(mission, responder, action("ON_SCENE")).getStatusCode()).isEqualTo(HttpStatus.OK);
        var resolution = action("RESOLVED");
        assertThat(post(mission, responder, resolution).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(post(mission, responder, resolution).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(post(firstWon ? secondPath : firstPath, coordinator, assignment).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(dispatchConfirmations("single_unit")).isEqualTo(confirmations + 2);
        assertThat(receipts("mission", "accepted")).isEqualTo(accepted + 3);
        assertThat(receipts("mission", "replayed")).isEqualTo(replayed + 2);
    }

    @Test
    void shelterReservationsAndAdmissionKeepCapacityUnderConcurrentWrites() throws Exception {
        String manager = token(UUID.randomUUID(), "SHELTER");
        JsonNode shelter = get("/api/shelters", manager).getBody().get(0);
        String base = "/api/shelters/" + shelter.get("id").asText() + "/reservations";
        int available = shelter.get("available").asInt();
        var first = Map.of("clientId", UUID.randomUUID(), "people", available);
        var second = Map.of("clientId", UUID.randomUUID(), "people", available);
        var outcomes = race(() -> post(base, manager, first), () -> post(base, manager, second));
        assertOneSuccessAndOneConflict(outcomes);
        boolean firstWon = outcomes.getFirst().getStatusCode().is2xxSuccessful();
        String reservation = outcomes.get(firstWon ? 0 : 1).getBody().get("id").asText();
        assertThat(post(base, manager, firstWon ? first : second).getBody().get("id").asText()).isEqualTo(reservation);

        var admit = base + "/" + reservation + "/admit";
        assertThat(post(admit, manager, null).getBody().get("status").asText()).isEqualTo("ADMITTED");
        assertThat(post(admit, manager, null).getBody().get("status").asText()).isEqualTo("ADMITTED");
        var current = get("/api/shelters", manager).getBody().get(0);
        assertThat(current.get("reserved").asInt()).isZero();
        assertThat(current.get("admitted").asInt()).isEqualTo(shelter.get("capacity").asInt());
        assertThat(current.get("available").asInt()).isZero();
    }

    @Test
    void postgisFloodIntersectionReroutesAndSpatialGroupingPreservesBothReports() {
        String coordinator = token(UUID.randomUUID(), "COORDINATOR");
        String pair = "/api/routes?from=N06&to=N07";
        var dry = get(pair, coordinator).getBody();
        assertThat(dry.get("roadIds").get(0).asText()).isEqualTo("R05");
        var graph = post("/api/hazards", coordinator, Map.of("intensity", 40)).getBody();
        assertThat(graph.get("blockedRoadIds").get(0).asText()).isEqualTo("R05");
        var wet = get(pair, coordinator).getBody();
        assertThat(wet.get("reachable").asBoolean()).isTrue();
        assertThat(wet.get("roadIds").size()).isGreaterThan(1);
        assertThat(wet.get("distanceKm").asDouble()).isGreaterThan(dry.get("distanceKm").asDouble());

        String a = createIncident(coordinator);
        String b = createIncident(coordinator);
        var suggestions = get("/api/clusters", coordinator).getBody();
        assertThat(StreamSupport.stream(suggestions.spliterator(), false)
                .map(option -> option.get("incidentIds").toString()).toList())
                .anySatisfy(ids -> assertThat(ids).contains(a, b));
        var group = post("/api/clusters", coordinator, Map.of("incidentIds", List.of(a, b))).getBody().get("groupId");
        assertThat(StreamSupport.stream(get("/api/incidents", coordinator).getBody().spliterator(), false)
                .filter(incident -> incident.get("groupId").equals(group)).toList()).hasSize(2);
    }

    @Test
    void copilotIsReadOnlyAndIsolatedByWorkspace() {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        String other = token(UUID.randomUUID(), "COORDINATOR");
        String responder = token(session, "RESPONDER");
        String briefing = "/api/copilot/briefing";
        String id = createIncident(coordinator);
        String detail = "/api/copilot/incidents/" + id;
        var units = get("/api/units", coordinator).getBody();
        var before = get("/api/incidents", coordinator).getBody();
        assertThat(http.getForEntity(briefing, JsonNode.class).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(get(briefing, responder).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get(detail, responder).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(get(detail, other).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        var result = get(briefing, coordinator);
        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(result.getBody().path("mode").asText()).isEqualTo("DETERMINISTIC");
        assertThat(result.getBody().path("priorities").toString()).contains(id);
        assertThat(get(briefing, other).getBody().path("priorities").toString()).doesNotContain(id);
        var explanation = get(detail, coordinator);
        assertThat(explanation.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(explanation.getBody().path("incidentId").asText()).isEqualTo(id);
        assertThat(explanation.getBody().path("people").asInt()).isEqualTo(3);
        assertThat(get("/api/units", coordinator).getBody()).isEqualTo(units);
        assertThat(get("/api/incidents", coordinator).getBody().path(0).path("status"))
                .isEqualTo(before.path(0).path("status"));
    }

    @Test
    void copilotChatValidatesRequestsAndPreservesWorkspaceScope() {
        UUID session = UUID.randomUUID();
        String coordinator = token(session, "COORDINATOR");
        String responder = token(session, "RESPONDER");
        String path = "/api/copilot/chat";
        assertThat(http.postForEntity(path, Map.of("question", "critical incidents"), JsonNode.class)
                .getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(post(path, responder, Map.of("question", "critical incidents"))
                .getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(post(path, coordinator, Map.of("question", " "))
                .getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(post(path, coordinator, Map.of("question", "x".repeat(301)))
                .getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        var before = get("/api/units", coordinator).getBody();
        var reply = post(path, coordinator, Map.of("question", "available rescue units"));
        assertThat(reply.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(reply.getBody().path("mode").asText()).isIn("DETERMINISTIC", "GROQ");
        assertThat(reply.getBody().path("answer").asText()).contains("Available units:", "Human review required");
        var advisory = get("/api/fleet/advisory", coordinator).getBody();
        var global = post(path, coordinator, Map.of("question", "global fleet plan"));
        assertThat(global.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(global.getBody().path("topic").asText()).isEqualTo("global fleet plan");
        assertThat(global.getBody().path("mode").asText()).isEqualTo("DETERMINISTIC");
        assertThat(global.getBody().path("answer").asText()).contains(
                "%d of %d considered reports".formatted(advisory.path("assignments").size(), advisory.path("considered").asInt()),
                "not a reservation or dispatch");
        var followUp = post(path, coordinator, Map.of("question", "What next?", "contextTopic", "global fleet plan"));
        assertThat(followUp.getBody().path("topic").asText()).isEqualTo("global fleet plan");
        var unsupported = post(path, coordinator, Map.of("question", "tell me a joke"));
        assertThat(unsupported.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(unsupported.getBody().path("mode").asText()).isEqualTo("DETERMINISTIC");
        assertThat(get("/api/units", coordinator).getBody()).isEqualTo(before);
    }

    private double dispatchConfirmations(String strategy) {
        return metrics.get("hydrogrid.dispatch.confirmations").tag("strategy", strategy).counter().count();
    }

    private double receipts(String operation, String outcome) {
        return metrics.get("hydrogrid.sync.receipts").tags("operation", operation, "outcome", outcome).counter().count();
    }

    private String createIncident(String token) {
        return post("/api/incidents", token, report(UUID.randomUUID())).getBody().get("id").asText();
    }

    private Map<String, Object> report(UUID clientId) {
        return Map.of("clientId", clientId, "summary", "Synthetic flood incident text", "hazard", "FLOOD",
                "people", 3, "medical", false, "vulnerable", false, "depthCm", 65, "immediateDanger", false,
                "lat", 12.9778, "lng", 77.6122);
    }

    private Map<String, Object> action(String status) {
        return Map.of("clientId", UUID.randomUUID(), "status", status);
    }

    private String token(UUID session, String role) {
        var headers = new HttpHeaders();
        headers.set("X-Demo-Session", session.toString());
        headers.set("X-Demo-Owner", sha256("fixture-owner:" + session));
        var response = http.postForEntity("/api/auth/demo", new HttpEntity<>(Map.of("role", role), headers), JsonNode.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return response.getBody().get("token").asText();
    }

    private ResponseEntity<JsonNode> get(String path, String token) {
        return request(path, token, null, HttpMethod.GET);
    }

    private ResponseEntity<JsonNode> post(String path, String token, Object body) {
        return request(path, token, body, HttpMethod.POST);
    }

    private ResponseEntity<JsonNode> request(String path, String token, Object body, HttpMethod method) {
        var headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return http.exchange(path, method, new HttpEntity<>(body, headers), JsonNode.class);
    }

    private static void assertOneSuccessAndOneConflict(List<ResponseEntity<JsonNode>> results) {
        assertThat(results.stream().map(response -> response.getStatusCode().value()).toList())
                .containsExactlyInAnyOrder(200, 409);
    }

    private static final class StompInbox implements WebSocket.Listener {
        private final BlockingQueue<String> frames = new LinkedBlockingQueue<>();
        private final StringBuilder fragments = new StringBuilder();

        @Override
        public java.util.concurrent.CompletionStage<?> onText(WebSocket socket, CharSequence data, boolean last) {
            fragments.append(data);
            if (last) {
                frames.add(fragments.toString());
                fragments.setLength(0);
            }
            socket.request(1);
            return null;
        }

        String next() throws InterruptedException {
            return frames.poll(5, TimeUnit.SECONDS);
        }
    }

    private static <T> List<T> race(Callable<T> first, Callable<T> second) throws Exception {
        try (var workers = Executors.newFixedThreadPool(2)) {
            var gate = new CountDownLatch(1);
            var a = workers.submit(() -> { gate.await(); return first.call(); });
            var b = workers.submit(() -> { gate.await(); return second.call(); });
            gate.countDown();
            return List.of(a.get(15, TimeUnit.SECONDS), b.get(15, TimeUnit.SECONDS));
        }
    }
}
