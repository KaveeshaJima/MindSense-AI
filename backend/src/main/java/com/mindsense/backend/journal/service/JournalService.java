package com.mindsense.backend.journal.service;

import com.mindsense.backend.ai.dto.AiAnalyzeResponse;
import com.mindsense.backend.ai.model.AiAnalysisResult;
import com.mindsense.backend.ai.repository.AiAnalysisRepository;
import com.mindsense.backend.ai.service.AiClientService;
import com.mindsense.backend.alert.service.RiskAlertService;
import com.mindsense.backend.journal.dto.JournalRequest;
import com.mindsense.backend.journal.dto.JournalResponse;
import com.mindsense.backend.journal.model.JournalEntry;
import com.mindsense.backend.journal.repository.JournalRepository;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JournalService {

    private final JournalRepository journalRepository;
    private final AiClientService aiClientService;
    private final AiAnalysisRepository aiAnalysisRepository;
    private final RiskAlertService riskAlertService;

    public JournalResponse createEntry(JournalRequest request, User user) {

        JournalEntry entry = JournalEntry.builder()
                .user(user)
                .content(request.getContent())
                .build();

        JournalEntry savedEntry = journalRepository.save(entry);

        AiAnalyzeResponse aiResult = aiClientService.analyzeText(request.getContent());

        AiAnalysisResult analysisResult = AiAnalysisResult.builder()
                .journalEntry(savedEntry)
                .sourceType("JOURNAL")
                .predictedLabel(aiResult.label())
                .confidenceScore(aiResult.confidence())
                .riskLevel(aiResult.riskLevel())
                .build();

        aiAnalysisRepository.save(analysisResult);

        if ("HIGH".equals(aiResult.riskLevel())) {
            riskAlertService.triggerCrisisResponse(
                    user, "JOURNAL", savedEntry.getId(), aiResult.riskLevel());
        }

        return toResponseWithAi(savedEntry, aiResult);
    }



    public List<JournalResponse> getHistory(User user) {

        return journalRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponseWithLatestAi)
                .toList();
    }

    public JournalResponse getById(Long id, User user) {

        JournalEntry entry = journalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Journal entry not found"));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        return toResponseWithLatestAi(entry);
    }



    private boolean hasEmergencyContactSharingEnabled(User user, String riskLevel) {
        return "HIGH".equals(riskLevel)
                && user.isEmergencyContactAlertEnabled()
                && user.getEmergencyContactName() != null && !user.getEmergencyContactName().isBlank()
                && user.getEmergencyContactPhone() != null && !user.getEmergencyContactPhone().isBlank();
    }

    private JournalResponse toResponseWithAi(JournalEntry entry, AiAnalyzeResponse aiResult) {
        User user = entry.getUser();
        boolean shareContact = hasEmergencyContactSharingEnabled(user, aiResult.riskLevel());

        return JournalResponse.builder()
                .id(entry.getId())
                .content(entry.getContent())
                .createdAt(entry.getCreatedAt())
                .predictedLabel(aiResult.label())
                .confidenceScore(aiResult.confidence())
                .riskLevel(aiResult.riskLevel())
                .emergencyContactName(shareContact ? user.getEmergencyContactName() : null)
                .emergencyContactPhone(shareContact ? user.getEmergencyContactPhone() : null)
                .build();
    }


    private JournalResponse toResponseWithLatestAi(JournalEntry entry) {
        Optional<AiAnalysisResult> analysis =
                aiAnalysisRepository.findTopByJournalEntryIdOrderByAnalyzedAtDesc(entry.getId());

        String riskLevel = analysis.map(AiAnalysisResult::getRiskLevel).orElse(null);
        User user = entry.getUser();
        boolean shareContact = hasEmergencyContactSharingEnabled(user, riskLevel);

        return JournalResponse.builder()
                .id(entry.getId())
                .content(entry.getContent())
                .createdAt(entry.getCreatedAt())
                .predictedLabel(analysis.map(AiAnalysisResult::getPredictedLabel).orElse(null))
                .confidenceScore(analysis.map(AiAnalysisResult::getConfidenceScore).orElse(null))
                .riskLevel(riskLevel)
                .emergencyContactName(shareContact ? user.getEmergencyContactName() : null)
                .emergencyContactPhone(shareContact ? user.getEmergencyContactPhone() : null)
                .build();
    }
}