package com.mindsense.backend.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class AdminRiskAlertSummaryDto {
    private Long id;
    private Long userId;
    private String userFirstName;
    private String sourceType;
    private String riskLevel;
    private String actionTaken;
    private LocalDateTime createdAt;
}