package com.hydrogrid.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
class GeminiCopilot {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(GeminiCopilot.class);
    private final ObjectMapper json;
    private final String key;
    private final String model;
    private final String fallbackModel;
    private final java.util.concurrent.ConcurrentHashMap<String, Long> cooldowns = new java.util.concurrent.ConcurrentHashMap<>();
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4)).build();
    private final java.util.concurrent.Semaphore slots = new java.util.concurrent.Semaphore(2);

    GeminiCopilot(ObjectMapper json, @Value("${GEMINI_API_KEY:}") String key,
                  @Value("${GEMINI_MODEL:gemini-2.5-flash}") String model,
                  @Value("${GEMINI_FALLBACK_MODEL:}") String fallbackModel) {
        this.json = json;
        this.key = key.strip();
        String configured = model.strip();
        if (configured.startsWith("models/")) configured = configured.substring(7);
        this.model = configured.isBlank() ? "gemini-2.5-flash" : configured;
        this.fallbackModel = fallbackModel.strip().replaceFirst("^models/", "");
        log.info("Gemini configuration: keyPresent={}, modelValid={}", !key.isBlank(), this.model.matches("[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}"));
    }

    static String minimalBody(ObjectMapper json, String prompt) throws com.fasterxml.jackson.core.JsonProcessingException {
        return json.writeValueAsString(Map.of("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt))))));
    }

    static String requestBody(ObjectMapper json, String prompt, String model) throws com.fasterxml.jackson.core.JsonProcessingException {
        if (!"gemini-4-hydrogen".equals(model)) return minimalBody(json, prompt);
        return json.writeValueAsString(Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("maxOutputTokens", 8192,
                        "thinkingConfig", Map.of("thinkingLevel", "LOW"))));
    }

    private final java.util.concurrent.atomic.AtomicBoolean metadataChecked = new java.util.concurrent.atomic.AtomicBoolean();

    private void checkModelOnce() throws InterruptedException {
        if (!metadataChecked.compareAndSet(false, true)) return;
        try {
            var request = HttpRequest.newBuilder(URI.create(
                    "https://generativelanguage.googleapis.com/v1beta/models/" + model))
                    .timeout(Duration.ofSeconds(5)).header("x-goog-api-key", key).GET().build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            boolean supportsGeneration = false;
            if (response.statusCode() == 200) {
                for (JsonNode method : json.readTree(response.body()).path("supportedGenerationMethods")) {
                    if ("generateContent".equals(method.asText())) supportsGeneration = true;
                }
            }
            log.info("Gemini model metadata: model={}, HTTP {}, generateContent={}", model, response.statusCode(), supportsGeneration);
        } catch (InterruptedException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Gemini model metadata check failed: {}", ex.getClass().getSimpleName());
        }
    }

    Optional<Advisory> summarize(Object aggregate) {
        if (key.isBlank()) {
            log.warn("Gemini advisory fallback: API key missing");
            return Optional.empty();
        }
        if (!model.matches("[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}")) {
            log.warn("Gemini advisory fallback: invalid model configuration");
            return Optional.empty();
        }
        if (!slots.tryAcquire()) {
            log.warn("Gemini advisory fallback: concurrency limit reached");
            return Optional.empty();
        }
        try {
            checkModelOnce();
            String prompt = "Summarize this synthetic flood exercise snapshot in at most 120 words. "
                    + "Use only supplied facts. Do not invent routes, capacity or incident details. "
                    + "Do not issue dispatch orders. State that human review is required. Data: "
                    + json.writeValueAsString(aggregate);
            long deadline = System.nanoTime() + Duration.ofSeconds(42).toNanos();
            for (String selected : new java.util.LinkedHashSet<>(List.of(model, fallbackModel))) {
                if (!selected.matches("[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}")) continue;
                if (cooldowns.getOrDefault(selected, 0L) > System.currentTimeMillis()) continue;
                for (int attempt = 0; attempt < 2; attempt++) {
                    long remaining = deadline - System.nanoTime();
                    if (remaining < Duration.ofSeconds(2).toNanos()) return Optional.empty();
                    var result = generate(selected, prompt, Duration.ofNanos(Math.min(remaining, Duration.ofSeconds(12).toNanos())));
                    if (result.answer().isPresent()) return result.answer();
                    if (result.status() == 401 || result.status() == 403 || result.status() == 400) return Optional.empty();
                    if (!retryable(result.status())) break;
                    if (attempt == 0) Thread.sleep(250 + java.util.concurrent.ThreadLocalRandom.current().nextInt(250));
                    else {
                        cooldowns.put(selected, System.currentTimeMillis() + 30_000);
                        log.warn("Gemini circuit open: model={}, cooldownSeconds=30", selected);
                    }
                }
            }
            return Optional.empty();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return Optional.empty();
        } catch (Exception ex) {
            log.warn("Gemini advisory fallback: {}", ex.getClass().getSimpleName());
            return Optional.empty();
        } finally {
            slots.release();
        }
    }

    static boolean retryable(int status) {
        return status == 429 || status == 500 || status == 502 || status == 503 || status == 504;
    }

    record Advisory(String model, String text) {}
    private record Attempt(int status, Optional<Advisory> answer) {}

    private Attempt generate(String selected, String prompt, Duration timeout) throws Exception {
        long started = System.nanoTime();
        try {
            String body = requestBody(json, prompt, selected);
            var request = HttpRequest.newBuilder(URI.create(
                    "https://generativelanguage.googleapis.com/v1beta/models/" + selected + ":generateContent"))
                    .timeout(timeout)
                    .header("x-goog-api-key", key)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                JsonNode error = json.readTree(response.body()).path("error");
                String status = error.path("status").asText("UNKNOWN");
                if (!status.matches("[A-Z_]{1,60}")) status = "UNKNOWN";
                String message = error.path("message").asText("").toLowerCase(java.util.Locale.ROOT);
                String category = message.contains("api key") || message.contains("api_key") || error.path("details").toString().contains("API_KEY_INVALID") ? "API_KEY"
                        : message.contains("location") || message.contains("region") ? "REGION"
                        : message.contains("billing") ? "BILLING"
                        : message.contains("model") ? "MODEL"
                        : message.contains("temperature") || message.contains("token") || message.contains("thinking") ? "GENERATION_CONFIG"
                        : "OTHER";
                log.warn("Gemini advisory fallback: model={}, provider HTTP {}, status={}, category={}, latencyMs={}", selected, response.statusCode(), status, category, (System.nanoTime() - started) / 1_000_000);
                return new Attempt(response.statusCode(), Optional.empty());
            }
            JsonNode candidate = json.readTree(response.body()).path("candidates").path(0);
            if (!"STOP".equals(candidate.path("finishReason").asText())) {
                log.warn("Gemini advisory fallback: incomplete generation");
                return new Attempt(200, Optional.empty());
            }
            StringBuilder output = new StringBuilder();
            for (JsonNode part : candidate.path("content").path("parts")) {
                if (!part.path("thought").asBoolean(false)) output.append(part.path("text").asText(""));
            }
            String answer = output.toString().strip();
            if (answer.isEmpty() || answer.length() > 2000) {
                log.warn("Gemini advisory fallback: invalid response length");
                return new Attempt(200, Optional.empty());
            }
            log.info("Gemini advisory generated: model={}, latencyMs={}", selected, (System.nanoTime() - started) / 1_000_000);
            return new Attempt(200, Optional.of(new Advisory(selected, answer)));
        } catch (java.io.IOException ex) {
            log.warn("Gemini transport failure: model={}, type={}", selected, ex.getClass().getSimpleName());
            return new Attempt(503, Optional.empty());
        }
    }
}
