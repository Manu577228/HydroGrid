package com.hydrogrid.api;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class GroqCopilotTest {
    private final ObjectMapper json = new ObjectMapper();
    @Test void payload() throws Exception {
        var body = json.readTree(GroqCopilot.requestBody(json, "test", "openai/gpt-oss-120b"));
        assertEquals("openai/gpt-oss-120b", body.path("model").asText());
        assertEquals("test", body.path("messages").path(0).path("content").asText());
        assertEquals("low", body.path("reasoning_effort").asText());
    }
    @Test void response() throws Exception {
        assertEquals("OK", GroqCopilot.extractAnswer(json, """
            {"choices":[{"finish_reason":"stop","message":{"content":"OK","reasoning":"private"}}]}
            """).orElseThrow());
        assertTrue(GroqCopilot.extractAnswer(json, """
            {"choices":[{"finish_reason":"length","message":{"content":"partial"}}]}
            """).isEmpty());
    }
    @Test void retries() {
        assertTrue(GroqCopilot.retryable(503));
        assertTrue(GroqCopilot.retryable(429));
        assertFalse(GroqCopilot.retryable(401));
    }
}
