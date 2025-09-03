package com.fluffwalks.backend.features.users.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerificationSubmissionRequest {
    
    @NotBlank(message = "Aadhar number is required")
    @Pattern(regexp = "^[0-9]{12}$", message = "Aadhar number must be exactly 12 digits")
    @JsonProperty("aadharNumber")
    private String aadharNumber;
    
    // File upload will be handled separately in the future
    // For now, we'll just store the file path or reference
    @JsonProperty("documentPath")
    private String documentPath;
}
