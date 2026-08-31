package com.mindsense.backend.ai.dto;

public record AiAnalyzeResponse(String label, double confidence, String riskLevel) {
}