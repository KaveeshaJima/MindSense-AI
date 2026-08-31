package com.mindsense.backend.ai.repository;

import com.mindsense.backend.ai.model.AiAnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AiAnalysisRepository extends JpaRepository<AiAnalysisResult, Long> {

    Optional<AiAnalysisResult> findTopByJournalEntryIdOrderByAnalyzedAtDesc(Long journalEntryId);
    @Query("SELECT a FROM AiAnalysisResult a WHERE a.journalEntry.user.id = :userId " +
            "AND a.sourceType = :sourceType AND a.analyzedAt BETWEEN :start AND :end")
    List<AiAnalysisResult> findByJournalEntry_User_IdAndSourceTypeAndAnalyzedAtBetween(
            @Param("userId") Long userId, @Param("sourceType") String sourceType,
            @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
    void deleteByJournalEntry_User_Id(Long userId);
}