package com.mindsense.backend.profile.controller;

import com.mindsense.backend.profile.dto.ProfileRequest;
import com.mindsense.backend.profile.dto.ProfileResponse;
import com.mindsense.backend.profile.service.ProfileService;
import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(profileService.getProfile(user));
    }

    @PutMapping
    public ResponseEntity<ProfileResponse> updateProfile(
            @RequestBody ProfileRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(profileService.updateProfile(request, user));
    }
}
