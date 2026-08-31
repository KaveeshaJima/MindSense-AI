package com.mindsense.backend.analytics.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class AnalyticsResponse {

    private List<MoodTrendPoint> moodTrend;
    private List<EmotionCount> emotionBreakdown;
    private List<RiskTrendPoint> riskTrend;
    private Summary summary;

    @Getter
    @Builder
    public static class MoodTrendPoint {
        private LocalDate date;
        private double averageMoodScore;
    }

    @Getter
    @Builder
    public static class EmotionCount {
        private String label;   // neutral | stress | anxiety | depression
        private long count;
    }

    @Getter
    @Builder
    public static class RiskTrendPoint {
        private LocalDate date;
        private long low;
        private long moderate;
        private long high;
    }

    @Getter
    @Builder
    public static class Summary {
        private long totalMoodLogs;
        private long totalJournalEntries;
        private long totalChatMessages;
        private long highRiskCount;
    }
}