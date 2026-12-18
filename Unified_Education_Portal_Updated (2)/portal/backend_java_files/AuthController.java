package com.eduportal.controller;

import com.eduportal.entity.OtpToken;
import com.eduportal.repository.OtpTokenRepository;
import com.eduportal.repository.UserRepository;
import com.eduportal.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OtpTokenRepository otpTokenRepository;

    @Autowired
    private EmailService emailService;

    // Endpoint 1 — POST /api/auth/forgot-password
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        String email = request.get("email");

        if (email == null || email.trim().isEmpty()) {
            response.put("status", "failure");
            response.put("message", "Email is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        String cleanEmail = email.trim().toLowerCase();

        // Check if email exists in users table
        boolean userExists = userRepository.existsByEmail(cleanEmail);
        if (!userExists) {
            response.put("status", "failure");
            response.put("message", "Email not registered in EduPortal");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        // Generate 6-digit OTP
        String otp = String.valueOf((int) (Math.random() * 900000) + 100000);

        // Delete any existing OTP rows for this email
        otpTokenRepository.deleteByEmail(cleanEmail);

        // Save new OtpToken row with 10 minutes expiry
        OtpToken tokenRecord = new OtpToken(cleanEmail, otp, LocalDateTime.now().plusMinutes(10));
        otpTokenRepository.save(tokenRecord);

        // Send email via JavaMailSender
        try {
            emailService.sendOtpEmail(cleanEmail, otp);
        } catch (Exception e) {
            System.err.println("⚠️ Mail delivery warning: " + e.getMessage());
        }

        response.put("status", "success");
        response.put("message", "OTP sent to your email");
        return ResponseEntity.ok(response);
    }

    // Endpoint 2 — POST /api/auth/verify-otp
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || otp == null || email.trim().isEmpty() || otp.trim().isEmpty()) {
            response.put("status", "failure");
            response.put("message", "Email and OTP are required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        String cleanEmail = email.trim().toLowerCase();
        String cleanOtp = otp.trim();

        // Find unused OtpToken
        Optional<OtpToken> tokenOpt = otpTokenRepository.findByEmailAndUsedFalse(cleanEmail);
        if (tokenOpt.isEmpty()) {
            response.put("status", "failure");
            response.put("message", "No OTP requested. Please request a new one.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        OtpToken tokenRecord = tokenOpt.get();

        // Check Expiration
        if (tokenRecord.getExpiryTime().isBefore(LocalDateTime.now())) {
            otpTokenRepository.delete(tokenRecord);
            response.put("status", "failure");
            response.put("message", "OTP expired. Please request a new one.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        int attempts = tokenRecord.getAttempts() + 1;
        tokenRecord.setAttempts(attempts);

        // Check Max Attempts (3)
        if (attempts >= 3 && !tokenRecord.getOtp().equals(cleanOtp)) {
            otpTokenRepository.delete(tokenRecord);
            response.put("status", "failure");
            response.put("message", "Too many wrong attempts. Request a new OTP.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Check Incorrect OTP
        if (!tokenRecord.getOtp().equals(cleanOtp)) {
            otpTokenRepository.save(tokenRecord);
            int remaining = 3 - attempts;
            response.put("status", "failure");
            response.put("message", "Incorrect OTP. " + remaining + " attempts remaining.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // OTP Matches -> Generate UUID resetToken
        String resetToken = UUID.randomUUID().toString();
        tokenRecord.setResetToken(resetToken);
        tokenRecord.setUsed(true);
        otpTokenRepository.save(tokenRecord);

        response.put("status", "success");
        response.put("resetToken", resetToken);
        return ResponseEntity.ok(response);
    }

    // Endpoint 3 — POST /api/auth/reset-password
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        String email = request.get("email");
        String resetToken = request.get("resetToken");
        String newPassword = request.get("newPassword");

        if (email == null || resetToken == null || newPassword == null) {
            response.put("status", "failure");
            response.put("message", "Email, resetToken, and newPassword are required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        String cleanEmail = email.trim().toLowerCase();
        String cleanPassword = newPassword.trim();

        // Validate reset session
        Optional<OtpToken> tokenOpt = otpTokenRepository.findByEmailAndResetToken(cleanEmail, resetToken);
        if (tokenOpt.isEmpty() || !tokenOpt.get().isUsed()) {
            response.put("status", "failure");
            response.put("message", "Invalid or expired reset session. Start again.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Validate Password Length (>= 6)
        if (cleanPassword.length() < 6) {
            response.put("status", "failure");
            response.put("message", "Password must be at least 6 characters.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Find user & update password
        var userOpt = userRepository.findByEmail(cleanEmail);
        if (userOpt.isEmpty()) {
            response.put("status", "failure");
            response.put("message", "Email not registered in EduPortal");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        var user = userOpt.get();
        user.setPassword(cleanPassword);
        userRepository.save(user);

        // Delete OTP Token row
        otpTokenRepository.delete(tokenOpt.get());

        response.put("status", "success");
        response.put("message", "Password reset successfully!");
        return ResponseEntity.ok(response);
    }
}
