package com.mindsense.backend.admin.controller;

import com.mindsense.backend.admin.dto.AdminRiskAlertSummaryDto;
import com.mindsense.backend.admin.dto.AdminStatsResponse;
import com.mindsense.backend.admin.dto.AdminUserSummaryDto;
import com.mindsense.backend.admin.service.AdminService;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private static final Set<Integer> ALLOWED_DAYS = Set.of(7, 30, 90);

    private final AdminService adminService;

    @GetMapping("/stats")
    public AdminStatsResponse getStats() {
        return adminService.getStats();
    }

    @GetMapping("/users")
    public List<AdminUserSummaryDto> getUsers() {
        return adminService.getUsers();
    }

    @GetMapping("/risk-alerts")
    public List<AdminRiskAlertSummaryDto> getRiskAlerts(@RequestParam(defaultValue = "30") int days) {
        if (!ALLOWED_DAYS.contains(days)) {
            throw new IllegalArgumentException("days must be one of 7, 30, or 90");
        }
        return adminService.getRiskAlerts(days);
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long userId,
            @AuthenticationPrincipal User admin) {

        adminService.deleteUser(userId, admin);
        return ResponseEntity.noContent().build();
    }
}