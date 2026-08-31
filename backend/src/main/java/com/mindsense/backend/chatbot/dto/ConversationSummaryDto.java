package com.mindsense.backend.chatbot.dto;

import lombok.Builder;
import java.time.LocalDateTime;

@Builder
public record ConversationSummaryDto(
        Long id,
        LocalDateTime startedAt
) {
}