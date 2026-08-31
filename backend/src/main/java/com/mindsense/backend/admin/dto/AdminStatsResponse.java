package com.mindsense.backend.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.Map;

@Data
@Builder
@AllArgsConstructor
public class AdminStatsResponse {
    private long totalUsers;
    private long totalMoodLogs;
    private long totalJournalEntries;
    private long totalQuestionnaireSubmissions;
    private long totalChatMessages;
    private long totalHighRiskAlerts;
    private long highRiskAlertsLast30Days;
    private Map<String, Long> riskAlertsBySourceType;
}