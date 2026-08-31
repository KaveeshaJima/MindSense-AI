package com.mindsense.backend.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class AdminUserSummaryDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String role;
    private LocalDateTime createdAt;
    private long moodLogCount;
    private long journalEntryCount;
    private long questionnaireCount;
    private long highRiskAlertCount;
}