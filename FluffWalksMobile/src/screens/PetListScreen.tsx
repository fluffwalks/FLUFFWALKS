import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Animated,
  Dimensions,
  Alert,
  RefreshControl
} from 'react-native';
import { 
  Plus, 
  Heart, 
  Star
} from 'lucide-react-native';
import apiService, { Pet } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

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

// Pet Card Component
const PetCard = ({ pet, onPress, animationValue }: { 
  pet: Pet; 
  onPress: () => void; 
  animationValue: Animated.Value;
}) => {
  const primaryPhoto = pet.photos?.find(photo => photo.isPrimary) || pet.photos?.[0];
  
  // Debug animation value
  console.log(`🎭 PetCard ${pet.id} (${pet.name}) - animationValue:`, animationValue);
  
  return (
    <Animated.View
      style={{
        transform: [{ translateY: animationValue }],
        opacity: animationValue
      }}
    >
      <TouchableOpacity
        onPress={onPress}
        style={{
          backgroundColor: colors.cardBg,
          borderRadius: 16,
          padding: 16,
          marginBottom: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
          width: (screenWidth - 48) / 2,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <Image
            source={{ 
              uri: primaryPhoto?.url || 'https://via.placeholder.com/120x120?text=Pet+Photo'
            }}
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              marginBottom: 12,
            }}
            resizeMode="cover"
          />
          
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.textPrimary,
            marginBottom: 4,
            textAlign: 'center'
          }}>
            {pet.name}
          </Text>
          
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
            marginBottom: 8,
            textAlign: 'center'
          }}>
            {pet.breed}
          </Text>
          
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8
          }}>
            <Text style={{
              fontSize: 12,
              color: colors.textTertiary
            }}>
              {pet.age} months • {pet.size}
            </Text>
          </View>
          
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%'
          }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center'
            }}>
              <Heart size={16} color={colors.primary} />
              <Text style={{
                fontSize: 12,
                color: colors.textSecondary,
                marginLeft: 4
              }}>
                {pet.verification?.verificationStatus === 'VERIFIED' ? 'Verified' : 'Pending'}
              </Text>
            </View>
            
            <View style={{
              flexDirection: 'row',
              alignItems: 'center'
            }}>
              <Star size={16} color={colors.warning} />
              <Text style={{
                fontSize: 12,
                color: colors.textSecondary,
                marginLeft: 4
              }}>
                {pet.preferences?.walking?.energyLevel || 3}/5
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const PetListScreen = ({ navigation }) => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  
  // Debug logging for pets state changes
  useEffect(() => {
    console.log('🔄 Pets state changed:', pets.length, 'pets');
    console.log('📱 Current pets:', pets.map(p => ({ id: p.id, name: p.name })));
  }, [pets]);
  
  const cardAnimations = useRef<{ [key: string]: Animated.Value }>({});
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchPets();
  }, []);

  // Refresh pets when screen comes into focus (e.g., after creating/editing a pet)
  useFocusEffect(
    React.useCallback(() => {
      if (hasInitialized) {
        console.log('🔄 Screen focused, refreshing pets...');
        fetchPets();
      }
    }, [hasInitialized])
  );

  useEffect(() => {
    // Start pulse animation for add button
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start(() => pulse());
    };
    pulse();
  }, []);

  const fetchPets = async () => {
    try {
      console.log('🔄 Starting to fetch pets...');
      setLoading(true);
      setError(null);
      
      console.log('📡 Calling apiService.getMyPets()...');
      const fetchedPets = await apiService.getMyPets();
      console.log('✅ Successfully fetched pets:', fetchedPets);
      console.log('📊 Number of pets received:', fetchedPets.length);
      
      console.log('🔄 Setting pets in state:', fetchedPets.length);
      setPets(fetchedPets);
      setHasInitialized(true);
      console.log('✅ Pets state updated, current pets count:', fetchedPets.length);
      
             // Initialize animations for new pets
       fetchedPets.forEach(pet => {
         if (!cardAnimations.current[pet.id]) {
           cardAnimations.current[pet.id] = new Animated.Value(1);
           console.log(`🎬 Created animation for pet ${pet.id}: ${pet.name}`);
         }
       });
       console.log(`🎬 Total animations: ${Object.keys(cardAnimations.current).length}`);
      
    } catch (err) {
      console.error('❌ Error fetching pets:', err);
      console.error('🔍 Error details:', {
        message: err.message,
        stack: err.stack,
        name: err.name
      });
      console.error('📱 Full error object:', JSON.stringify(err, null, 2));
      setError(`Failed to load pets: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPets();
    setRefreshing(false);
  };

  const handleAddPet = () => {
    navigation.navigate('PetForm', { pet: null });
  };

  const handlePetPress = (pet: Pet) => {
    navigation.navigate('PetProfile', { pet });
  };

  const handleDeletePet = async (petId: string) => {
    Alert.alert(
      'Delete Pet',
      'Are you sure you want to delete this pet? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deletePet(petId);
              setPets(pets.filter(pet => pet.id !== petId));
              Alert.alert('Success', 'Pet deleted successfully');
            } catch (err) {
              console.error('Error deleting pet:', err);
              Alert.alert('Error', 'Failed to delete pet. Please try again.');
            }
          }
        }
      ]
    );
  };

  console.log('🎨 Rendering PetListScreen - loading:', loading, 'pets count:', pets.length, 'error:', error);
  
  if (loading && pets.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, color: colors.textSecondary }}>Loading pets...</Text>
      </View>
    );
  }

  if (error && pets.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 16, color: colors.error, textAlign: 'center', marginBottom: 16 }}>
          {error}
        </Text>
        <TouchableOpacity
          onPress={fetchPets}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 20,
            paddingVertical: 12,
            borderRadius: 8
          }}
        >
          <Text style={{ color: 'white', fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{
        backgroundColor: colors.cardBg,
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Text style={{
            fontSize: 28,
            fontWeight: 'bold',
            color: colors.textPrimary
          }}>
            My Pets
          </Text>
          
          <TouchableOpacity
            onPress={handleAddPet}
            style={{
              backgroundColor: colors.primary,
              width: 48,
              height: 48,
              borderRadius: 24,
              justifyContent: 'center',
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <Plus size={24} color="white" />
            </Animated.View>
          </TouchableOpacity>
        </View>
        
        <Text style={{
          fontSize: 16,
          color: colors.textSecondary,
          marginTop: 8
        }}>
          {pets.length} pet{pets.length !== 1 ? 's' : ''} • Manage your furry friends
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {pets.length === 0 ? (
          <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 60
          }}>
            <View style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: colors.primaryLighter,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 24
            }}>
              <Plus size={48} color={colors.primary} />
            </View>
            
            <Text style={{
              fontSize: 20,
              fontWeight: '600',
              color: colors.textPrimary,
              marginBottom: 8,
              textAlign: 'center'
            }}>
              No pets yet
            </Text>
            
            <Text style={{
              fontSize: 16,
              color: colors.textSecondary,
              textAlign: 'center',
              marginBottom: 24,
              lineHeight: 24
            }}>
              Start by adding your first pet to get started with pet management
            </Text>
            
            <TouchableOpacity
              onPress={handleAddPet}
              style={{
                backgroundColor: colors.primary,
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              <Plus size={20} color="white" style={{ marginRight: 8 }} />
              <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>
                Add Your First Pet
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between'
          }}>
                         {pets.map((pet) => (
               <PetCard
                 key={pet.id}
                 pet={pet}
                 onPress={() => handlePetPress(pet)}
                 animationValue={cardAnimations.current[pet.id] || new Animated.Value(1)}
               />
             ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default PetListScreen; 