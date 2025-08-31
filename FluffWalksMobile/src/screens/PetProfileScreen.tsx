import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Animated
} from 'react-native';
import { 
  ArrowLeft, 
  Edit3, 
  Calendar, 
  Share, 
  Star
} from 'lucide-react-native';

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

// Pet Profile Screen
const PetProfileScreen = ({ route, navigation }) => {
  const { pet } = route.params;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true
      })
    ]).start();
  }, []);

  const primaryPhoto = pet.photos.find(p => p.isPrimary) || pet.photos[0];
  const ageInYears = Math.floor(pet.age / 12);
  const ageInMonths = pet.age % 12;

  const handleBack = () => {
    navigation.goBack();
  };

  const handleEdit = () => {
    navigation.navigate('PetForm', { pet });
  };

  const handleScheduleWalk = () => {
    // Navigate to walk scheduling
    navigation.navigate('Schedule', { pet });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Hero Section */}
      <View style={{ position: 'relative' }}>
        {primaryPhoto && (
          <Image
            source={{ uri: primaryPhoto.uri }}
            style={{
              width: '100%',
              height: 300,
              backgroundColor: colors.primaryLighter
            }}
          />
        )}
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 100,
            backgroundColor: 'rgba(0,0,0,0.7)'
          }}
        />
        <TouchableOpacity
          onPress={handleBack}
          style={{
            position: 'absolute',
            top: 50,
            left: 20,
            backgroundColor: 'rgba(255,255,255,0.9)',
            width: 40,
            height: 40,
            borderRadius: 20,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleEdit}
          style={{
            position: 'absolute',
            top: 50,
            right: 20,
            backgroundColor: 'rgba(255,255,255,0.9)',
            width: 40,
            height: 40,
            borderRadius: 20,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Edit3 size={18} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20
        }}>
          <Text style={{
            fontSize: 32,
            fontWeight: '800',
            color: 'white',
            marginBottom: 4
          }}>
            {pet.name}
          </Text>
          <Text style={{
            fontSize: 18,
            color: 'rgba(255,255,255,0.9)'
          }}>
            {pet.breed} • {ageInYears > 0 ? `${ageInYears}y ` : ''}{ageInMonths}m
          </Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }}
        >
          {/* Basic Info Card */}
          <View style={{
            backgroundColor: colors.cardBg,
            borderRadius: 16,
            padding: 20,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.primaryLighter
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: '600',
              color: colors.textPrimary,
              marginBottom: 16
            }}>
              Basic Info
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <View style={{ width: '50%', marginBottom: 12 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 4 }}>
                  SIZE
                </Text>
                <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: '500' }}>
                  {pet.size}
                </Text>
              </View>
              <View style={{ width: '50%', marginBottom: 12 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 4 }}>
                  GENDER
                </Text>
                <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: '500' }}>
                  {pet.gender}
                </Text>
              </View>
              <View style={{ width: '50%', marginBottom: 12 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 4 }}>
                  ENERGY LEVEL
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star
                      key={i}
                      size={16}
                      color={i <= pet.preferences.energyLevel ? colors.primary : colors.textTertiary}
                      fill={i <= pet.preferences.energyLevel ? colors.primary : 'none'}
                      style={{ marginRight: 2 }}
                    />
                  ))}
                </View>
              </View>
              <View style={{ width: '50%', marginBottom: 12 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 4 }}>
                  SOCIAL BEHAVIOR
                </Text>
                <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: '500' }}>
                  {pet.preferences.socialBehavior}
                </Text>
              </View>
            </View>
          </View>

          {/* Walking Preferences */}
          <View style={{
            backgroundColor: colors.cardBg,
            borderRadius: 16,
            padding: 20,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.primaryLighter
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: '600',
              color: colors.textPrimary,
              marginBottom: 16
            }}>
              Walking Preferences
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 4 }}>
                  DURATION
                </Text>
                <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: '500' }}>
                  {pet.preferences.duration} min
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 4 }}>
                  PACE
                </Text>
                <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: '500' }}>
                  {pet.preferences.pace}
                </Text>
              </View>
            </View>
            {pet.preferences.specialNeeds.length > 0 && (
              <View>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 8 }}>
                  SPECIAL NEEDS
                </Text>
                {pet.preferences.specialNeeds.map((need, index) => (
                  <View key={index} style={{
                    backgroundColor: colors.primaryLighter,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 12,
                    marginBottom: 8,
                    alignSelf: 'flex-start'
                  }}>
                    <Text style={{ fontSize: 14, color: colors.textPrimary }}>
                      {need}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Special Instructions */}
          {pet.specialInstructions && (
            <View style={{
              backgroundColor: colors.cardBg,
              borderRadius: 16,
              padding: 20,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: colors.primaryLighter
            }}>
              <Text style={{
                fontSize: 20,
                fontWeight: '600',
                color: colors.textPrimary,
                marginBottom: 12
              }}>
                Special Instructions
              </Text>
              <Text style={{ fontSize: 16, color: colors.textSecondary, lineHeight: 24 }}>
                {pet.specialInstructions}
              </Text>
            </View>
          )}

          {/* Health Info */}
          <View style={{
            backgroundColor: colors.cardBg,
            borderRadius: 16,
            padding: 20,
            marginBottom: 20,
            borderWidth: 1,
            borderColor: colors.primaryLighter
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: '600',
              color: colors.textPrimary,
              marginBottom: 16
            }}>
              Health Information
            </Text>
            {pet.healthInfo.allergies.length > 0 && (
              <View style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: 12, color: colors.textTertiary, marginBottom: 8 }}>
                  ALLERGIES
                </Text>
                {pet.healthInfo.allergies.map((allergy, index) => (
                  <View key={index} style={{
                    backgroundColor: colors.secondaryLighter,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 12,
                    marginBottom: 8,
                    alignSelf: 'flex-start'
                  }}>
                    <Text style={{ fontSize: 14, color: colors.textPrimary }}>
                      {allergy}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            {pet.healthInfo.allergies.length === 0 && (
              <Text style={{ fontSize: 14, color: colors.textSecondary, fontStyle: 'italic' }}>
                No known allergies
              </Text>
            )}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Quick Actions */}
      <View style={{
        flexDirection: 'row',
        padding: 20,
        backgroundColor: colors.cardBg,
        borderTopWidth: 1,
        borderTopColor: colors.primaryLighter
      }}>
        <TouchableOpacity
          onPress={handleScheduleWalk}
          style={{
            flex: 1,
            backgroundColor: colors.primary,
            paddingVertical: 16,
            borderRadius: 12,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8
          }}
        >
          <Calendar size={20} color="white" style={{ marginRight: 8 }} />
          <Text style={{ fontSize: 16, fontWeight: '600', color: 'white' }}>
            Schedule Walk
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            backgroundColor: colors.secondaryLighter,
            paddingVertical: 16,
            paddingHorizontal: 20,
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: 8
          }}
        >
          <Share size={20} color={colors.secondary} />
        </TouchableOpacity>
      </View>
      
      {/* Verification Status */}
      <View style={{
        padding: 20,
        backgroundColor: colors.cardBg,
        borderTopWidth: 1,
        borderTopColor: colors.primaryLighter
      }}>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.textPrimary
          }}>
            Verification Status
          </Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('PetVerification', { pet })}
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20
            }}
          >
            <Text style={{ color: 'white', fontSize: 14, fontWeight: '600' }}>
              {pet.verification?.verificationStatus === 'VERIFIED' ? 'View Details' : 'Complete Verification'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={{ 
          backgroundColor: pet.verification?.verificationStatus === 'VERIFIED' ? colors.success + '20' : 
                         pet.verification?.verificationStatus === 'IN_PROGRESS' ? colors.warning + '20' : 
                         colors.textTertiary + '20',
          padding: 12,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: pet.verification?.verificationStatus === 'VERIFIED' ? colors.success : 
                      pet.verification?.verificationStatus === 'IN_PROGRESS' ? colors.warning : 
                      colors.textTertiary
        }}>
          <Text style={{ 
            fontSize: 14, 
            color: pet.verification?.verificationStatus === 'VERIFIED' ? colors.success : 
                   pet.verification?.verificationStatus === 'IN_PROGRESS' ? colors.warning : 
                   colors.textTertiary,
            fontWeight: '500'
          }}>
            Status: {pet.verification?.verificationStatus?.replace('_', ' ') || 'PENDING'}
          </Text>
          {pet.verification?.verificationDate && (
            <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
              Verified on: {pet.verification.verificationDate.toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default PetProfileScreen; 