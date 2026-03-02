package com.automobile.userservice.controller;

import com.automobile.userservice.dto.*;
import com.automobile.userservice.service.ForgotPasswordService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/forgot-password")
@RequiredArgsConstructor
public class ForgotPasswordController {

    private final ForgotPasswordService forgotPasswordService;

    /**
     * POST /api/users/forgot-password/send-otp
     * Body: { "email": "user@example.com" }
     */
    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse> sendOtp(
            @Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(forgotPasswordService.sendOtp(request));
    }

    /**
     * POST /api/users/forgot-password/verify-otp
     * Body: { "email": "user@example.com", "otp": "1234" }
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request) {
        return ResponseEntity.ok(forgotPasswordService.verifyOtp(request));
    }

    /**
     * POST /api/users/forgot-password/reset
     * Body: { "email": "...", "otp": "1234", "newPassword": "..." }
     */
    @PostMapping("/reset")
    public ResponseEntity<ApiResponse> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        return ResponseEntity.ok(forgotPasswordService.resetPassword(request));
    }
}