package com.mindsense.backend.auth.controller;

import com.mindsense.backend.auth.dto.AuthResponse;
import com.mindsense.backend.auth.dto.ChangePasswordRequest;
import com.mindsense.backend.auth.dto.LoginRequest;
import com.mindsense.backend.auth.dto.RegisterRequest;
import com.mindsense.backend.auth.dto.ResendOtpRequest;
import com.mindsense.backend.auth.dto.VerifyOtpRequest;
import com.mindsense.backend.auth.service.AuthService;
import com.mindsense.backend.user.model.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @RequestBody @Valid RegisterRequest request) {

        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<AuthResponse> verifyOtp(
            @RequestBody @Valid VerifyOtpRequest request) {

        return ResponseEntity.ok(authService.verifyOtp(request));
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<AuthResponse> resendOtp(
            @RequestBody @Valid ResendOtpRequest request) {

        return ResponseEntity.ok(authService.resendOtp(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @RequestBody @Valid LoginRequest request) {

        return ResponseEntity.ok(authService.login(request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<AuthResponse> changePassword(
            @RequestBody @Valid ChangePasswordRequest request,
            @AuthenticationPrincipal User user) {

        authService.changePassword(request, user);
        return ResponseEntity.ok(AuthResponse.builder().message("Password changed successfully").build());
    }
}