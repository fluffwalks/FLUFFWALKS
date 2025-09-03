package com.fluffwalks.backend.features.users.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {
    
    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final int OTP_LENGTH = 6;
    private static final int OTP_EXPIRY_MINUTES = 10;
    
    // In-memory storage for OTPs (in production, use Redis or database)
    private final Map<String, OtpData> otpStorage = new ConcurrentHashMap<>();
    
    private static class OtpData {
        private final String otp;
        private final LocalDateTime expiryTime;
        private final String email;
        
        public OtpData(String otp, LocalDateTime expiryTime, String email) {
            this.otp = otp;
            this.expiryTime = expiryTime;
            this.email = email;
        }
        
        public String getOtp() { return otp; }
        public LocalDateTime getExpiryTime() { return expiryTime; }
        public String getEmail() { return email; }
        public boolean isExpired() { return LocalDateTime.now().isAfter(expiryTime); }
    }
    
    /**
     * Generates a 6-digit OTP for the given email
     * 
     * @param email The email address to generate OTP for
     * @return The generated OTP
     */
    public String generateOtp(String email) {
        String otp = generateRandomOtp();
        LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);
        
        // Store OTP with expiry time
        otpStorage.put(email.toLowerCase(), new OtpData(otp, expiryTime, email));
        
        log.info("Generated OTP for email: {} (expires at: {})", email, expiryTime);
        
        // In a real application, you would send this OTP via email/SMS
        // For now, we'll just log it for testing purposes
        log.info("OTP for {}: {}", email, otp);
        
        return otp;
    }
    
    /**
     * Validates the provided OTP for the given email
     * 
     * @param email The email address
     * @param otp The OTP to validate
     * @return true if OTP is valid and not expired, false otherwise
     */
    public boolean validateOtp(String email, String otp) {
        OtpData otpData = otpStorage.get(email.toLowerCase());
        
        if (otpData == null) {
            log.warn("No OTP found for email: {}", email);
            return false;
        }
        
        if (otpData.isExpired()) {
            log.warn("OTP expired for email: {}", email);
            otpStorage.remove(email.toLowerCase()); // Clean up expired OTP
            return false;
        }
        
        boolean isValid = otpData.getOtp().equals(otp);
        
        if (isValid) {
            log.info("OTP validated successfully for email: {}", email);
            // Don't remove OTP yet, keep it for password change step
        } else {
            log.warn("Invalid OTP provided for email: {}", email);
        }
        
        return isValid;
    }
    
    /**
     * Removes the OTP for the given email (called after successful password change)
     * 
     * @param email The email address
     */
    public void removeOtp(String email) {
        otpStorage.remove(email.toLowerCase());
        log.info("OTP removed for email: {}", email);
    }
    
    /**
     * Checks if an OTP exists and is valid for the given email
     * 
     * @param email The email address
     * @return true if valid OTP exists, false otherwise
     */
    public boolean hasValidOtp(String email) {
        OtpData otpData = otpStorage.get(email.toLowerCase());
        return otpData != null && !otpData.isExpired();
    }
    
    /**
     * Generates a random 6-digit OTP
     * 
     * @return The generated OTP string
     */
    private String generateRandomOtp() {
        SecureRandom random = new SecureRandom();
        int otp = 100000 + random.nextInt(900000); // Generate 6-digit number
        return String.valueOf(otp);
    }
}
