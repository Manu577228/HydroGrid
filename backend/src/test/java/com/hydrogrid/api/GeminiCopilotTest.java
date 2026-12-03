package com.hydrogrid.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class GeminiCopilotTest {
    @Test
    void hydrogenUsesLowThinking() throws Exception {
        var json = new ObjectMapper();
        var body = json.readTree(GeminiCopilot.requestBody(json, "test", "gemini-4-hydrogen"));
        assertEquals("LOW", body.path("generationConfig").path("thinkingConfig").path("thinkingLevel").asText());
        assertEquals(8192, body.path("generationConfig").path("maxOutputTokens").asInt());
    }

    @Test
    void otherModelsUseMinimalEscapedPayload() throws Exception {
        var json = new ObjectMapper();
        String prompt = "Flood \"exercise\"\nRoute \\ A";
        var body = json.readTree(GeminiCopilot.requestBody(json, prompt, "other-model"));
        assertEquals(prompt, body.path("contents").path(0).path("parts").path(0).path("text").asText());
        assertFalse(body.has("generationConfig"));
    }
    @Test
    void retriesOnlyTransientStatuses() {
        assertTrue(GeminiCopilot.retryable(503));
        assertTrue(GeminiCopilot.retryable(429));
        assertFalse(GeminiCopilot.retryable(400));
        assertFalse(GeminiCopilot.retryable(403));
    }
}
