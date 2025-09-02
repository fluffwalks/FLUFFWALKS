package com.fluffwalks.backend.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.annotation.Configuration;
import jakarta.annotation.PostConstruct;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;

/**
 * Configuration class for environment variables
 * Provides centralized access to configuration values
 */
@Slf4j
@Configuration
@Getter
public class EnvironmentConfig {
    
    private Dotenv dotenv;
    
    @PostConstruct
    public void init() {
        try {
            // Load .env file from project root
            dotenv = Dotenv.configure()
                    .directory(".")  // Look in current directory
                    .filename(".env") // Look for .env file
                    .ignoreIfMissing() // Don't fail if .env doesn't exist
                    .load();
            
            log.info("✅ .env file loaded successfully");
            if (dotenv != null) {
                log.info("📁 .env file loaded with {} variables", dotenv.entries().size());
            }
            
        } catch (Exception e) {
            log.warn("⚠️ Could not load .env file: {}", e.getMessage());
            log.info("ℹ️ Using system environment variables instead");
        }
    }
    
    /**
     * Get value from .env file or fallback to system environment
     * @param key - Environment variable key
     * @param fallback - Fallback value if not found
     * @return Environment variable value or fallback
     */
    private String getEnvValue(String key, String fallback) {
        if (dotenv != null) {
            String value = dotenv.get(key);
            if (value != null && !value.trim().isEmpty()) {
                log.debug("📖 Found {} in .env file: {}", key, value.substring(0, Math.min(value.length(), 10)) + "...");
                return value;
            }
        }
        
        // Fallback to system environment variable
        String sysValue = System.getenv(key);
        if (sysValue != null && !sysValue.trim().isEmpty()) {
            log.debug("💻 Found {} in system environment: {}", key, sysValue.substring(0, Math.min(sysValue.length(), 10)) + "...");
            return sysValue;
        }
        
        log.debug("⚠️ {} not found in .env or system environment, using fallback: {}", key, fallback);
        return fallback;
    }
    
    /**
     * Check if Cloudinary is properly configured
     * @return true if all required fields are present
     */
    public boolean isCloudinaryConfigured() {
        String cloudName = getEnvValue("CLOUDINARY_CLOUD_NAME", null);
        String apiKey = getEnvValue("CLOUDINARY_API_KEY", null);
        String apiSecret = getEnvValue("CLOUDINARY_API_SECRET", null);
        String uploadPreset = getEnvValue("CLOUDINARY_UPLOAD_PRESET", null);
        
        return cloudName != null && !cloudName.trim().isEmpty() &&
               apiKey != null && !apiKey.trim().isEmpty() &&
               apiSecret != null && !apiSecret.trim().isEmpty() &&
               uploadPreset != null && !uploadPreset.trim().isEmpty();
    }
    
    /**
     * Get allowed formats as array
     * @return array of allowed file formats
     */
    public String[] getAllowedFormatsArray() {
        String formats = getEnvValue("CLOUDINARY_ALLOWED_FORMATS", "jpg,jpeg,png,webp");
        if (formats == null || formats.trim().isEmpty()) {
            return new String[]{"jpg", "jpeg", "png", "webp"};
        }
        return formats.split(",");
    }
    
    /**
     * Get actual environment values (from .env or system)
     * @return Object with actual environment values
     */
    public CloudinaryEnvValues getActualEnvValues() {
        return CloudinaryEnvValues.builder()
                .cloudName(getEnvValue("CLOUDINARY_CLOUD_NAME", "not-set"))
                .apiKey(getEnvValue("CLOUDINARY_API_KEY", "not-set"))
                .apiSecret(getEnvValue("CLOUDINARY_API_SECRET", "not-set"))
                .uploadPreset(getEnvValue("CLOUDINARY_UPLOAD_PRESET", "not-set"))
                .folder(getEnvValue("CLOUDINARY_FOLDER", "fluffwalks/pets"))
                .maxFileSize(getEnvValue("CLOUDINARY_MAX_FILE_SIZE", "10485760"))
                .allowedFormats(getEnvValue("CLOUDINARY_ALLOWED_FORMATS", "jpg,jpeg,png,webp"))
                .build();
    }
    
    /**
     * Get configuration status for debugging
     * @return configuration status object
     */
    public CloudinaryConfigStatus getConfigStatus() {
        String cloudName = getEnvValue("CLOUDINARY_CLOUD_NAME", null);
        String apiKey = getEnvValue("CLOUDINARY_API_KEY", null);
        String apiSecret = getEnvValue("CLOUDINARY_API_SECRET", null);
        String uploadPreset = getEnvValue("CLOUDINARY_UPLOAD_PRESET", null);
        
        return CloudinaryConfigStatus.builder()
                .cloudNameConfigured(cloudName != null && !cloudName.trim().isEmpty())
                .apiKeyConfigured(apiKey != null && !apiKey.trim().isEmpty())
                .apiSecretConfigured(apiSecret != null && !apiSecret.trim().isEmpty())
                .uploadPresetConfigured(uploadPreset != null && !uploadPreset.trim().isEmpty())
                .build();
    }
    
    /**
     * Inner class for configuration status
     */
    @lombok.Builder
    public static class CloudinaryConfigStatus {
        private final boolean cloudNameConfigured;
        private final boolean apiKeyConfigured;
        private final boolean apiSecretConfigured;
        private final boolean uploadPresetConfigured;
        
        public boolean isCloudNameConfigured() {
            return cloudNameConfigured;
        }
        
        public boolean isApiKeyConfigured() {
            return apiKeyConfigured;
        }
        
        public boolean isApiSecretConfigured() {
            return apiSecretConfigured;
        }
        
        public boolean isUploadPresetConfigured() {
            return uploadPresetConfigured;
        }
        
        public boolean isFullyConfigured() {
            return cloudNameConfigured && apiKeyConfigured && 
                   apiSecretConfigured && uploadPresetConfigured;
        }
    }
    
    /**
     * Inner class for actual environment values
     */
    @lombok.Builder
    public static class CloudinaryEnvValues {
        private final String cloudName;
        private final String apiKey;
        private final String apiSecret;
        private final String uploadPreset;
        private final String folder;
        private final String maxFileSize;
        private final String allowedFormats;
        
        // Getters
        public String getCloudName() { return cloudName; }
        public String getApiKey() { return apiKey; }
        public String getApiSecret() { return apiSecret; }
        public String getUploadPreset() { return uploadPreset; }
        public String getFolder() { return folder; }
        public String getMaxFileSize() { return maxFileSize; }
        public String getAllowedFormats() { return allowedFormats; }
    }
}
