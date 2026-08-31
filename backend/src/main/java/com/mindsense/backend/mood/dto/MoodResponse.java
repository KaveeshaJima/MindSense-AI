package com.mindsense.backend.mood.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class MoodResponse {

    private Long id;
    private Integer moodScore;
    private String note;
    private LocalDateTime loggedAt;
}
