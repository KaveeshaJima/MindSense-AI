package com.mindsense.backend.chatbot.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GeminiClientService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.model}")
    private String model;

    private static final String SAFETY_SYSTEM_PROMPT = """
            You are a supportive mental wellness assistant inside the MindSense AI app.
            Rules you must always follow:
            1. Be warm, empathetic, and non-judgmental. Validate the user's feelings.
            2. NEVER provide a medical diagnosis or claim certainty about their condition.
            3. NEVER suggest medication, dosages, or specific treatments.
            4. If the user expresses thoughts of self-harm or suicide, immediately respond
               with empathy and mention that help is available through crisis helplines.
               Do not continue casual conversation until safety is acknowledged.
            5. CRITICAL: Your entire response must be under 80 words, in 3-4 short sentences.
               Do not exceed this length under any circumstances.
            6. Always remember you are an AI assistant, not a substitute for professional care.
            """;

    public String getChatResponse(String userMessage, String riskLevelContext) {

        String contextualPrompt = SAFETY_SYSTEM_PROMPT +
                "\n\nContext for this message — Detected risk level: " + riskLevelContext +
                (riskLevelContext.equals("HIGH")
                        ? "\nIMPORTANT: This message shows signs of significant distress. " +
                          "Prioritize safety, warmth, and gently mention that crisis support " +
                          "is available (e.g., a national mental health helpline)."
                        : "");

        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, apiKey);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = Map.of(
                "system_instruction", Map.of(
                        "parts", List.of(Map.of("text", contextualPrompt))
                ),
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", userMessage)))
                ),
                "generationConfig", Map.of(
                        "maxOutputTokens", 4000,
                        "temperature", 0.7
                )
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            String response = restTemplate.postForObject(url, entity, String.class);
            JsonNode root = objectMapper.readTree(response);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();
        } catch (Exception e) {
            e.printStackTrace();
            return "I'm having trouble responding right now. If you're in distress, " +
                    "please reach out to a crisis helpline or someone you trust.";
        }
    }
}