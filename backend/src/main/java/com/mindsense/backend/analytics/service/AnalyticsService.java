package com.mindsense.backend.analytics.service;

import com.mindsense.backend.ai.model.AiAnalysisResult;
import com.mindsense.backend.ai.repository.AiAnalysisRepository;
import com.mindsense.backend.analytics.dto.AnalyticsResponse;
import com.mindsense.backend.analytics.dto.AnalyticsResponse.*;
import com.mindsense.backend.chatbot.model.ChatMessage;
import com.mindsense.backend.chatbot.repository.ChatMessageRepository;
import com.mindsense.backend.mood.model.MoodLog;
import com.mindsense.backend.mood.repository.MoodLogRepository;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final List<String> EMOTION_LABEL_ORDER =
            List.of("neutral", "stress", "anxiety", "depression");

    private final MoodLogRepository moodLogRepository;
    private final AiAnalysisRepository aiAnalysisRepository;
    private final ChatMessageRepository chatMessageRepository;

    public AnalyticsResponse getAnalytics(User user, int days) {
        LocalDateTime end = LocalDateTime.now();
        LocalDateTime start = LocalDate.now().minusDays(days - 1L).atStartOfDay();

        List<MoodLog> moodLogs =
                moodLogRepository.findByUserIdAndLoggedAtBetween(user.getId(), start, end);


        List<AiAnalysisResult> journalResults =
                aiAnalysisRepository.findByJournalEntry_User_IdAndSourceTypeAndAnalyzedAtBetween(
                        user.getId(), "JOURNAL", start, end);

        List<ChatMessage> chatRiskMessages =
                chatMessageRepository.findUserMessagesWithRiskInRange(user.getId(), start, end);

        return AnalyticsResponse.builder()
                .moodTrend(buildMoodTrend(moodLogs))
                .emotionBreakdown(buildEmotionBreakdown(journalResults))
                .riskTrend(buildRiskTrend(journalResults, chatRiskMessages, days))
                .summary(buildSummary(moodLogs, journalResults, chatRiskMessages))
                .build();
    }

    private List<MoodTrendPoint> buildMoodTrend(List<MoodLog> moodLogs) {

        Map<LocalDate, List<Integer>> byDay = moodLogs.stream()
                .collect(Collectors.groupingBy(
                        m -> m.getLoggedAt().toLocalDate(),
                        Collectors.mapping(MoodLog::getMoodScore, Collectors.toList())));

        return byDay.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> MoodTrendPoint.builder()
                        .date(e.getKey())
                        .averageMoodScore(
                                e.getValue().stream().mapToInt(Integer::intValue).average().orElse(0))
                        .build())
                .toList();
    }

    private List<EmotionCount> buildEmotionBreakdown(List<AiAnalysisResult> journalResults) {
        Map<String, Long> counts = journalResults.stream()
                .collect(Collectors.groupingBy(AiAnalysisResult::getPredictedLabel, Collectors.counting()));

        return EMOTION_LABEL_ORDER.stream()
                .filter(counts::containsKey)
                .map(label -> EmotionCount.builder().label(label).count(counts.get(label)).build())
                .toList();
    }

    private List<RiskTrendPoint> buildRiskTrend(
            List<AiAnalysisResult> journalResults, List<ChatMessage> chatMessages, int days) {


        Map<LocalDate, long[]> counts = new TreeMap<>();
        LocalDate cursor = LocalDate.now().minusDays(days - 1L);
        for (int i = 0; i < days; i++) {
            counts.put(cursor.plusDays(i), new long[3]); // [low, moderate, high]
        }

        for (AiAnalysisResult r : journalResults) {
            bump(counts, r.getAnalyzedAt().toLocalDate(), r.getRiskLevel());
        }
        for (ChatMessage m : chatMessages) {
            bump(counts, m.getSentAt().toLocalDate(), m.getDetectedRiskLevel());
        }

        return counts.entrySet().stream()
                .map(e -> RiskTrendPoint.builder()
                        .date(e.getKey())
                        .low(e.getValue()[0])
                        .moderate(e.getValue()[1])
                        .high(e.getValue()[2])
                        .build())
                .toList();
    }

    private void bump(Map<LocalDate, long[]> counts, LocalDate day, String riskLevel) {
        long[] bucket = counts.get(day);
        if (bucket == null || riskLevel == null) return; // outside range or unset
        switch (riskLevel) {
            case "LOW" -> bucket[0]++;
            case "MODERATE" -> bucket[1]++;
            case "HIGH" -> bucket[2]++;
            default -> { /* unrecognized value — ignored rather than thrown, so a bad row can't 500 the whole dashboard */ }
        }
    }

    private Summary buildSummary(
            List<MoodLog> moodLogs, List<AiAnalysisResult> journalResults, List<ChatMessage> chatMessages) {

        long highRiskCount =
                journalResults.stream().filter(r -> "HIGH".equals(r.getRiskLevel())).count()
                        + chatMessages.stream().filter(m -> "HIGH".equals(m.getDetectedRiskLevel())).count();

        return Summary.builder()
                .totalMoodLogs(moodLogs.size())
                .totalJournalEntries(journalResults.size())
                .totalChatMessages(chatMessages.size())
                .highRiskCount(highRiskCount)
                .build();
    }
}