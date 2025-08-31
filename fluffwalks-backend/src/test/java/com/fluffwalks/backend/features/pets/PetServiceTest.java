package com.fluffwalks.backend.features.pets;

import com.fluffwalks.backend.features.pets.dto.CreatePetRequest;
import com.fluffwalks.backend.features.pets.dto.PetResponse;
import com.fluffwalks.backend.features.pets.entity.Pet;
import com.fluffwalks.backend.features.pets.service.PetService;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PetServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private com.fluffwalks.backend.features.pets.repository.PetRepository petRepository;

    @InjectMocks
    private PetService petService;

    private User testUser;
    private CreatePetRequest createPetRequest;
    private Pet testPet;

    @BeforeEach
    void setUp() {
        // Setup test user
        testUser = User.builder()
            .id(1L)
            .username("testuser")
            .email("test@example.com")
            .firstName("Test")
            .lastName("User")
            .password("password")
            .role(User.UserRole.PET_OWNER)
            .isActive(true)
            .build();

        // Setup create pet request
        createPetRequest = CreatePetRequest.builder()
            .name("Buddy")
            .breed("Golden Retriever")
            .size(Pet.PetSize.LARGE)
            .gender(Pet.PetGender.MALE)
            .ageInMonths(24)
            .description("Friendly and energetic golden retriever")
            .specialInstructions("Loves treats and belly rubs!")
            .build();

        // Setup test pet
        testPet = Pet.builder()
            .id(1L)
            .name("Buddy")
            .breed("Golden Retriever")
            .size(Pet.PetSize.LARGE)
            .gender(Pet.PetGender.MALE)
            .ageInMonths(24)
            .description("Friendly and energetic golden retriever")
            .specialInstructions("Loves treats and belly rubs!")
            .owner(testUser)
            .isActive(true)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
    }

    @Test
    void testCreatePet_Success() {
        // Given
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(petRepository.save(any(Pet.class))).thenReturn(testPet);

        // When
        PetResponse result = petService.createPet(createPetRequest, 1L);

        // Then
        assertNotNull(result);
        assertEquals("Buddy", result.getName());
        assertEquals("Golden Retriever", result.getBreed());
        assertEquals(Pet.PetSize.LARGE, result.getSize());
        assertEquals(Pet.PetGender.MALE, result.getGender());
        assertEquals(24, result.getAgeInMonths());

        verify(userRepository).findById(1L);
        verify(petRepository).save(any(Pet.class));
    }

    @Test
    void testGetPetsByOwner_Success() {
        // Given
        List<Pet> pets = Arrays.asList(testPet);
        when(petRepository.findByOwnerIdAndIsActiveTrueOrderByCreatedAtDesc(1L)).thenReturn(pets);

        // When
        List<PetResponse> result = petService.getPetsByOwner(1L);

        // Then
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Buddy", result.get(0).getName());

        verify(petRepository).findByOwnerIdAndIsActiveTrueOrderByCreatedAtDesc(1L);
    }

    @Test
    void testGetPetById_Success() {
        // Given
        when(petRepository.findById(1L)).thenReturn(Optional.of(testPet));

        // When
        PetResponse result = petService.getPetById(1L, 1L);

        // Then
        assertNotNull(result);
        assertEquals("Buddy", result.getName());
        assertEquals(1L, result.getId());

        verify(petRepository).findById(1L);
    }

    @Test
    void testGetVerificationStats_Success() {
        // Given
        when(petRepository.countByVerificationStatus("PENDING")).thenReturn(5L);
        when(petRepository.countByVerificationStatus("IN_PROGRESS")).thenReturn(2L);
        when(petRepository.countByVerificationStatus("VERIFIED")).thenReturn(10L);
        when(petRepository.countByVerificationStatus("REJECTED")).thenReturn(1L);

        // When
        PetService.VerificationStats result = petService.getVerificationStats();

        // Then
        assertNotNull(result);
        assertEquals(5L, result.getPending());
        assertEquals(2L, result.getInProgress());
        assertEquals(10L, result.getVerified());
        assertEquals(1L, result.getRejected());
        assertEquals(18L, result.getTotal());

        verify(petRepository).countByVerificationStatus("PENDING");
        verify(petRepository).countByVerificationStatus("IN_PROGRESS");
        verify(petRepository).countByVerificationStatus("VERIFIED");
        verify(petRepository).countByVerificationStatus("REJECTED");
    }
}

