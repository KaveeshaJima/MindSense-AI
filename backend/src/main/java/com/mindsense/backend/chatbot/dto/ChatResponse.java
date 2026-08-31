package com.mindsense.backend.chatbot.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class ChatResponse {

    private Long conversationId;
    private String botReply;
    private String detectedRiskLevel;
}
