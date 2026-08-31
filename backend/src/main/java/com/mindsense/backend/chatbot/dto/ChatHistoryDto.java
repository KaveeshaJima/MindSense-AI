package com.mindsense.backend.chatbot.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class ChatHistoryDto {

    private Long id;
    private String sender;
    private String messageText;
    private String detectedRiskLevel;
    private LocalDateTime sentAt;
}