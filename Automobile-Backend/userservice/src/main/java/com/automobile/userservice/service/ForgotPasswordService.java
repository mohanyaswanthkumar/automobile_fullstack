package com.automobile.userservice.service;

import com.automobile.userservice.dto.*;
import com.automobile.userservice.exception.BadRequestException;
import com.automobile.userservice.exception.ResourceNotFoundException;
import com.automobile.userservice.model.User;
import com.automobile.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ForgotPasswordService {

    private final UserRepository  userRepository;
    private final OtpService      otpService;
    private final PasswordEncoder passwordEncoder;

    /** Step 1 — Send OTP */
    public ApiResponse sendOtp(ForgotPasswordRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            otpService.generateAndSendOtp(email);
        }
        // Always same response to prevent email enumeration
        return ApiResponse.success("If this email is registered, an OTP has been sent.");
    }

    /** Step 2 — Verify OTP only (no password change yet) */
    public ApiResponse verifyOtp(VerifyOtpRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        if (!otpService.verifyOtp(email, request.getOtp())) {
            throw new BadRequestException("Invalid or expired OTP. Please try again.");
        }
        return ApiResponse.success("OTP verified successfully.");
    }

    /** Step 3 — Reset password (re-verify OTP + update password) */
    @Transactional
    public ApiResponse resetPassword(ResetPasswordRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        if (!otpService.verifyOtp(email, request.getOtp())) {
            throw new BadRequestException("Invalid or expired OTP. Please request a new one.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        otpService.deleteOtp(email); // prevent OTP reuse

        log.info("Password reset for: {}", user.getUsername());
        return ApiResponse.success("Password reset successfully. You can now log in.");
    }
}