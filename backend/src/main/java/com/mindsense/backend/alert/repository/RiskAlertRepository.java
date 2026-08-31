package com.mindsense.backend.alert.repository;

import com.mindsense.backend.alert.model.RiskAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface RiskAlertRepository extends JpaRepository<RiskAlert, Long> {

    long countByRiskLevel(String riskLevel);

    long countByRiskLevelAndCreatedAtAfter(String riskLevel, LocalDateTime after);

    long countByUserIdAndRiskLevel(Long userId, String riskLevel);

    @Query("SELECT r FROM RiskAlert r JOIN FETCH r.user WHERE r.createdAt >= :after ORDER BY r.createdAt DESC")
    List<RiskAlert> findByCreatedAtAfterOrderByCreatedAtDesc(@Param("after") LocalDateTime after);

    @Query("SELECT r.sourceType AS sourceType, COUNT(r) AS count FROM RiskAlert r GROUP BY r.sourceType")
    List<SourceTypeCount> countGroupedBySourceType();

    interface SourceTypeCount {
        String getSourceType();
        Long getCount();
    }

    void deleteByUserId(Long userId);
}