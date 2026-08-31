package com.mindsense.backend.chatbot.repository;

import com.mindsense.backend.chatbot.model.ChatConversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {

    List<ChatConversation> findByUserIdOrderByStartedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}