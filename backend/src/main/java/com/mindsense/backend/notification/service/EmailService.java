package com.mindsense.backend.notification.service;

import com.mindsense.backend.user.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.mail.from-name}")
    private String fromName;

    @Async
    public void sendWelcomeEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(String.format("%s <%s>", fromName, fromEmail));
            message.setTo(user.getEmail());
            message.setSubject("Welcome to MindSense AI");
            message.setText(buildWelcomeBody(user));
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Failed to send welcome email to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    @Async
    public void sendPasswordChangedEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(String.format("%s <%s>", fromName, fromEmail));
            message.setTo(user.getEmail());
            message.setSubject("Your MindSense AI password was changed");
            message.setText(buildPasswordChangedBody(user));
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Failed to send password-changed email to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    @Async
    public void sendOtpEmail(User user, String otpCode) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(String.format("%s <%s>", fromName, fromEmail));
            message.setTo(user.getEmail());
            message.setSubject("Verify your MindSense AI account");
            message.setText(buildOtpBody(user, otpCode));
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Failed to send OTP email to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    private String buildWelcomeBody(User user) {
        return String.format("""
                Hi %s,

                Welcome to MindSense AI! We're glad you're here.

                MindSense AI is an AI-based mental health support system — track your \
                mood day to day, write private journal entries, take PHQ-9 and GAD-7 \
                self-assessments, and talk things through with our AI chatbot whenever \
                you need to.

                Your data is private and only ever visible to you.

                We're glad to have you with us.

                — The MindSense AI team""",
                user.getFirstName());
    }

    private String buildPasswordChangedBody(User user) {
        return String.format("""
            Hi %s,

            This is a confirmation that your MindSense AI account password was 
            just changed successfully.

            If you made this change, no further action is needed.

            If you did NOT change your password, please secure your account 
            immediately and contact us.

            — The MindSense AI team""",
                user.getFirstName());
    }

    private String buildOtpBody(User user, String otpCode) {
        return String.format("""
            Hi %s,

            Your MindSense AI verification code is:

            %s

            This code expires in 10 minutes. If you didn't request this, you can \
            safely ignore this email.

            — The MindSense AI team""",
                user.getFirstName(), otpCode);
    }
}
