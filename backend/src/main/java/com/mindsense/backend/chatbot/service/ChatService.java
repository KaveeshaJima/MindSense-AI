package com.mindsense.backend.chatbot.service;

import com.mindsense.backend.ai.dto.AiAnalyzeResponse;
import com.mindsense.backend.ai.service.AiClientService;
import com.mindsense.backend.alert.service.RiskAlertService;
import com.mindsense.backend.chatbot.dto.ChatHistoryDto;
import com.mindsense.backend.chatbot.dto.ChatRequest;
import com.mindsense.backend.chatbot.dto.ChatResponse;
import com.mindsense.backend.chatbot.dto.ConversationSummaryDto;
import com.mindsense.backend.chatbot.model.ChatConversation;
import com.mindsense.backend.chatbot.model.ChatMessage;
import com.mindsense.backend.chatbot.repository.ChatConversationRepository;
import com.mindsense.backend.chatbot.repository.ChatMessageRepository;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatConversationRepository conversationRepository;
    private final ChatMessageRepository messageRepository;
    private final AiClientService aiClientService;
    private final GeminiClientService geminiClientService;
    private final RiskAlertService riskAlertService;

    public ChatResponse sendMessage(ChatRequest request, User user) {

        ChatConversation conversation = getOrCreateConversation(request.getConversationId(), user);

        AiAnalyzeResponse aiResult = aiClientService.analyzeText(request.getMessage());

        ChatMessage userMessage = ChatMessage.builder()
                .conversation(conversation)
                .sender("USER")
                .messageText(request.getMessage())
                .detectedRiskLevel(aiResult.riskLevel())
                .build();
        messageRepository.save(userMessage);

        if ("HIGH".equals(aiResult.riskLevel())) {
            riskAlertService.triggerCrisisResponse(
                    user, "CHAT", conversation.getId(), aiResult.riskLevel());
        }

        String botReply = geminiClientService.getChatResponse(
                request.getMessage(), aiResult.riskLevel());

        ChatMessage botMessage = ChatMessage.builder()
                .conversation(conversation)
                .sender("BOT")
                .messageText(botReply)
                .detectedRiskLevel(null)
                .build();
        messageRepository.save(botMessage);

        return ChatResponse.builder()
                .conversationId(conversation.getId())
                .botReply(botReply)
                .detectedRiskLevel(aiResult.riskLevel())
                .build();
    }

    public List<ChatHistoryDto> getConversationHistory(Long conversationId, User user) {

        ChatConversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        if (!conversation.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        return messageRepository.findByConversationIdOrderBySentAtAsc(conversationId)
                .stream()
                .map(m -> ChatHistoryDto.builder()
                        .id(m.getId())
                        .sender(m.getSender())
                        .messageText(m.getMessageText())
                        .detectedRiskLevel(m.getDetectedRiskLevel())
                        .sentAt(m.getSentAt())
                        .build())
                .toList();
    }

    public List<ConversationSummaryDto> getUserConversations(User user) {
        return conversationRepository.findByUserIdOrderByStartedAtDesc(user.getId())
                .stream()
                .map(c -> ConversationSummaryDto.builder()
                        .id(c.getId())
                        .startedAt(c.getStartedAt())
                        .build())
                .toList();
    }

    private ChatConversation getOrCreateConversation(Long conversationId, User user) {

        if (conversationId != null) {
            return conversationRepository.findById(conversationId)
                    .filter(c -> c.getUser().getId().equals(user.getId()))
                    .orElseGet(() -> createNewConversation(user));
        }

        return createNewConversation(user);
    }

    private ChatConversation createNewConversation(User user) {
        return conversationRepository.save(
                ChatConversation.builder().user(user).build());
    }
}