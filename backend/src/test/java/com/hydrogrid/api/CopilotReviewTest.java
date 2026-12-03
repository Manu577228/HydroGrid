package com.hydrogrid.api;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class CopilotReviewTest {
    @Test void acceptsOnlyApprovedOptions() {
        var options = CopilotController.reviewOptions("shelter capacity");
        assertEquals(options.get(0), CopilotController.approvedReview("A", options).orElseThrow());
        assertEquals(options.get(1), CopilotController.approvedReview("B", options).orElseThrow());
        assertTrue(CopilotController.approvedReview("207 shelter locations", options).isEmpty());
        assertTrue(CopilotController.approvedReview("A: dispatch now", options).isEmpty());
        assertTrue(options.get(0).contains("admission places"));
    }
}
