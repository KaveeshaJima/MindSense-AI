package com.mindsense.backend.mood.repository;

import com.mindsense.backend.mood.model.MoodLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface MoodLogRepository extends JpaRepository<MoodLog, Long> {

    List<MoodLog> findByUserIdOrderByLoggedAtDesc(Long userId);
    List<MoodLog> findByUserIdAndLoggedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
    long countByUserId(Long userId);
    void deleteByUserId(Long userId);
}