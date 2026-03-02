package com.automobile.userservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private final StringRedisTemplate redisTemplate;
    private final JavaMailSender mailSender;

    private static final String OTP_PREFIX     = "otp:";
    private static final int    OTP_EXPIRY_MIN = 5;   // OTP valid for 5 minutes
    private static final int    OTP_LENGTH     = 4;

    /**
     * Generate a 4-digit OTP, store in Redis with 5-min TTL, send to email.
     */
    public void generateAndSendOtp(String email) {
        String otp = generateOtp();
        String key = OTP_PREFIX + email.toLowerCase();

        // Store in Redis with 5-minute expiry
        redisTemplate.opsForValue().set(key, otp, Duration.ofMinutes(OTP_EXPIRY_MIN));

        // Send email
        sendEmail(email, otp);
        log.info("OTP sent to email: {}", email);
    }

    /**
     * Verify OTP matches what's stored in Redis.
     */
    public boolean verifyOtp(String email, String otp) {
        String key   = OTP_PREFIX + email.toLowerCase();
        String stored = redisTemplate.opsForValue().get(key);
        return stored != null && stored.equals(otp.trim());
    }

    /**
     * Delete OTP from Redis after successful password reset.
     */
    public void deleteOtp(String email) {
        redisTemplate.delete(OTP_PREFIX + email.toLowerCase());
    }

    // ─── private helpers ───────────────────────────────

    private String generateOtp() {
        SecureRandom random = new SecureRandom();
        int num = random.nextInt(9000) + 1000; // always 4 digits (1000-9999)
        return String.valueOf(num);
    }

    private void sendEmail(String toEmail, String otp) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom("bitramohanyaswanthkumar@gmail.com");
            msg.setTo(toEmail);
            msg.setSubject("AutoVault - Password Reset OTP");
            msg.setText(
                    "Hello,\n\n" +
                            "Your OTP for password reset is:\n\n" +
                            "    " + otp + "\n\n" +
                            "This OTP is valid for " + OTP_EXPIRY_MIN + " minutes.\n" +
                            "If you did not request this, please ignore this email.\n\n" +
                            "— AutoVault Team"
            );
            mailSender.send(msg);
        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", toEmail, e.getMessage());
            throw new RuntimeException("Failed to send OTP email. Please try again.");
        }
    }
}