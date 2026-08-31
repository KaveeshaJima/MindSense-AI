package com.mindsense.backend.mood.service;

import com.mindsense.backend.mood.dto.MoodRequest;
import com.mindsense.backend.mood.dto.MoodResponse;
import com.mindsense.backend.mood.model.MoodLog;
import com.mindsense.backend.mood.repository.MoodLogRepository;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MoodService {

    private final MoodLogRepository moodLogRepository;

    // ── Log a new mood ────────────────────────────────────────────

    public MoodResponse logMood(MoodRequest request, User user) {

        MoodLog moodLog = MoodLog.builder()
                .user(user)
                .moodScore(request.getMoodScore())
                .note(request.getNote())
                .build();

        MoodLog saved = moodLogRepository.save(moodLog);

        return toResponse(saved);
    }

    // ── Get mood history for a user ───────────────────────────────

    public List<MoodResponse> getMoodHistory(User user) {

        return moodLogRepository
                .findByUserIdOrderByLoggedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ── Helper ────────────────────────────────────────────────────

    private MoodResponse toResponse(MoodLog log) {
        return MoodResponse.builder()
                .id(log.getId())
                .moodScore(log.getMoodScore())
                .note(log.getNote())
                .loggedAt(log.getLoggedAt())
                .build();
    }

    public MoodResponse updateMood(Long id, MoodRequest request, User user) {
        MoodLog log = moodLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mood log not found"));

        if (!log.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        log.setMoodScore(request.getMoodScore());
        log.setNote(request.getNote());

        return toResponse(moodLogRepository.save(log));
    }

    public void deleteMood(Long id, User user) {
        MoodLog log = moodLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mood log not found"));

        if (!log.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        moodLogRepository.delete(log);
    }
}