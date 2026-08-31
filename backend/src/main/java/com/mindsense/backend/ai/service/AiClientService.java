package com.mindsense.backend.ai.service;

import com.mindsense.backend.ai.dto.AiAnalyzeRequest;
import com.mindsense.backend.ai.dto.AiAnalyzeResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class AiClientService {

    private final RestTemplate restTemplate;

    @Value("${ai.service.base-url}")
    private String aiServiceUrl;

    public AiAnalyzeResponse analyzeText(String text) {
        String url = aiServiceUrl + "/analyze";
        AiAnalyzeRequest request = new AiAnalyzeRequest(text);
        return restTemplate.postForObject(url, request, AiAnalyzeResponse.class);
    }
}