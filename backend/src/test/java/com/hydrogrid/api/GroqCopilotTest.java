package com.hydrogrid.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.observation.DefaultMeterObservationHandler;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpHeaders;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Flow;
import java.util.concurrent.atomic.AtomicInteger;
import javax.net.ssl.SSLSession;

import static org.junit.jupiter.api.Assertions.*;

class GroqCopilotTest {
    private static final List<String> OPTIONS = List.of("Verify admission places.", "Review existing reservations.");
    private final ObjectMapper json = new ObjectMapper();
    private final SimpleMeterRegistry meters = new SimpleMeterRegistry();
    private final ObservationRegistry observations = ObservationRegistry.create();

    @BeforeEach
    void registerMeters() {
        observations.observationConfig().observationHandler(new DefaultMeterObservationHandler(meters));
    }

    @AfterEach
    void closeMeters() {
        meters.close();
    }

    @Test
    void sendsOnlyTheReviewTopicAndTwoApprovedOptions() throws Exception {
        var requests = new ArrayList<HttpRequest>();
        var copilot = copilot("", "", request -> {
            requests.add(request);
            return response(200, validAnswer(" A "));
        });
        assertEquals(new GroqCopilot.Advisory("openai/gpt-oss-120b", "A"),
                copilot.selectReview("shelter capacity", OPTIONS).orElseThrow());
        var request = requests.getFirst();
        assertEquals(URI.create("https://api.groq.com/openai/v1/chat/completions"), request.uri());
        assertEquals("POST", request.method());
        var body = json.readTree(postedJson(request));
        assertEquals("openai/gpt-oss-120b", body.path("model").asText());
        assertEquals("low", body.path("reasoning_effort").asText());
        var messages = body.path("messages");
        assertEquals(1, messages.size());
        String prompt = messages.get(0).path("content").asText();
        assertEquals(json.valueToTree(Map.of("topic", "shelter capacity", "A", OPTIONS.getFirst(), "B", OPTIONS.getLast())),
                json.readTree(prompt.substring(prompt.indexOf('{'))));
    }

    @Test
    void permitsOnlySingleCompleteAllowlistedSelections() throws Exception {
        assertEquals("B", GroqCopilot.extractAnswer(json, validAnswer("B")).orElseThrow());
        assertTrue(GroqCopilot.extractAnswer(json, validAnswer("A: dispatch now")).isEmpty());
        assertTrue(GroqCopilot.extractAnswer(json, validAnswer("A").replace("stop", "length")).isEmpty());
        assertTrue(GroqCopilot.extractAnswer(json, """
            {"choices":[{"finish_reason":"stop","message":{"content":"A"}},
                        {"finish_reason":"stop","message":{"content":"B"}}]}
            """).isEmpty());
    }

    @Test
    void transientFailureUsesTheConfiguredFallbackAndCoolsDownThePrimary() throws Exception {
        var requests = new ArrayList<HttpRequest>();
        var copilot = copilot("openai/gpt-oss-120b", "openai/gpt-oss-20b", request -> {
            requests.add(request);
            return requests.size() == 1 ? response(429, "") : response(200, validAnswer("B"));
        });
        assertEquals(new GroqCopilot.Advisory("openai/gpt-oss-20b", "B"),
                copilot.selectReview("shelter capacity", OPTIONS).orElseThrow());
        assertEquals("openai/gpt-oss-20b", copilot.selectReview("shelter capacity", OPTIONS).orElseThrow().model());
        assertEquals(3, requests.size());
        assertEquals("openai/gpt-oss-120b", json.readTree(postedJson(requests.get(0))).path("model").asText());
        assertEquals("openai/gpt-oss-20b", json.readTree(postedJson(requests.get(1))).path("model").asText());
    }

    @Test
    void retriesTransientFailureOnceWithoutAFallbackModel() {
        var attempts = new AtomicInteger();
        var copilot = copilot("", "", request -> {
            attempts.incrementAndGet();
            return response(503, "");
        });
        assertTrue(copilot.selectReview("shelter capacity", OPTIONS).isEmpty());
        assertEquals(2, attempts.get());
        assertTrue(copilot.selectReview("shelter capacity", OPTIONS).isEmpty());
        assertEquals(2, attempts.get());
    }

    @Test
    void invalidOrUnauthorizedResponsesCannotBecomeAdvisories() {
        var invalid = copilot("", "", request -> response(200, "not JSON"));
        assertTrue(invalid.selectReview("shelter capacity", OPTIONS).isEmpty());
        var attempts = new AtomicInteger();
        var unauthorized = copilot("openai/gpt-oss-120b", "openai/gpt-oss-20b", request -> {
            attempts.incrementAndGet();
            return response(401, "");
        });
        assertTrue(unauthorized.selectReview("shelter capacity", OPTIONS).isEmpty());
        assertEquals(1, attempts.get());
    }

