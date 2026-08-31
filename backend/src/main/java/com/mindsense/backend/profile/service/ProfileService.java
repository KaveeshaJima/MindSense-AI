package com.mindsense.backend.profile.service;

import com.mindsense.backend.profile.dto.ProfileRequest;
import com.mindsense.backend.profile.dto.ProfileResponse;
import com.mindsense.backend.user.model.User;
import com.mindsense.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;

    // ── Get current user's profile ─────────────────────────────

    public ProfileResponse getProfile(User user) {
        return toResponse(user);
    }

    // ── Update profile ─────────────────────────────────────────

    public ProfileResponse updateProfile(ProfileRequest request, User user) {

        if (request.getFirstName() != null && !request.getFirstName().isBlank()) {
            user.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null && !request.getLastName().isBlank()) {
            user.setLastName(request.getLastName());
        }
        if (request.getEmergencyContactAlertEnabled() != null) {
            user.setEmergencyContactAlertEnabled(request.getEmergencyContactAlertEnabled());
        }
        user.setDateOfBirth(request.getDateOfBirth());
        user.setGender(request.getGender());
        user.setEmergencyContactName(request.getEmergencyContactName());
        user.setEmergencyContactPhone(request.getEmergencyContactPhone());
        user.setBio(request.getBio());

        User saved = userRepository.save(user);

        return toResponse(saved);
    }

    // ── Helper ────────────────────────────────────────────────

    private ProfileResponse toResponse(User user) {
        return ProfileResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .dateOfBirth(user.getDateOfBirth())
                .gender(user.getGender())
                .emergencyContactName(user.getEmergencyContactName())
                .emergencyContactPhone(user.getEmergencyContactPhone())
                .bio(user.getBio())
                .role(user.getRole().name())
                .emergencyContactAlertEnabled(user.isEmergencyContactAlertEnabled())
                .emailNotificationsEnabled(user.isEmailNotificationsEnabled())
                .build();
    }
}