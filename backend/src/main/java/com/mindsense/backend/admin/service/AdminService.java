package com.mindsense.backend.admin.service;

import com.mindsense.backend.admin.dto.AdminRiskAlertSummaryDto;
import com.mindsense.backend.admin.dto.AdminStatsResponse;
import com.mindsense.backend.admin.dto.AdminUserSummaryDto;
import com.mindsense.backend.ai.repository.AiAnalysisRepository;
import com.mindsense.backend.alert.model.RiskAlert;
import com.mindsense.backend.alert.repository.RiskAlertRepository;
import com.mindsense.backend.auth.repository.EmailOtpRepository;
import com.mindsense.backend.chatbot.repository.ChatConversationRepository;
import com.mindsense.backend.chatbot.repository.ChatMessageRepository;
import com.mindsense.backend.journal.repository.JournalRepository;
import com.mindsense.backend.mood.repository.MoodLogRepository;
import com.mindsense.backend.questionnaire.repository.QuestionnaireRepository;
import com.mindsense.backend.user.model.Role;
import com.mindsense.backend.user.model.User;
import com.mindsense.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private static final List<String> SOURCE_TYPE_ORDER = List.of("JOURNAL", "CHAT", "QUESTIONNAIRE");

    private final UserRepository userRepository;
    private final MoodLogRepository moodLogRepository;
    private final JournalRepository journalRepository;
    private final QuestionnaireRepository questionnaireRepository;
    private final ChatConversationRepository chatConversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final AiAnalysisRepository aiAnalysisRepository;
    private final RiskAlertRepository riskAlertRepository;
    private final EmailOtpRepository emailOtpRepository;

    public AdminStatsResponse getStats() {
        LocalDateTime last30Days = LocalDateTime.now().minusDays(30);

        Map<String, Long> bySourceType = new LinkedHashMap<>();
        for (String type : SOURCE_TYPE_ORDER) {
            bySourceType.put(type, 0L);
        }
        for (RiskAlertRepository.SourceTypeCount row : riskAlertRepository.countGroupedBySourceType()) {
            bySourceType.put(row.getSourceType(), row.getCount());
        }

        return AdminStatsResponse.builder()
                .totalUsers(userRepository.count())
                .totalMoodLogs(moodLogRepository.count())
                .totalJournalEntries(journalRepository.count())
                .totalQuestionnaireSubmissions(questionnaireRepository.count())
                .totalChatMessages(chatMessageRepository.count())
                .totalHighRiskAlerts(riskAlertRepository.countByRiskLevel("HIGH"))
                .highRiskAlertsLast30Days(riskAlertRepository.countByRiskLevelAndCreatedAtAfter("HIGH", last30Days))
                .riskAlertsBySourceType(bySourceType)
                .build();
    }

    public List<AdminUserSummaryDto> getUsers() {
        return userRepository.findAll().stream()
                .map(u -> AdminUserSummaryDto.builder()
                        .id(u.getId())
                        .firstName(u.getFirstName())
                        .lastName(u.getLastName())
                        .email(u.getEmail())
                        .role(u.getRole().name())
                        .createdAt(u.getCreatedAt())
                        .moodLogCount(moodLogRepository.countByUserId(u.getId()))
                        .journalEntryCount(journalRepository.countByUserId(u.getId()))
                        .questionnaireCount(questionnaireRepository.countByUserId(u.getId()))
                        .highRiskAlertCount(riskAlertRepository.countByUserIdAndRiskLevel(u.getId(), "HIGH"))
                        .build())
                .toList();
    }

    public List<AdminRiskAlertSummaryDto> getRiskAlerts(int days) {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(days);
        List<RiskAlert> alerts = riskAlertRepository.findByCreatedAtAfterOrderByCreatedAtDesc(cutoff);

        return alerts.stream()
                .map(a -> AdminRiskAlertSummaryDto.builder()
                        .id(a.getId())
                        .userId(a.getUser().getId())
                        .userFirstName(a.getUser().getFirstName())
                        .sourceType(a.getSourceType())
                        .riskLevel(a.getRiskLevel())
                        .actionTaken(a.getActionTaken())
                        .createdAt(a.getCreatedAt())
                        .build())
                .toList();
    }

    // ── Delete user (hard delete, cascades through all related data) ────

    @Transactional
    public void deleteUser(Long userId, User requestingAdmin) {
        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (targetUser.getId().equals(requestingAdmin.getId())) {
            throw new IllegalArgumentException("You cannot delete your own account");
        }

        if (targetUser.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Cannot delete another admin account through this action");
        }


        aiAnalysisRepository.deleteByJournalEntry_User_Id(userId);
        chatMessageRepository.deleteByConversation_User_Id(userId);
        journalRepository.deleteByUserId(userId);
        chatConversationRepository.deleteByUserId(userId);
        moodLogRepository.deleteByUserId(userId);
        questionnaireRepository.deleteByUserId(userId);
        riskAlertRepository.deleteByUserId(userId);
        emailOtpRepository.deleteByUserId(userId);

        userRepository.delete(targetUser);
        log.warn("Admin {} permanently deleted user {}", requestingAdmin.getEmail(), targetUser.getEmail());
    }
}