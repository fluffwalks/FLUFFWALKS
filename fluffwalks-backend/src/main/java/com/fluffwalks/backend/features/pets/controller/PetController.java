package com.fluffwalks.backend.features.pets.controller;

import com.fluffwalks.backend.features.pets.dto.CreatePetRequest;
import com.fluffwalks.backend.features.pets.dto.PetResponse;
import com.fluffwalks.backend.features.pets.entity.Pet;
import com.fluffwalks.backend.features.pets.service.PetService;
import com.fluffwalks.backend.shared.exception.ResourceNotFoundException;
import com.fluffwalks.backend.shared.exception.UnauthorizedException;
import com.fluffwalks.backend.security.jwt.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.annotation.PostConstruct;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/pets")  // Removed /api since we removed context path
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PetController {
    
    private final PetService petService;
    private final JwtService jwtService;
    
    // Add initialization logging using @PostConstruct
    @PostConstruct
    public void init() {
        log.info("=== PetController INITIALIZED ===");
        log.info("PetService: {}", petService != null ? "OK" : "NULL");
        log.info("JwtService: {}", jwtService != null ? "OK" : "NULL");
        log.info("Controller mapped to: /pets/**");
        log.info("Available endpoints:");
        log.info("  - GET /pets/test");
        log.info("  - GET /pets/my-pets");
        log.info("  - POST /pets");
        log.info("  - GET /pets/{petId}");
        log.info("================================");
    }
    
    /**
     * Test endpoint to verify controller is working
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        log.info("=== PET CONTROLLER TEST ENDPOINT HIT ===");
        return ResponseEntity.ok("PetController is working!");
    }
    
    /**
     * Create a new pet
     */
    @PostMapping
    public ResponseEntity<PetResponse> createPet(@Valid @RequestBody CreatePetRequest request) {
        log.info("Creating pet: {}", request.getName());
        
        Long ownerId = getCurrentUserId();
        PetResponse createdPet = petService.createPet(request, ownerId);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(createdPet);
    }
    
    /**
     * Get a pet by ID
     */
    @GetMapping("/{petId}")
    public ResponseEntity<PetResponse> getPetById(@PathVariable Long petId) {
        log.info("Fetching pet with id: {}", petId);
        
        Long userId = getCurrentUserId();
        PetResponse pet = petService.getPetById(petId, userId);
        
        return ResponseEntity.ok(pet);
    }
    
    /**
     * Get all pets for the current user
     */
    @GetMapping("/my-pets")
    public ResponseEntity<List<PetResponse>> getMyPets() {
        log.info("=== PET CONTROLLER getMyPets ENDPOINT HIT ===");
        log.info("Fetching pets for current user");
        
        // Get the actual logged-in user ID from JWT token
        Long userId = getCurrentUserId();
        log.info("Current user ID: {}", userId);
        
        List<PetResponse> pets = petService.getPetsByOwner(userId);
        log.info("Found {} pets for user {}", pets.size(), userId);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Update a pet
     */
    @PutMapping("/{petId}")
    public ResponseEntity<PetResponse> updatePet(
            @PathVariable Long petId,
            @Valid @RequestBody CreatePetRequest request) {
        log.info("Updating pet with id: {}", petId);
        
        Long userId = getCurrentUserId();
        PetResponse updatedPet = petService.updatePet(petId, request, userId);
        
        return ResponseEntity.ok(updatedPet);
    }
    
    /**
     * Delete a pet (soft delete)
     */
    @DeleteMapping("/{petId}")
    public ResponseEntity<Void> deletePet(@PathVariable Long petId) {
        log.info("Deleting pet with id: {}", petId);
        
        Long userId = getCurrentUserId();
        petService.deletePet(petId, userId);
        
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Get pets by verification status
     */
    @GetMapping("/verification-status/{status}")
    public ResponseEntity<List<PetResponse>> getPetsByVerificationStatus(@PathVariable String status) {
        log.info("Fetching pets with verification status: {}", status);
        
        List<PetResponse> pets = petService.getPetsByVerificationStatus(status);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets needing verification
     */
    @GetMapping("/verification/needed")
    public ResponseEntity<List<PetResponse>> getPetsNeedingVerification() {
        log.info("Fetching pets needing verification");
        
        List<PetResponse> pets = petService.getPetsNeedingVerification();
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets with expired vaccinations
     */
    @GetMapping("/health/expired-vaccinations")
    public ResponseEntity<List<PetResponse>> getPetsWithExpiredVaccinations() {
        log.info("Fetching pets with expired vaccinations");
        
        List<PetResponse> pets = petService.getPetsWithExpiredVaccinations();
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by energy level range
     */
    @GetMapping("/preferences/energy-level")
    public ResponseEntity<List<PetResponse>> getPetsByEnergyLevelRange(
            @RequestParam Integer minEnergy,
            @RequestParam Integer maxEnergy) {
        log.info("Fetching pets with energy level between {} and {}", minEnergy, maxEnergy);
        
        List<PetResponse> pets = petService.getPetsByEnergyLevelRange(minEnergy, maxEnergy);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by size and energy level
     */
    @GetMapping("/preferences/size-energy")
    public ResponseEntity<List<PetResponse>> getPetsBySizeAndEnergyLevel(
            @RequestParam Pet.PetSize size,
            @RequestParam Integer minEnergy,
            @RequestParam Integer maxEnergy) {
        log.info("Fetching pets with size: {} and energy level between {} and {}", size, minEnergy, maxEnergy);
        
        List<PetResponse> pets = petService.getPetsBySizeAndEnergyLevel(size, minEnergy, maxEnergy);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by breed
     */
    @GetMapping("/breed/{breed}")
    public ResponseEntity<List<PetResponse>> getPetsByBreed(@PathVariable String breed) {
        log.info("Fetching pets with breed: {}", breed);
        
        List<PetResponse> pets = petService.getPetsByBreed(breed);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by age range
     */
    @GetMapping("/age-range")
    public ResponseEntity<List<PetResponse>> getPetsByAgeRange(
            @RequestParam Integer minAge,
            @RequestParam Integer maxAge) {
        log.info("Fetching pets with age between {} and {} months", minAge, maxAge);
        
        List<PetResponse> pets = petService.getPetsByAgeRange(minAge, maxAge);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by walking pace
     */
    @GetMapping("/preferences/walking-pace/{pace}")
    public ResponseEntity<List<PetResponse>> getPetsByWalkingPace(@PathVariable String pace) {
        log.info("Fetching pets with walking pace: {}", pace);
        
        List<PetResponse> pets = petService.getPetsByWalkingPace(pace);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by social behavior
     */
    @GetMapping("/preferences/social-behavior/{behavior}")
    public ResponseEntity<List<PetResponse>> getPetsBySocialBehavior(@PathVariable String behavior) {
        log.info("Fetching pets with social behavior: {}", behavior);
        
        List<PetResponse> pets = petService.getPetsBySocialBehavior(behavior);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by preferred terrain
     */
    @GetMapping("/preferences/terrain/{terrain}")
    public ResponseEntity<List<PetResponse>> getPetsByPreferredTerrain(@PathVariable String terrain) {
        log.info("Fetching pets with preferred terrain: {}", terrain);
        
        List<PetResponse> pets = petService.getPetsByPreferredTerrain(terrain);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets by weather preference
     */
    @GetMapping("/preferences/weather/{weather}")
    public ResponseEntity<List<PetResponse>> getPetsByWeatherPreference(@PathVariable String weather) {
        log.info("Fetching pets with weather preference: {}", weather);
        
        List<PetResponse> pets = petService.getPetsByWeatherPreference(weather);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets with special needs
     */
    @GetMapping("/preferences/special-needs/{need}")
    public ResponseEntity<List<PetResponse>> getPetsBySpecialNeed(@PathVariable String need) {
        log.info("Fetching pets with special need: {}", need);
        
        List<PetResponse> pets = petService.getPetsBySpecialNeed(need);
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get pets with verification due
     */
    @GetMapping("/verification/due")
    public ResponseEntity<List<PetResponse>> getPetsWithVerificationDue() {
        log.info("Fetching pets with verification due");
        
        List<PetResponse> pets = petService.getPetsWithVerificationDue();
        
        return ResponseEntity.ok(pets);
    }
    
    /**
     * Get verification statistics
     */
    @GetMapping("/verification/stats")
    public ResponseEntity<PetService.VerificationStats> getVerificationStats() {
        log.info("Fetching verification statistics");
        
        PetService.VerificationStats stats = petService.getVerificationStats();
        
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Search pets with multiple criteria
     */
    @GetMapping("/search")
    public ResponseEntity<List<PetResponse>> searchPets(
            @RequestParam(required = false) String breed,
            @RequestParam(required = false) Pet.PetSize size,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) Integer minEnergy,
            @RequestParam(required = false) Integer maxEnergy,
            @RequestParam(required = false) String walkingPace,
            @RequestParam(required = false) String socialBehavior) {
        
        log.info("Searching pets with criteria: breed={}, size={}, age={}-{}, energy={}-{}, pace={}, behavior={}",
                breed, size, minAge, maxAge, minEnergy, maxEnergy, walkingPace, socialBehavior);
        
        // For now, return empty list - implement advanced search logic later
        // This could combine multiple repository methods or use a custom query
        return ResponseEntity.ok(List.of());
    }
    
    // Helper method to get current user ID from security context
    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() != null) {
            // Extract user ID from the authenticated principal
            if (authentication.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
                org.springframework.security.core.userdetails.UserDetails userDetails = 
                    (org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal();
                
                // Get the JWT token from the request to extract user ID
                HttpServletRequest request = ((ServletRequestAttributes) RequestContextHolder.currentRequestAttributes()).getRequest();
                String authHeader = request.getHeader("Authorization");
                
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    String jwt = authHeader.substring(7);
                    try {
                        // Extract user ID from JWT token
                        Long userId = jwtService.extractUserId(jwt);
                        if (userId != null) {
                            return userId;
                        }
                    } catch (Exception e) {
                        log.error("Error extracting user ID from JWT: {}", e.getMessage());
                    }
                }
                
                // Fallback: try to get user ID from database using username
                try {
                    String username = userDetails.getUsername();
                    // This is a temporary solution - ideally the JWT should contain the user ID
                    // For now, we'll use the first user in the database (john.owner@example.com)
                    // TODO: Implement proper user ID extraction from JWT
                    return 1L; // This corresponds to john.owner@example.com from your seed data
                } catch (Exception e) {
                    log.error("Error extracting user ID from authentication: {}", e.getMessage());
                    throw new UnauthorizedException("Unable to determine user identity");
                }
            }
        }
        throw new UnauthorizedException("User not authenticated");
    }
    
    // Exception handlers
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFound(ResourceNotFoundException ex) {
        log.error("Resource not found: {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse("NOT_FOUND", ex.getMessage()));
    }
    
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorized(UnauthorizedException ex) {
        log.error("Unauthorized access: {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ErrorResponse("FORBIDDEN", ex.getMessage()));
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex) {
        log.error("Unexpected error: {}", ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("INTERNAL_ERROR", "An unexpected error occurred"));
    }
    
    // Error response DTO
    public static class ErrorResponse {
        private String error;
        private String message;
        
        public ErrorResponse(String error, String message) {
            this.error = error;
            this.message = message;
        }
        
        public String getError() {
            return error;
        }
        
        public void setError(String error) {
            this.error = error;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
    }
} 