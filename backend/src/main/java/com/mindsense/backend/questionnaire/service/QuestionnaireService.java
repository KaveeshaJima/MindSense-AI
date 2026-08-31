package com.mindsense.backend.questionnaire.service;

import com.mindsense.backend.alert.service.RiskAlertService;
import com.mindsense.backend.questionnaire.dto.QuestionnaireRequest;
import com.mindsense.backend.questionnaire.dto.QuestionnaireResponseDto;
import com.mindsense.backend.questionnaire.model.QuestionnaireResponse;
import com.mindsense.backend.questionnaire.repository.QuestionnaireRepository;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class QuestionnaireService {

    private final QuestionnaireRepository questionnaireRepository;
    private final RiskAlertService riskAlertService;

    private static final Map<String, String> PHQ9_RISK_MAP = Map.of(
            "Minimal", "LOW",
            "Mild", "LOW",
            "Moderate", "MODERATE",
            "Moderately Severe", "HIGH",
            "Severe", "HIGH"
    );

    private static final Map<String, String> GAD7_RISK_MAP = Map.of(
            "Minimal", "LOW",
            "Mild", "LOW",
            "Moderate", "MODERATE",
            "Severe", "HIGH"
    );

    private String mapSeverityToRiskLevel(String type, String severity) {
        Map<String, String> table = "GAD7".equals(type) ? GAD7_RISK_MAP : PHQ9_RISK_MAP;
        return table.getOrDefault(severity, "LOW");
    }

    // ── Submit questionnaire ─────────────────────────────────────────

    public QuestionnaireResponseDto submit(
            QuestionnaireRequest request, User user) {

        String type = request.getQuestionnaireType().toUpperCase();
        if (!type.equals("PHQ9") && !type.equals("GAD7")) {
            throw new IllegalArgumentException("Invalid type. Use PHQ9 or GAD7");
        }

        int expected = type.equals("PHQ9") ? 9 : 7;
        if (request.getAnswers().size() != expected) {
            throw new IllegalArgumentException(
                    type + " requires exactly " + expected + " answers");
        }

        for (Integer answer : request.getAnswers()) {
            if (answer < 0 || answer > 3) {
                throw new IllegalArgumentException(
                        "Each answer must be between 0 and 3");
            }
        }

        int totalScore = request.getAnswers()
                .stream()
                .mapToInt(Integer::intValue)
                .sum();

        String severity = calculateSeverity(type, totalScore);

        String answersRaw = request.getAnswers()
                .stream()
                .map(String::valueOf)
                .reduce((a, b) -> a + "," + b)
                .orElse("");

        QuestionnaireResponse entity = QuestionnaireResponse.builder()
                .user(user)
                .questionnaireType(type)
                .totalScore(totalScore)
                .severityLevel(severity)
                .answersRaw(answersRaw)
                .build();

        QuestionnaireResponse saved = questionnaireRepository.save(entity);

        String mappedRiskLevel = mapSeverityToRiskLevel(type, severity);
        if ("HIGH".equals(mappedRiskLevel)) {
            riskAlertService.triggerCrisisResponse(
                    user, "QUESTIONNAIRE", saved.getId(), mappedRiskLevel);
        }

        String emergencyContactName = null;
        String emergencyContactPhone = null;
        if ("HIGH".equals(mappedRiskLevel)
                && user.isEmergencyContactAlertEnabled()
                && user.getEmergencyContactName() != null && !user.getEmergencyContactName().isBlank()
                && user.getEmergencyContactPhone() != null && !user.getEmergencyContactPhone().isBlank()) {
            emergencyContactName = user.getEmergencyContactName();
            emergencyContactPhone = user.getEmergencyContactPhone();
        }

        return toDto(saved, emergencyContactName, emergencyContactPhone);
    }

    // ── Get all results for user ──────────────────────────────────

    public List<QuestionnaireResponseDto> getHistory(User user) {
        return questionnaireRepository
                .findByUserIdOrderBySubmittedAtDesc(user.getId())
                .stream()
                .map(this::toDto)
                .toList();
    }

    // ── Get by type (PHQ9 or GAD7) ────────────────────────────────

    public List<QuestionnaireResponseDto> getByType(User user, String type) {
        return questionnaireRepository
                .findByUserIdAndQuestionnaireTypeOrderBySubmittedAtDesc(
                        user.getId(), type.toUpperCase())
                .stream()
                .map(this::toDto)
                .toList();
    }

    // ── Scoring Logic (unchanged) ─────────────────────────────────

    private String calculateSeverity(String type, int score) {
        if (type.equals("PHQ9")) {
            if (score <= 4)  return "Minimal";
            if (score <= 9)  return "Mild";
            if (score <= 14) return "Moderate";
            if (score <= 19) return "Moderately Severe";
            return "Severe";
        } else {
            if (score <= 4)  return "Minimal";
            if (score <= 9)  return "Mild";
            if (score <= 14) return "Moderate";
            return "Severe";
        }
    }

    // ── Helpers ────────────────────────────────────────────────────

    // existing call sites (getHistory/getByType) keep using this one-arg form unchanged
    private QuestionnaireResponseDto toDto(QuestionnaireResponse entity) {
        return toDto(entity, null, null);
    }

    private QuestionnaireResponseDto toDto(
            QuestionnaireResponse entity, String emergencyContactName, String emergencyContactPhone) {
        List<Integer> answers = Arrays.stream(entity.getAnswersRaw().split(","))
                .map(Integer::parseInt)
                .toList();

        return QuestionnaireResponseDto.builder()
                .id(entity.getId())
                .questionnaireType(entity.getQuestionnaireType())
                .totalScore(entity.getTotalScore())
                .severityLevel(entity.getSeverityLevel())
                .answers(answers)
                .submittedAt(entity.getSubmittedAt())
                .emergencyContactName(emergencyContactName)
                .emergencyContactPhone(emergencyContactPhone)
                .build();
    }
}