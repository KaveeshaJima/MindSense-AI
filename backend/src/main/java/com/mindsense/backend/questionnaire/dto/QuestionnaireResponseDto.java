package com.mindsense.backend.questionnaire.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class QuestionnaireResponseDto {

    private Long id;
    private String questionnaireType;
    private Integer totalScore;
    private String severityLevel;
    private List<Integer> answers;
    private LocalDateTime submittedAt;
    private String emergencyContactName;
    private String emergencyContactPhone;
}
