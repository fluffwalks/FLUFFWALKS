package com.fluffwalks.backend.features.users.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerificationStatusResponse {
    
    @JsonProperty("verificationStatus")
    private String verificationStatus;
    
    @JsonProperty("aadharNumber")
    private String aadharNumber;
    
    @JsonProperty("submittedAt")
    private LocalDateTime submittedAt;
    
    @JsonProperty("approvedAt")
    private LocalDateTime approvedAt;
    
    @JsonProperty("canSubmit")
    private Boolean canSubmit;
}
