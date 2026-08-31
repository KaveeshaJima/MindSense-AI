package com.mindsense.backend.questionnaire.controller;

import com.mindsense.backend.questionnaire.dto.QuestionnaireRequest;
import com.mindsense.backend.questionnaire.dto.QuestionnaireResponseDto;
import com.mindsense.backend.questionnaire.service.QuestionnaireService;
import com.mindsense.backend.user.model.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questionnaire")
@RequiredArgsConstructor
public class QuestionnaireController {

    private final QuestionnaireService questionnaireService;


    @PostMapping
    public ResponseEntity<QuestionnaireResponseDto> submit(
            @RequestBody @Valid QuestionnaireRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(
                questionnaireService.submit(request, user));
    }


    @GetMapping
    public ResponseEntity<List<QuestionnaireResponseDto>> getHistory(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(
                questionnaireService.getHistory(user));
    }


    @GetMapping("/type/{type}")
    public ResponseEntity<List<QuestionnaireResponseDto>> getByType(
            @PathVariable String type,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(
                questionnaireService.getByType(user, type));
    }
}