    @Test
    @Timeout(5)
    void deadlineCancelsTheInFlightRequest() {
        var pending = new CompletableFuture<HttpResponse<String>>();
        var copilot = new GroqCopilot(json, "test-only", "", "", request -> pending, Duration.ofMillis(500),
                observations, meters);
        assertTrue(copilot.selectReview("shelter capacity", OPTIONS).isEmpty());
        assertTrue(pending.isCancelled());
        assertEquals(1, meters.get("hydrogrid.copilot.inference").tag("outcome", "timeout").timer().count());
        assertEquals(1, meters.get("hydrogrid.copilot.fallback").tag("reason", "timeout").counter().count());
    }

    @Test
    void missingCredentialsSkipTransport() {
        var copilot = new GroqCopilot(json, "", "", "", request -> {
            fail("Groq transport should be skipped");
            return null;
        }, Duration.ofSeconds(2), observations, meters);
        assertTrue(copilot.selectReview("shelter capacity", OPTIONS).isEmpty());
        assertTrue(meters.find("hydrogrid.copilot.inference").timers().isEmpty());
        assertEquals(1, meters.get("hydrogrid.copilot.fallback").tag("reason", "missing_key").counter().count());
    }

    @Test
    void recordsAttemptOutcomeAndOneFinalFallbackWithABoundedLabel() {
        var requestObservation = Observation.start("test.request", observations);
        var success = copilot("test-model", "", request -> {
            var current = observations.getCurrentObservation();
            assertNotNull(current);
            assertNotSame(requestObservation, current);
            assertEquals("hydrogrid.copilot.inference", current.getContextView().getName());
            assertEquals(requestObservation, current.getContextView().getParentObservation());
            return response(200, validAnswer("B"));
        });
        try (var scope = requestObservation.openScope()) {
            assertTrue(success.selectReview("shelter capacity", OPTIONS).isPresent());
        } finally {
            requestObservation.stop();
        }
        assertTrue(meters.find("hydrogrid.copilot.fallback").counters().isEmpty());
        assertEquals(1, meters.get("hydrogrid.copilot.inference").tag("outcome", "success").timer().count());
        var retry = copilot("", "", request -> response(503, ""));
        assertTrue(retry.selectReview("shelter capacity", OPTIONS).isEmpty());
        assertEquals(2, meters.get("hydrogrid.copilot.inference").tag("outcome", "provider_error").timer().count());
        assertEquals(1, meters.get("hydrogrid.copilot.fallback").tag("reason", "provider_error").counter().count());
        var labelValues = meters.getMeters().stream().flatMap(meter -> meter.getId().getTags().stream())
                .map(tag -> tag.getValue()).toList();
        assertFalse(labelValues.contains("shelter capacity"));
        assertFalse(labelValues.contains("test-model"));
    }

    @Test
    void retryableStatuses() {
        assertTrue(GroqCopilot.retryable(503));
        assertTrue(GroqCopilot.retryable(429));
        assertFalse(GroqCopilot.retryable(401));
    }

    private GroqCopilot copilot(String model, String fallback, GroqCopilot.Transport transport) {
        return new GroqCopilot(json, "test-only", model, fallback, transport, Duration.ofSeconds(3), observations, meters);
    }

    private static String validAnswer(String answer) {
        return """
            {"choices":[{"finish_reason":"stop","message":{"content":"%s","reasoning":"private"}}]}
            """.formatted(answer);
    }

    private static CompletableFuture<HttpResponse<String>> response(int status, String body) {
        return CompletableFuture.completedFuture(new TestResponse(status, body));
    }

    private record TestResponse(int statusCode, String body) implements HttpResponse<String> {
        public HttpRequest request() { throw new UnsupportedOperationException(); }
        public Optional<HttpResponse<String>> previousResponse() { return Optional.empty(); }
        public HttpHeaders headers() { return HttpHeaders.of(Map.of(), (name, value) -> true); }
        public Optional<SSLSession> sslSession() { return Optional.empty(); }
        public URI uri() { throw new UnsupportedOperationException(); }
        public HttpClient.Version version() { return HttpClient.Version.HTTP_1_1; }
    }

    private static String postedJson(HttpRequest request) {
        var result = new CompletableFuture<String>();
        var buffer = new ByteArrayOutputStream();
        request.bodyPublisher().orElseThrow().subscribe(new Flow.Subscriber<>() {
            public void onSubscribe(Flow.Subscription subscription) { subscription.request(Long.MAX_VALUE); }

            public void onNext(ByteBuffer data) {
                var bytes = new byte[data.remaining()];
                data.get(bytes);
                buffer.writeBytes(bytes);
            }

            public void onError(Throwable error) { result.completeExceptionally(error); }

            public void onComplete() { result.complete(buffer.toString(StandardCharsets.UTF_8)); }
        });
        return result.join();
    }
}
