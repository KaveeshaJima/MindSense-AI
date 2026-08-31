package com.mindsense.backend.questionnaire.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class QuestionnaireRequest {

    @NotBlank(message = "Type is required (PHQ9 or GAD7)")
    private String questionnaireType;  // "PHQ9" or "GAD7"

    @NotNull(message = "Answers are required")
    private List<Integer> answers;

}