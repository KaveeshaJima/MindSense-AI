package com.mindsense.backend.analytics.controller;

import com.mindsense.backend.analytics.dto.AnalyticsResponse;
import com.mindsense.backend.analytics.service.AnalyticsService;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private static final Set<Integer> ALLOWED_RANGES = Set.of(7, 30, 90);

    private final AnalyticsService analyticsService;

    @GetMapping
    public ResponseEntity<AnalyticsResponse> getAnalytics(
            @RequestParam(defaultValue = "30") int days,
            @AuthenticationPrincipal User user) {

        if (!ALLOWED_RANGES.contains(days)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "days must be one of 7, 30, or 90");
        }

        return ResponseEntity.ok(analyticsService.getAnalytics(user, days));
    }
}
