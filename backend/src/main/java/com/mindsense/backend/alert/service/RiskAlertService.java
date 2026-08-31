package com.mindsense.backend.alert.service;

import com.mindsense.backend.alert.model.RiskAlert;
import com.mindsense.backend.alert.repository.RiskAlertRepository;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RiskAlertService {

    private final RiskAlertRepository riskAlertRepository;

    public void triggerCrisisResponse(User user, String sourceType, Long sourceId, String riskLevel) {

        RiskAlert alert = RiskAlert.builder()
                .user(user)
                .sourceType(sourceType)
                .sourceId(sourceId)
                .riskLevel(riskLevel)
                .actionTaken("SHOWED_HELPLINE")
                .build();

        riskAlertRepository.save(alert);
    }
}