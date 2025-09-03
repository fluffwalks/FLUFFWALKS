import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Animated,
  Alert
} from 'react-native';
import { 
  ArrowLeft, 
  Check,
  ChevronRight,
  ChevronLeft
} from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import apiService, { CreatePetRequest } from '../services/api';
import PhotoManager from '../components/photo/PhotoManager';
import { PetPhoto } from '../types/photo';

// Navigation types
type RootStackParamList = {
  PetForm: { pet?: any };
};

type PetFormScreenNavigationProp = any; // Simplified for now
type PetFormScreenRouteProp = RouteProp<RootStackParamList, 'PetForm'>;

// Color Palette
const colors = {
  primary: '#F59E0B',
  primaryLight: '#FBBF24',
  primaryLighter: '#FDE68A',
  secondary: '#F97316',
  secondaryLight: '#FB923C',
  secondaryLighter: '#FED7AA',
  background: '#FEFCE8',
  cardBg: '#FFFFFF',
  textPrimary: '#1F2937',
  textSecondary: '#4B5563',
  textTertiary: '#6B7280',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B'
};

// Pet Form Screen
const PetFormScreen = () => {
  const navigation = useNavigation<PetFormScreenNavigationProp>();
  const route = useRoute<PetFormScreenRouteProp>();
  const { pet } = route.params || {};
  const [formData, setFormData] = useState(
    pet || {
      id: Date.now().toString(),
      name: '',
      breed: '',
      age: 12,
      size: 'MEDIUM',
      gender: 'MALE',
      photos: [],
      description: '',
      physicalIdentification: {
        microchipNumber: '',
        microchipCompany: '',
        tattooLocation: '',
        tattooDescription: '',
        distinctiveMarkings: [],
        collarColor: '',
        collarSize: '',
        idTagNumber: ''
      },
      healthInfo: {
        vaccinations: [],
        healthCertificates: [],
        medicalConditions: [],
        medications: [],
        allergies: [],
        lastVetVisit: new Date(),
        vetClinic: '',
        vetPhone: '',
        emergencyVet: '',
        emergencyVetPhone: ''
      },
      preferences: {
        pace: 'MODERATE',
        energyLevel: 3,
        socialBehavior: 'FRIENDLY',
        specialNeeds: [],
        preferredTerrain: 'ANY',
        weatherPreferences: 'ANY'
      },
      emergencyContacts: [],
      specialInstructions: '',
      verification: {
        verificationStatus: 'PENDING',
        verificationDate: undefined,
        verifiedBy: undefined,
        verificationNotes: '',
        requiredDocuments: ['Vaccination Records', 'Health Certificate', 'Clear Photos'],
        completedDocuments: [],
        nextVerificationDate: undefined
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }
  );

  const [currentStep, setCurrentStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const steps = ['Basic Info', 'Preferences', 'Health', 'Verification', 'Final'];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true
        })
      ]).start();
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true
        })
      ]).start();
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter your pet\'s name');
      return;
    }
    if (!formData.breed.trim()) {
      Alert.alert('Error', 'Please enter your pet\'s breed');
      return;
    }
    
    try {
      const petData: CreatePetRequest = {
        name: formData.name.trim(),
        breed: formData.breed.trim(),
        size: formData.size,
        gender: formData.gender,
        ageInMonths: formData.age,
        description: formData.description || '',
        specialInstructions: formData.specialInstructions || '',
        photos: formData.photos || [],
        healthInfo: formData.healthInfo || {},
        preferences: formData.preferences || {},
        emergencyContacts: formData.emergencyContacts || [],
        physicalIdentification: formData.physicalIdentification || {}
      };

      if (pet?.id) {
        // Update existing pet
        await apiService.updatePet(pet.id, petData);
        Alert.alert('Success', 'Pet updated successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]);
      } else {
        // Create new pet
        await apiService.createPet(petData);
        Alert.alert('Success', 'Pet created successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]);
      }
    } catch (error) {
      console.error('Error saving pet:', error);
      Alert.alert('Error', 'Failed to save pet. Please try again.');
    }
  };

  const renderBasicInfo = () => (
    <View>
      {/* Photo Manager */}
      <PhotoManager
        photos={formData.photos}
        onPhotosChange={(photos: PetPhoto[]) => setFormData({ ...formData, photos })}
        maxPhotos={10}
        allowEditing={true}
      />

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Pet Name *
        </Text>
        <TextInput
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          placeholder="Enter your pet's name"
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary
          }}
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Breed *
        </Text>
        <TextInput
          value={formData.breed}
          onChangeText={(text) => setFormData({ ...formData, breed: text })}
          placeholder="e.g., Golden Retriever"
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary
          }}
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Description (optional)
        </Text>
        <TextInput
          value={formData.description}
          onChangeText={(text) => setFormData({ ...formData, description: text })}
          placeholder="Describe your pet's appearance, personality, etc."
          multiline
          numberOfLines={3}
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary,
            textAlignVertical: 'top'
          }}
        />
      </View>

      <View style={{ flexDirection: 'row', marginBottom: 20 }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
            Age (months)
          </Text>
          <TextInput
            value={formData.age.toString()}
            onChangeText={(text) => setFormData({ ...formData, age: parseInt(text) || 0 })}
            placeholder="24"
            keyboardType="numeric"
            style={{
              backgroundColor: colors.cardBg,
              borderWidth: 1,
              borderColor: colors.primaryLighter,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              fontSize: 16,
              color: colors.textPrimary
            }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
            Size
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {['SMALL', 'MEDIUM', 'LARGE'].map(size => (
              <TouchableOpacity
                key={size}
                onPress={() => setFormData({ ...formData, size })}
                style={{
                  backgroundColor: formData.size === size ? colors.primary : colors.primaryLighter,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                  marginRight: 8,
                  marginBottom: 8
                }}
              >
                <Text style={{
                  fontSize: 12,
                  color: formData.size === size ? 'white' : colors.textPrimary,
                  fontWeight: '500'
                }}>
                  {size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Gender
        </Text>
        <View style={{ flexDirection: 'row' }}>
          {['MALE', 'FEMALE', 'UNKNOWN'].map(gender => (
            <TouchableOpacity
              key={gender}
              onPress={() => setFormData({ ...formData, gender })}
              style={{
                backgroundColor: formData.gender === gender ? colors.primary : colors.primaryLighter,
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderRadius: 12,
                marginRight: 12,
                flex: 1
              }}
            >
              <Text style={{
                fontSize: 16,
                color: formData.gender === gender ? 'white' : colors.textPrimary,
                fontWeight: '500',
                textAlign: 'center'
              }}>
                {gender}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderPreferences = () => (
    <View>
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Walking Pace
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['SLOW', 'MODERATE', 'FAST'].map(pace => (
            <TouchableOpacity
              key={pace}
              onPress={() => setFormData({
                ...formData,
                preferences: { ...formData.preferences, pace }
              })}
              style={{
                backgroundColor: formData.preferences.pace === pace ? colors.primary : colors.primaryLighter,
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 10,
                marginRight: 8,
                marginBottom: 8
              }}
            >
              <Text style={{
                fontSize: 14,
                color: formData.preferences.pace === pace ? 'white' : colors.textPrimary,
                fontWeight: '500'
              }}>
                {pace}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Energy Level (1-5)
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {[1, 2, 3, 4, 5].map(level => (
            <TouchableOpacity
              key={level}
              onPress={() => setFormData({
                ...formData,
                preferences: { ...formData.preferences, energyLevel: level }
              })}
              style={{
                backgroundColor: formData.preferences.energyLevel === level ? colors.primary : colors.primaryLighter,
                width: 40,
                height: 40,
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <Text style={{
                fontSize: 16,
                color: formData.preferences.energyLevel === level ? 'white' : colors.textPrimary,
                fontWeight: '600'
              }}>
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Social Behavior
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['FRIENDLY', 'CAUTIOUS', 'AGGRESSIVE'].map(behavior => (
            <TouchableOpacity
              key={behavior}
              onPress={() => setFormData({
                ...formData,
                preferences: { ...formData.preferences, socialBehavior: behavior }
              })}
              style={{
                backgroundColor: formData.preferences.socialBehavior === behavior ? colors.primary : colors.primaryLighter,
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 10,
                marginRight: 8,
                marginBottom: 8
              }}
            >
              <Text style={{
                fontSize: 14,
                color: formData.preferences.socialBehavior === behavior ? 'white' : colors.textPrimary,
                fontWeight: '500'
              }}>
                {behavior}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderHealth = () => (
    <View>
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Allergies (optional)
        </Text>
        <TextInput
          placeholder="e.g., Chicken, Peanuts"
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary
          }}
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Medical Conditions (optional)
        </Text>
        <TextInput
          placeholder="e.g., Arthritis, Diabetes"
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary
          }}
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Medications (optional)
        </Text>
        <TextInput
          placeholder="e.g., Daily medication, Special diet"
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary
          }}
        />
      </View>
    </View>
  );

  const renderVerification = () => (
    <View>
      <Text style={{ fontSize: 20, fontWeight: '600', color: colors.textPrimary, marginBottom: 24, textAlign: 'center' }}>
        Pet Verification
      </Text>
      
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Microchip Number
        </Text>
        <TextInput
          value={formData.physicalIdentification?.microchipNumber || ''}
          onChangeText={(text) => setFormData({
            ...formData,
            physicalIdentification: {
              ...formData.physicalIdentification,
              microchipNumber: text
            }
          })}
          placeholder="Enter microchip number of GPS (if applicable)"
          style={{ backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.primaryLighter, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: colors.textPrimary }}
        />
      </View>
      
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Distinctive Markings
        </Text>
        <TextInput
          value={formData.physicalIdentification?.distinctiveMarkings?.join(', ') || ''}
          onChangeText={(text) => setFormData({
            ...formData,
            physicalIdentification: {
              ...formData.physicalIdentification,
              distinctiveMarkings: text.split(',').map(m => m.trim()).filter(m => m)
            }
          })}
          placeholder="e.g., White patch on chest, scar on left ear"
          style={{ backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.primaryLighter, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: colors.textPrimary }}
          multiline
          numberOfLines={2}
        />
      </View>
      
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Collar Description
        </Text>
        <TextInput
          value={`${formData.physicalIdentification?.collarColor || ''} ${formData.physicalIdentification?.collarSize || ''}`.trim()}
          onChangeText={(text) => {
            const parts = text.split(' ');
            setFormData({
              ...formData,
              physicalIdentification: {
                ...formData.physicalIdentification,
                collarColor: parts[0] || '',
                collarSize: parts.slice(1).join(' ') || ''
              }
            });
          }}
          placeholder="e.g., Red Medium, Blue Large"
          style={{ backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.primaryLighter, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: colors.textPrimary }}
        />
      </View>
      
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          ID Tag Number
        </Text>
        <TextInput
          value={formData.physicalIdentification?.idTagNumber || ''}
          onChangeText={(text) => setFormData({
            ...formData,
            physicalIdentification: {
              ...formData.physicalIdentification,
              idTagNumber: text
            }
          })}
          placeholder="Enter ID tag number (if applicable)"
          style={{ backgroundColor: colors.cardBg, borderWidth: 1, borderColor: colors.primaryLighter, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: colors.textPrimary }}
        />
      </View>
      
      <View style={{ backgroundColor: colors.primaryLighter, padding: 16, borderRadius: 12, marginTop: 20 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
          Verification Note:
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 20 }}>
          After saving your pet, you can access the detailed verification screen to upload vaccination records, health certificates, and complete the verification process.
        </Text>
      </View>
    </View>
  );

  const renderFinal = () => (
    <View>
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 }}>
          Special Instructions (optional)
        </Text>
        <TextInput
          value={formData.specialInstructions}
          onChangeText={(text) => setFormData({ ...formData, specialInstructions: text })}
          placeholder="Any special instructions for walkers..."
          multiline
          numberOfLines={4}
          style={{
            backgroundColor: colors.cardBg,
            borderWidth: 1,
            borderColor: colors.primaryLighter,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.textPrimary,
            textAlignVertical: 'top'
          }}
        />
      </View>

      <View style={{
        backgroundColor: colors.primaryLighter,
        borderRadius: 12,
        padding: 16,
        marginBottom: 20
      }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
          Summary
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 4 }}>
          Name: {formData.name}
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 4 }}>
          Breed: {formData.breed}
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 4 }}>
          Age: {formData.age} months
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 4 }}>
          Size: {formData.size}
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary }}>
          Energy Level: {formData.preferences.energyLevel}/5
        </Text>
      </View>
    </View>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderBasicInfo();
      case 1:
        return renderPreferences();
      case 2:
        return renderHealth();
      case 3:
        return renderVerification();
      case 4:
        return renderFinal();
      default:
        return renderBasicInfo();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
        backgroundColor: colors.cardBg,
        borderBottomWidth: 1,
        borderBottomColor: colors.primaryLighter
      }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: '600', color: colors.textPrimary }}>
          {pet ? 'Edit Pet' : 'Add Pet'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Progress Bar */}
      <View style={{
        backgroundColor: colors.cardBg,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.primaryLighter
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          {steps.map((step, index) => (
            <Text
              key={step}
              style={{
                fontSize: 12,
                color: index <= currentStep ? colors.primary : colors.textTertiary,
                fontWeight: index === currentStep ? '600' : '400'
              }}
            >
              {step}
            </Text>
          ))}
        </View>
        <View style={{
          height: 4,
          backgroundColor: colors.primaryLighter,
          borderRadius: 2
        }}>
          <View style={{
            width: `${((currentStep + 1) / steps.length) * 100}%`,
            height: '100%',
            backgroundColor: colors.primary,
            borderRadius: 2
          }} />
        </View>
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }}>
        <Animated.View style={{ opacity: fadeAnim }}>
          {renderStepContent()}
        </Animated.View>
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={{
        flexDirection: 'row',
        padding: 20,
        backgroundColor: colors.cardBg,
        borderTopWidth: 1,
        borderTopColor: colors.primaryLighter
      }}>
        {currentStep > 0 && (
          <TouchableOpacity
            onPress={handlePrev}
            style={{
              flex: 1,
              backgroundColor: colors.primaryLighter,
              paddingVertical: 16,
              borderRadius: 12,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 8
            }}
          >
            <ChevronLeft size={20} color={colors.textPrimary} style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
              Previous
            </Text>
          </TouchableOpacity>
        )}
        
        {currentStep < steps.length - 1 ? (
          <TouchableOpacity
            onPress={handleNext}
            style={{
              flex: 1,
              backgroundColor: colors.primary,
              paddingVertical: 16,
              borderRadius: 12,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginLeft: currentStep > 0 ? 8 : 0
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: 'white', marginRight: 8 }}>
              Next
            </Text>
            <ChevronRight size={20} color="white" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleSave}
            style={{
              flex: 1,
              backgroundColor: colors.success,
              paddingVertical: 16,
              borderRadius: 12,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginLeft: currentStep > 0 ? 8 : 0
            }}
          >
            <Check size={20} color="white" style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 16, fontWeight: '600', color: 'white' }}>
              Save Pet
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default PetFormScreen; 