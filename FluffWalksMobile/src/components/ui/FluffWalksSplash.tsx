import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import LottieView from 'lottie-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';

const { width, height } = Dimensions.get('window');

// Warm yellow-themed color palette (matching RoleSelectionScreen)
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

type SplashScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;

const FluffWalksSplash = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();
  const lottieRef = useRef<LottieView>(null);
  const [showLogo, setShowLogo] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const logoFadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in the Lottie animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Start the Lottie animation
    if (lottieRef.current) {
      lottieRef.current.play();
    }
  }, []);

  const handleAnimationFinish = () => {
    // Fade out the Lottie animation
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start(() => {
      // Show the logo after Lottie fades out
      setShowLogo(true);
      
      // Fade in the logo
      Animated.timing(logoFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start(() => {
        // Wait a bit then navigate to RoleSelection
        setTimeout(() => {
          navigation.navigate('RoleSelection');
        }, 1500);
      });
    });
  };

  return (
    <View style={styles.container}>
      {/* Decorative background elements */}
      <View style={styles.backgroundCircle1} />
      <View style={styles.backgroundCircle2} />
      <View style={styles.backgroundCircle3} />
      
      {/* Lottie Animation Container */}
      <Animated.View style={[styles.lottieContainer, { opacity: fadeAnim }]}>
        <LottieView
          ref={lottieRef}
          source={require('../../../assets/SplashScreenDog.json')}
          style={styles.lottie}
          autoPlay={false}
          loop={false}
          onAnimationFinish={handleAnimationFinish}
        />
      </Animated.View>

      {/* App Logo Container */}
      <Animated.View style={[styles.logoContainer, { opacity: logoFadeAnim }]}>
        <View style={styles.logoWrapper}>
          <Text style={styles.logoIcon}>🐾</Text>
        </View>
        <Text style={styles.appName}>FluffWalks</Text>
        <Text style={styles.tagline}>Every step, every adventure</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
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
    bottom: -40,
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
  lottieContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: width * 0.8,
    height: height * 0.5,
    zIndex: 1,
  },
  lottie: {
    width: '100%',
    height: '100%',
  },
  logoContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  logoWrapper: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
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
  appName: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.yellow[700],
    fontFamily: 'System',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    color: colors.text.secondary,
    fontFamily: 'System',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default FluffWalksSplash; 