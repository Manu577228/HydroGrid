package com.hydrogrid.api;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CancellationException;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.regex.Pattern;

@Component
class GroqCopilot {
    private static final Logger log = LoggerFactory.getLogger(GroqCopilot.class);
    private static final URI COMPLETIONS = URI.create("https://api.groq.com/openai/v1/chat/completions");
    private static final Duration BUDGET = Duration.ofSeconds(5);
    private static final Duration ATTEMPT_TIMEOUT = Duration.ofSeconds(3);
    private static final Duration COOLDOWN = Duration.ofSeconds(30);
    private static final Pattern VALID_MODEL = Pattern.compile("[a-zA-Z0-9][a-zA-Z0-9_./-]{0,99}");
    private final ObjectMapper json;
    private final String key;
    private final List<String> models;
    private final Transport transport;
    private final Duration budget;
    private final Map<String, Long> cooldowns = new ConcurrentHashMap<>();
    private final Semaphore slots = new Semaphore(2);

    @Autowired
    GroqCopilot(ObjectMapper json, @Value("${GROQ_API_KEY:}") String key,
                @Value("${GROQ_MODEL:openai/gpt-oss-120b}") String model,
                @Value("${GROQ_FALLBACK_MODEL:}") String fallbackModel) {
        this(json, key, model, fallbackModel, httpTransport(), BUDGET);
    }

    GroqCopilot(ObjectMapper json, String key, String model, String fallbackModel,
                Transport transport, Duration budget) {
        this.json = json;
        this.key = key.strip();
        String configured = model.strip();
        this.models = List.of(configured.isBlank() ? "openai/gpt-oss-120b" : configured, fallbackModel.strip())
                .stream().distinct().filter(name -> VALID_MODEL.matcher(name).matches()).toList();
        this.transport = transport;
        this.budget = budget;
    }

    @FunctionalInterface
    interface Transport {
        CompletableFuture<HttpResponse<String>> send(HttpRequest request);
    }

    private static Transport httpTransport() {
        HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        return request -> client.sendAsync(request, HttpResponse.BodyHandlers.ofString());
    }

    private static String requestBody(ObjectMapper json, String prompt, String model) throws JsonProcessingException {
        var body = new LinkedHashMap<String, Object>();
        body.put("model", model);
        body.put("messages", List.of(Map.of("role", "user", "content", prompt)));
        body.put("max_completion_tokens", 2048);
        if (model.startsWith("openai/gpt-oss-")) body.put("reasoning_effort", "low");
        return json.writeValueAsString(body);
    }

    static Optional<String> extractAnswer(ObjectMapper json, String body) throws JsonProcessingException {
        if (body == null || body.length() > 32_768) return Optional.empty();
        JsonNode choices = json.readTree(body).path("choices");
        if (!choices.isArray() || choices.size() != 1) return Optional.empty();
        JsonNode choice = choices.path(0);
        if (!"stop".equals(choice.path("finish_reason").asText())) return Optional.empty();
        String answer = choice.path("message").path("content").asText("").strip();
        return "A".equals(answer) || "B".equals(answer) ? Optional.of(answer) : Optional.empty();
    }

    Optional<Advisory> selectReview(String topic, List<String> options) {
        if (key.isBlank() || models.isEmpty() || options.size() != 2) return Optional.empty();
        if (!slots.tryAcquire()) return Optional.empty();
        try {
            long deadline = System.nanoTime() + budget.toNanos();
            String prompt = "Choose the more relevant of two approved review suggestions for the stated topic. "
                    + "Return exactly A or B. "
                    + json.writeValueAsString(Map.of("topic", topic, "A", options.getFirst(), "B", options.getLast()));
            long now = System.nanoTime();
            var availableModels = models.stream().filter(name -> {
                Long until = cooldowns.get(name);
                return until == null || now - until >= 0;
            }).toList();
            int attemptsPerModel = availableModels.size() == 1 ? 2 : 1;
            for (String selected : availableModels) {
                for (int attempt = 1; attempt <= attemptsPerModel; attempt++) {
                    if (deadline - System.nanoTime() <= 0) return Optional.empty();
                    var result = generate(selected, prompt, deadline);
                    if (result.answer().isPresent()) return result.answer();
                    if (result.status() == 401 || result.status() == 403 || result.status() == 400) return Optional.empty();
                    if (!retryable(result.status())) break;
                    if (attempt == attemptsPerModel || deadline - System.nanoTime() <= Duration.ofMillis(150).toNanos()) {
                        cooldowns.put(selected, System.nanoTime() + COOLDOWN.toNanos());
                        break;
                    }
                    Thread.sleep(150);
                }
            }
            return Optional.empty();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return Optional.empty();
        } catch (JsonProcessingException ex) {
            log.warn("Groq review request could not be encoded");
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

    private Attempt generate(String selected, String prompt, long deadline) throws JsonProcessingException, InterruptedException {
        long started = System.nanoTime();
        var request = HttpRequest.newBuilder(COMPLETIONS)
                .timeout(Duration.ofNanos(Math.max(1, Math.min(deadline - started, ATTEMPT_TIMEOUT.toNanos()))))
                .header("Authorization", "Bearer " + key)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody(json, prompt, selected))).build();
        if (deadline - System.nanoTime() <= 0) return new Attempt(503, Optional.empty());
        var pending = transport.send(request);
        try {
            long remaining = Math.min(deadline - System.nanoTime(), ATTEMPT_TIMEOUT.toNanos());
            if (remaining <= 0) throw new TimeoutException();
            var response = pending.get(remaining, TimeUnit.NANOSECONDS);
            if (response.statusCode() != 200) {
                log.debug("Groq review returned HTTP {}, latencyMs={}", response.statusCode(), (System.nanoTime() - started) / 1_000_000);
                return new Attempt(response.statusCode(), Optional.empty());
            }
            return new Attempt(200, extractAnswer(json, response.body()).map(answer -> new Advisory(selected, answer)));
        } catch (TimeoutException | ExecutionException | CancellationException ex) {
            pending.cancel(true);
            return new Attempt(503, Optional.empty());
        } catch (JsonProcessingException ex) {
            return new Attempt(200, Optional.empty());
        } catch (InterruptedException ex) {
            pending.cancel(true);
            throw ex;
        }
    }
}
