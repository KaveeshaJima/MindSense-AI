package com.mindsense.backend.mood.controller;

import com.mindsense.backend.mood.dto.MoodRequest;
import com.mindsense.backend.mood.dto.MoodResponse;
import com.mindsense.backend.mood.service.MoodService;
import com.mindsense.backend.user.model.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mood")
@RequiredArgsConstructor
public class MoodController {

    private final MoodService moodService;


    @PostMapping
    public ResponseEntity<MoodResponse> logMood(
            @RequestBody @Valid MoodRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(moodService.logMood(request, user));
    }


    @GetMapping
    public ResponseEntity<List<MoodResponse>> getMoodHistory(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(moodService.getMoodHistory(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MoodResponse> updateMood(
            @PathVariable Long id,
            @RequestBody @Valid MoodRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(moodService.updateMood(id, request, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMood(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        moodService.deleteMood(id, user);
        return ResponseEntity.noContent().build();
    }
}
