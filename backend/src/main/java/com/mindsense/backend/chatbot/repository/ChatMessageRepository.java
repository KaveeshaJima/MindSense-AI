package com.mindsense.backend.chatbot.repository;

import com.mindsense.backend.chatbot.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByConversationIdOrderBySentAtAsc(Long conversationId);
    @Query("SELECT m FROM ChatMessage m WHERE m.conversation.user.id = :userId " +
            "AND m.sender = 'USER' AND m.detectedRiskLevel IS NOT NULL " +
            "AND m.sentAt BETWEEN :start AND :end")
    List<ChatMessage> findUserMessagesWithRiskInRange(
            @Param("userId") Long userId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
    long countByConversation_User_Id(Long userId);
    void deleteByConversation_User_Id(Long userId);
}
