package com.mindsense.backend.questionnaire.repository;

import com.mindsense.backend.questionnaire.model.QuestionnaireResponse;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionnaireRepository
        extends JpaRepository<QuestionnaireResponse, Long> {

    List<QuestionnaireResponse> findByUserIdOrderBySubmittedAtDesc(Long userId);

    List<QuestionnaireResponse> findByUserIdAndQuestionnaireTypeOrderBySubmittedAtDesc(
            Long userId, String type);
    long countByUserId(Long userId);
    void deleteByUserId(Long userId);
}