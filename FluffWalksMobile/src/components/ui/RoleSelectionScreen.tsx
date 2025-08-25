import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import roleStorage from '../../utils/roleStorage';

const { width, height } = Dimensions.get('window');

// Yellow-themed color palette
const colors = {
  yellow: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  orange: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#F97316',
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
  },
  amber: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
  },
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  white: '#FFFFFF',
  background: '#FEFCE8',
  text: {
    primary: '#1F2937',
    secondary: '#4B5563',
    muted: '#6B7280',
  }
};

type RoleSelectionScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RoleSelection'>;

const RoleSelectionScreen: React.FC = () => {
  const navigation = useNavigation<RoleSelectionScreenNavigationProp>();

  const handleRoleSelect = async (role: 'owner' | 'walker') => {
    try {
      await roleStorage.saveRole(role);
      navigation.navigate('Auth', { selectedRole: role });
    } catch (error) {
      console.error('Error saving role:', error);
      // Still navigate even if storage fails
      navigation.navigate('Auth', { selectedRole: role });
    }
  };
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      {/* Decorative background elements */}
      <View style={styles.backgroundCircle1} />
      <View style={styles.backgroundCircle2} />
      <View style={styles.backgroundCircle3} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoIcon}>🐾</Text>
        </View>
        <Text style={styles.title}>FluffWalks</Text>
        <Text style={styles.subtitle}>Choose how you'd like to get started</Text>
      </View>

      {/* Role Selection Cards */}
      <View style={styles.roleContainer}>
        {/* Pet Owner Card */}
        <TouchableOpacity 
          style={[styles.roleCard, styles.ownerCard]} 
          onPress={() => handleRoleSelect('owner')}
          activeOpacity={0.95}
        >
          <View style={styles.cardHeader}>
            <View style={styles.iconWrapper}>
              <Text style={styles.roleIcon}>🐕</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.roleTitle}>Pet Owner</Text>
              <Text style={styles.roleDescription}>
                Find trusted walkers for your furry friends
              </Text>
            </View>
          </View>
          <View style={styles.cardButton}>
            <Text style={styles.buttonText}>Continue as Owner</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </View>
        </TouchableOpacity>

        {/* Pet Walker Card */}
        <TouchableOpacity 
          style={[styles.roleCard, styles.walkerCard]} 
          onPress={() => handleRoleSelect('walker')}
          activeOpacity={0.95}
        >
          <View style={styles.cardHeader}>
            <View style={styles.iconWrapper}>
              <Text style={styles.roleIcon}>🚶</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.roleTitle}>Pet Walker</Text>
              <Text style={styles.roleDescription}>
                Earn money walking adorable pets nearby
              </Text>
            </View>
          </View>
          <View style={styles.cardButton}>
            <Text style={styles.buttonText}>Continue as Walker</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerCard}>
          <Text style={styles.footerText}>
            💡 You can switch roles anytime in settings
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 40,
  },
  backgroundCircle1: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.yellow[100],
    opacity: 0.6,
  },
  backgroundCircle2: {
    position: 'absolute',
    bottom: 100,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.orange[100],
    opacity: 0.5,
  },
  backgroundCircle3: {
    position: 'absolute',
    top: height * 0.3,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.amber[200],
    opacity: 0.3,
  },
  header: {
    alignItems: 'center',
    marginTop: height * 0.08,
    marginBottom: 60,
    zIndex: 1,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: colors.yellow[600],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 3,
    borderColor: colors.yellow[200],
  },
  logoIcon: {
    fontSize: 36,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.yellow[700],
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 17,
    color: colors.text.secondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  roleContainer: {
    gap: 20,
    zIndex: 1,
    marginBottom: 40,
  },
  roleCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    shadowColor: colors.gray[900],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 2,
  },
  ownerCard: {
    borderColor: colors.yellow[300],
    borderLeftWidth: 6,
    borderLeftColor: colors.yellow[500],
  },
  walkerCard: {
    borderColor: colors.orange[300],
    borderLeftWidth: 6,
    borderLeftColor: colors.orange[500],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.yellow[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: colors.yellow[200],
  },
  roleIcon: {
    fontSize: 28,
  },
  cardInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 20,
    fontWeight: '400',
  },
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.yellow[500],
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 4,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonArrow: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    zIndex: 1,
  },
  footerCard: {
    backgroundColor: colors.white,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: colors.gray[400],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.yellow[100],
  },
  footerText: {
    fontSize: 14,
    color: colors.text.muted,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default RoleSelectionScreen;
