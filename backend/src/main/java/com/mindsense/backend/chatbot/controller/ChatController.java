package com.mindsense.backend.chatbot.controller;

import com.mindsense.backend.chatbot.dto.ChatHistoryDto;
import com.mindsense.backend.chatbot.dto.ChatRequest;
import com.mindsense.backend.chatbot.dto.ChatResponse;
import com.mindsense.backend.chatbot.dto.ConversationSummaryDto;
import com.mindsense.backend.chatbot.model.ChatConversation;
import com.mindsense.backend.chatbot.service.ChatService;
import com.mindsense.backend.user.model.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponse> sendMessage(
            @RequestBody @Valid ChatRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(chatService.sendMessage(request, user));
    }

    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationSummaryDto>> getConversations(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(chatService.getUserConversations(user));
    }

    @GetMapping("/{conversationId}")
    public ResponseEntity<List<ChatHistoryDto>> getHistory(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(chatService.getConversationHistory(conversationId, user));
    }
}