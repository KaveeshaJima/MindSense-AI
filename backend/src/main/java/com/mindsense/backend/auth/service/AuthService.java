package com.mindsense.backend.auth.service;

import com.mindsense.backend.auth.dto.AuthResponse;
import com.mindsense.backend.auth.dto.ChangePasswordRequest;
import com.mindsense.backend.auth.dto.LoginRequest;
import com.mindsense.backend.auth.dto.RegisterRequest;
import com.mindsense.backend.auth.dto.ResendOtpRequest;
import com.mindsense.backend.auth.dto.VerifyOtpRequest;
import com.mindsense.backend.auth.model.EmailOtp;
import com.mindsense.backend.auth.repository.EmailOtpRepository;
import com.mindsense.backend.notification.service.EmailService;
import com.mindsense.backend.security.jwt.JwtService;
import com.mindsense.backend.user.model.Role;
import com.mindsense.backend.user.model.User;
import com.mindsense.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final long RESEND_COOLDOWN_SECONDS = 60;

    private final UserRepository userRepository;
    private final EmailOtpRepository emailOtpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    // ── Register ─────────────────────────────────────────────────

    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .emailVerified(false)
                .termsAcceptedAt(request.isAcceptedTerms() ? LocalDateTime.now() : null)
                .build();

        userRepository.save(user);

        String otpCode = generateAndSaveOtp(user);

        try {
            emailService.sendOtpEmail(user, otpCode);
        } catch (Exception e) {
            log.warn("Could not dispatch OTP email for {}: {}", user.getEmail(), e.getMessage());
        }


        return AuthResponse.builder()
                .email(user.getEmail())
                .message("Verification code sent to your email")
                .build();
    }

    // ── Email verification ──────────────────────────────────────

    public AuthResponse verifyOtp(VerifyOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("No account found for this email"));

        if (user.isEmailVerified()) {
            throw new IllegalArgumentException("This account is already verified");
        }

        EmailOtp otp = emailOtpRepository.findTopByUserIdOrderByCreatedAtDesc(user.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "No verification code found — please request a new one"));

        if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("This code has expired — please request a new one");
        }

        if (!otp.getOtpCode().equals(request.getOtpCode())) {
            throw new IllegalArgumentException("Incorrect verification code");
        }

        user.setEmailVerified(true);
        userRepository.save(user);

        try {
            emailService.sendWelcomeEmail(user);
        } catch (Exception e) {
            log.warn("Could not dispatch welcome email for {}: {}", user.getEmail(), e.getMessage());
        }

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .message("Email verified — welcome to MindSense AI")
                .build();
    }

    public AuthResponse resendOtp(ResendOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("No account found for this email"));

        if (user.isEmailVerified()) {
            throw new IllegalArgumentException("This account is already verified — you can log in.");
        }

        emailOtpRepository.findTopByUserIdOrderByCreatedAtDesc(user.getId())
                .ifPresent(lastOtp -> {
                    LocalDateTime earliestAllowed = lastOtp.getCreatedAt().plusSeconds(RESEND_COOLDOWN_SECONDS);
                    if (earliestAllowed.isAfter(LocalDateTime.now())) {
                        throw new IllegalArgumentException(
                                "Please wait a moment before requesting another code");
                    }
                });

        String otpCode = generateAndSaveOtp(user);

        try {
            emailService.sendOtpEmail(user, otpCode);
        } catch (Exception e) {
            log.warn("Could not dispatch OTP email for {}: {}", user.getEmail(), e.getMessage());
        }

        return AuthResponse.builder()
                .email(user.getEmail())
                .message("A new verification code has been sent")
                .build();
    }

    private String generateAndSaveOtp(User user) {
        String otpCode = String.format("%06d", new SecureRandom().nextInt(1_000_000));

        EmailOtp otp = EmailOtp.builder()
                .user(user)
                .otpCode(otpCode)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build();
        emailOtpRepository.save(otp);

        // Never log the code itself — only that one was issued.
        log.info("OTP issued for {}", user.getEmail());

        return otpCode;
    }

    // ── Login ─────────────────────────────────────────────────────

    public AuthResponse login(LoginRequest request) {


        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();

        if (!user.isEmailVerified()) {
            throw new IllegalArgumentException("Please verify your email before logging in");
        }

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .message("Login successful")
                .build();
    }

    public void changePassword(ChangePasswordRequest request, User user) {
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        try {
            emailService.sendPasswordChangedEmail(user);
        } catch (Exception e) {
            log.warn("Could not dispatch password-changed email for {}: {}", user.getEmail(), e.getMessage());
        }
    }
}