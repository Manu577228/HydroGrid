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
class GroqCopilot {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(GroqCopilot.class);
    private final ObjectMapper json;
    private final String key;
    private final String model;
    private final String fallbackModel;
    private final java.util.concurrent.ConcurrentHashMap<String, Long> cooldowns = new java.util.concurrent.ConcurrentHashMap<>();
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4)).build();
    private final java.util.concurrent.Semaphore slots = new java.util.concurrent.Semaphore(2);

    GroqCopilot(ObjectMapper json, @Value("${GROQ_API_KEY:}") String key,
                  @Value("${GROQ_MODEL:openai/gpt-oss-120b}") String model,
                  @Value("${GROQ_FALLBACK_MODEL:}") String fallbackModel) {
        this.json = json;
        this.key = key.strip();
        String configured = model.strip();
        this.model = configured.isBlank() ? "openai/gpt-oss-120b" : configured;
        this.fallbackModel = fallbackModel.strip();
        log.info("Groq configuration: keyPresent={}, model={}, fallback={}", !this.key.isBlank(), this.model, this.fallbackModel);
    }

    static String requestBody(ObjectMapper json, String prompt, String model) throws com.fasterxml.jackson.core.JsonProcessingException {
        var body = new java.util.LinkedHashMap<String, Object>();
        body.put("model", model);
        body.put("messages", List.of(Map.of("role", "user", "content", prompt)));
        body.put("max_completion_tokens", 2048);
        if (model.startsWith("openai/gpt-oss-")) body.put("reasoning_effort", "low");
        return json.writeValueAsString(body);
    }

    static Optional<String> extractAnswer(ObjectMapper json, String body) throws com.fasterxml.jackson.core.JsonProcessingException {
        JsonNode choice = json.readTree(body).path("choices").path(0);
        if (!"stop".equals(choice.path("finish_reason").asText())) return Optional.empty();
        String answer = choice.path("message").path("content").asText("").strip();
        return answer.isEmpty() || answer.length() > 2000 ? Optional.empty() : Optional.of(answer);
    }

    Optional<Advisory> summarize(Object aggregate) {
        if (key.isBlank()) {
            log.warn("Groq advisory fallback: API key missing");
            return Optional.empty();
        }
        if (!model.matches("[a-zA-Z0-9][a-zA-Z0-9_./-]{0,99}")) {
            log.warn("Groq advisory fallback: invalid model configuration");
            return Optional.empty();
        }
        if (!slots.tryAcquire()) {
            log.warn("Groq advisory fallback: concurrency limit reached");
            return Optional.empty();
        }
        try {
            String prompt = "Give one or two concise operational review suggestions for this synthetic flood exercise, at most 70 words. "
                    + "Use only supplied facts. Do not invent routes, capacity or incident details. "
                    + "Do not repeat the supplied counts. Do not issue dispatch orders. Do not repeat the human review disclaimer; the application adds it. Data: "
                    + json.writeValueAsString(aggregate);
            long deadline = System.nanoTime() + Duration.ofSeconds(42).toNanos();
            for (String selected : new java.util.LinkedHashSet<>(List.of(model, fallbackModel))) {
                if (!selected.matches("[a-zA-Z0-9][a-zA-Z0-9_./-]{0,99}")) continue;
                if (cooldowns.getOrDefault(selected, 0L) > System.currentTimeMillis()) continue;
                for (int attempt = 0; attempt < 2; attempt++) {
                    long remaining = deadline - System.nanoTime();
                    if (remaining < Duration.ofSeconds(2).toNanos()) return Optional.empty();
                    var result = generate(selected, prompt, Duration.ofNanos(Math.min(remaining, Duration.ofSeconds(15).toNanos())));
                    if (result.answer().isPresent()) return result.answer();
                    if (result.status() == 401 || result.status() == 403 || result.status() == 400) return Optional.empty();
                    if (!retryable(result.status())) break;
                    if (attempt == 0) Thread.sleep(250 + java.util.concurrent.ThreadLocalRandom.current().nextInt(250));
                    else {
                        cooldowns.put(selected, System.currentTimeMillis() + 30_000);
                        log.warn("Groq circuit open: model={}, cooldownSeconds=30", selected);
                    }
                }
            }
            return Optional.empty();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return Optional.empty();
        } catch (Exception ex) {
            log.warn("Groq advisory fallback: {}", ex.getClass().getSimpleName());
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
            var request = HttpRequest.newBuilder(URI.create("https://api.groq.com/openai/v1/chat/completions"))
                    .timeout(timeout)
                    .header("Authorization", "Bearer " + key)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                log.warn("Groq advisory fallback: model={}, HTTP {}, latencyMs={}", selected, response.statusCode(), (System.nanoTime() - started) / 1_000_000);
                return new Attempt(response.statusCode(), Optional.empty());
            }
            var answer = extractAnswer(json, response.body());
            if (answer.isEmpty()) {
                log.warn("Groq advisory fallback: incomplete or invalid response");
                return new Attempt(200, Optional.empty());
            }
            log.info("Groq advisory generated: model={}, latencyMs={}", selected, (System.nanoTime() - started) / 1_000_000);
            return new Attempt(200, Optional.of(new Advisory(selected, answer.get())));
        } catch (java.io.IOException ex) {
            log.warn("Groq transport failure: model={}, type={}", selected, ex.getClass().getSimpleName());
            return new Attempt(503, Optional.empty());
        }
    }
}
