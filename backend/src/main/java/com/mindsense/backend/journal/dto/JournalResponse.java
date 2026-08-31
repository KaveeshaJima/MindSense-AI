package com.mindsense.backend.journal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class JournalResponse {

    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private String predictedLabel;
    private Double confidenceScore;
    private String riskLevel;
    private String emergencyContactName;
    private String emergencyContactPhone;
}