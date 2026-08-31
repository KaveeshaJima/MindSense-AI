package com.mindsense.backend.journal.controller;

import com.mindsense.backend.journal.dto.JournalRequest;
import com.mindsense.backend.journal.dto.JournalResponse;
import com.mindsense.backend.journal.service.JournalService;
import com.mindsense.backend.user.model.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/journal")
@RequiredArgsConstructor
public class JournalController {

    private final JournalService journalService;

    @PostMapping
    public ResponseEntity<JournalResponse> create(
            @RequestBody @Valid JournalRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(journalService.createEntry(request, user));
    }

    @GetMapping
    public ResponseEntity<List<JournalResponse>> getHistory(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(journalService.getHistory(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JournalResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(journalService.getById(id, user));
    }
}