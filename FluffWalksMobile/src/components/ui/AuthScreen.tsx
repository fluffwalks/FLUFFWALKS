import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Animated,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import apiService, { LoginRequest, RegisterRequest } from '../../services/api';
import { RootStackParamList } from '../../navigation/AppNavigator';

const { width, height } = Dimensions.get('window');

// Warm yellow-themed color palette (matching existing screens)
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
  success: '#10B981',
  error: '#EF4444',
  text: {
    primary: '#1F2937',
    secondary: '#4B5563',
    muted: '#6B7280',
  }
};

type AuthScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Auth'>;
type AuthScreenRouteProp = RouteProp<RootStackParamList, 'Auth'>;

const AuthScreen: React.FC = () => {
  const navigation = useNavigation<AuthScreenNavigationProp>();
  const route = useRoute<AuthScreenRouteProp>();
  const { selectedRole } = route.params || {};
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: ''
  });

  const [validation, setValidation] = useState({
    email: null,
    password: null,
    confirmPassword: null
  });

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const backgroundAnim1 = useRef(new Animated.Value(0)).current;
  const backgroundAnim2 = useRef(new Animated.Value(0)).current;
  const backgroundAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered entrance animations
    Animated.parallel([
      Animated.timing(backgroundAnim1, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        delay: 0,
      }),
      Animated.timing(backgroundAnim2, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        delay: 200,
      }),
      Animated.timing(backgroundAnim3, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        delay: 400,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        delay: 100,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        delay: 200,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        delay: 300,
      }),
    ]).start();
  }, []);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (password: string) => {
    return password.length >= 8;
  };

  const handleInputChange = (field: string, value: string) => {
    console.log(`=== INPUT CHANGE DEBUG ===`);
    console.log(`Field: ${field}, Value: ${value}`);
    console.log(`Previous formData:`, formData);
    
    setFormData(prev => ({ ...prev, [field]: value }));
    
    console.log(`Updated formData:`, { ...formData, [field]: value });
    console.log(`=========================`);
    
    // Real-time validation
    if (field === 'email') {
      setValidation(prev => ({ ...prev, email: validateEmail(value) }));
    } else if (field === 'password') {
      setValidation(prev => ({ ...prev, password: validatePassword(value) }));
    } else if (field === 'confirmPassword') {
      setValidation(prev => ({ ...prev, confirmPassword: value === formData.password }));
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[0-9!@#$%^&*]/.test(password)) strength += 25;
    return strength;
  };

  const handleSubmit = async () => {
    console.log("=== FORM SUBMISSION DEBUG ===");
    console.log("Form data:", formData);
    console.log("Is login mode:", isLogin);
    console.log("Selected role:", selectedRole);
    console.log("=============================");
    
    if (!formData.email || !formData.password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (!isLogin && (!formData.firstName || !formData.lastName)) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    
    try {
      if (isLogin) {
        // Login
        const loginRequest: LoginRequest = {
          email: formData.email,
          password: formData.password,
          rememberMe: rememberMe
        };
        
        await apiService.login(loginRequest);
        Alert.alert('Success', 'Login successful!');
        navigation.navigate('Main', { selectedRole });
      } else {
        // Register
        const registerRequest: RegisterRequest = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          username: formData.email.split('@')[0], // Generate username from email
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          role: selectedRole === 'owner' ? 'PET_OWNER' : 'WALKER',
          phoneNumber: ''
        };
        
        console.log("=== REGISTER REQUEST DEBUG ===");
        console.log("Register request:", registerRequest);
        console.log("=============================");
        
        await apiService.register(registerRequest);
        Alert.alert('Success', 'Registration successful!');
        navigation.navigate('Main', { selectedRole });
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: ''
    });
    setValidation({ email: null, password: null, confirmPassword: null });
  };

  const renderValidationIcon = (isValid: boolean | null) => {
    if (isValid === null) return null;
    return (
      <Text style={[styles.validationIcon, { color: isValid ? colors.success : colors.error }]}>
        {isValid ? '✓' : '✗'}
      </Text>
    );
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      {/* Background Decorative Circles */}
      <Animated.View 
        style={[
          styles.backgroundCircle1,
          {
            opacity: backgroundAnim1,
            transform: [{ scale: backgroundAnim1 }]
          }
        ]}
      />
      <Animated.View 
        style={[
          styles.backgroundCircle2,
          {
            opacity: backgroundAnim2,
            transform: [{ scale: backgroundAnim2 }]
          }
        ]}
      />
      <Animated.View 
        style={[
          styles.backgroundCircle3,
          {
            opacity: backgroundAnim3,
            transform: [{ scale: backgroundAnim3 }]
          }
        ]}
      />

      <View style={styles.content}>
        {/* Header */}
        <Animated.View 
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>🐾</Text>
          </View>
          <Text style={styles.title}>
            {isLogin ? 'Welcome back to FluffWalks' : 'Join FluffWalks'}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Sign in to continue your pet care journey' : 'Start your pet care adventure today'}
          </Text>
        </Animated.View>

        {/* Mode Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              isLogin && styles.activeToggleButton
            ]}
            onPress={() => !isLogin && toggleMode()}
            activeOpacity={0.8}
          >
            <Text style={[
              styles.toggleText,
              isLogin && styles.activeToggleText
            ]}>
              Sign In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              !isLogin && styles.activeToggleButtonSecondary
            ]}
            onPress={() => isLogin && toggleMode()}
            activeOpacity={0.8}
          >
            <Text style={[
              styles.toggleText,
              !isLogin && styles.activeToggleText
            ]}>
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>

        {/* Auth Form */}
        <Animated.View 
          style={[
            styles.formContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.formContent}>
            {/* Name Fields (Register only) */}
            {!isLogin && (
              <View style={styles.nameContainer}>
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputIcon}>👤</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="First Name"
                    placeholderTextColor={colors.text.muted}
                    value={formData.firstName}
                    onChangeText={(value) => handleInputChange('firstName', value)}
                  />
                </View>
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputIcon}>👤</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Last Name"
                    placeholderTextColor={colors.text.muted}
                    value={formData.lastName}
                    onChangeText={(value) => handleInputChange('lastName', value)}
                  />
                </View>
              </View>
            )}

            {/* Email Field */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>📧</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: validation.email === null ? colors.yellow[200] : validation.email ? colors.success : colors.error
                  }
                ]}
                placeholder="Email Address"
                placeholderTextColor={colors.text.muted}
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {renderValidationIcon(validation.email)}
            </View>

            {/* Password Field */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: validation.password === null ? colors.yellow[200] : validation.password ? colors.success : colors.error
                  }
                ]}
                placeholder="Password"
                placeholderTextColor={colors.text.muted}
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
              </TouchableOpacity>
            </View>

            {/* Password Strength (Register only) */}
            {!isLogin && formData.password && (
              <View style={styles.strengthContainer}>
                <View style={styles.strengthHeader}>
                  <Text style={styles.strengthText}>Password Strength</Text>
                  <Text style={styles.strengthText}>{getPasswordStrength(formData.password)}%</Text>
                </View>
                <View style={styles.strengthBar}>
                  <View 
                    style={[
                      styles.strengthFill,
                      {
                        width: `${getPasswordStrength(formData.password)}%`,
                        backgroundColor: getPasswordStrength(formData.password) < 50 ? colors.error : 
                                       getPasswordStrength(formData.password) < 75 ? colors.yellow[500] : colors.success
                      }
                    ]}
                  />
                </View>
              </View>
            )}

            {/* Confirm Password (Register only) */}
            {!isLogin && (
              <View style={styles.inputWrapper}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validation.confirmPassword === null ? colors.yellow[200] : validation.confirmPassword ? colors.success : colors.error
                    }
                  ]}
                  placeholder="Confirm Password"
                  placeholderTextColor={colors.text.muted}
                  value={formData.confirmPassword}
                  onChangeText={(value) => handleInputChange('confirmPassword', value)}
                  secureTextEntry={!showConfirmPassword}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>{showConfirmPassword ? '👁️' : '👁️‍🗨️'}</Text>
                </TouchableOpacity>
                {renderValidationIcon(validation.confirmPassword)}
              </View>
            )}

            {/* Remember Me & Forgot Password (Login only) */}
            {isLogin && (
              <View style={styles.rememberContainer}>
                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() => setRememberMe(!rememberMe)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.checkbox,
                    rememberMe && styles.checkboxChecked
                  ]}>
                    {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={styles.rememberText}>Remember me</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                isLoading && styles.submitButtonDisabled
              ]}
              onPress={handleSubmit}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <View style={styles.spinner} />
                  <Text style={styles.loadingText}>Processing...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>
                  {isLogin ? 'Sign In' : 'Create Account'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Social Login */}
          <View style={styles.socialContainer}>
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Or continue with</Text>
              <View style={styles.dividerLine} />
            </View>
            
            <View style={styles.socialButtons}>
              {['Google', 'Apple', 'Facebook'].map((provider, index) => (
                <TouchableOpacity
                  key={provider}
                  style={styles.socialButton}
                  activeOpacity={0.7}
                >
                  <Text style={styles.socialIcon}>
                    {provider === 'Google' ? '🔍' : provider === 'Apple' ? '🍎' : '📘'}
                  </Text>
                  <Text style={styles.socialText}>{provider}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Footer */}
        <Animated.View 
          style={[
            styles.footer,
            { opacity: fadeAnim }
          ]}
        >
          <View style={styles.footerCard}>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.footerText}>Terms of Service</Text>
            </TouchableOpacity>
            <Text style={styles.footerDot}>•</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.footerText}>Privacy Policy</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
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
  content: {
    flex: 1,
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginTop: height * 0.05,
    marginBottom: 40,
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
    fontSize: 28,
    fontWeight: '800',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 4,
    marginBottom: 24,
    shadowColor: colors.gray[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  activeToggleButton: {
    backgroundColor: colors.yellow[500],
    shadowColor: colors.yellow[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  activeToggleButtonSecondary: {
    backgroundColor: colors.orange[500],
    shadowColor: colors.orange[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  activeToggleText: {
    color: colors.white,
  },
  formContainer: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: colors.gray[900],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 2,
    borderColor: colors.yellow[200],
    borderLeftWidth: 6,
    borderLeftColor: colors.yellow[500],
  },
  formContent: {
    gap: 16,
  },
  nameContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 16,
    fontSize: 20,
    zIndex: 1,
  },
  input: {
    borderWidth: 2,
    borderColor: colors.yellow[200],
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 48,
    fontSize: 16,
    backgroundColor: colors.white,
    color: colors.text.primary,
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    zIndex: 1,
  },
  eyeIcon: {
    fontSize: 20,
  },
  validationIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
    fontSize: 20,
    fontWeight: 'bold',
  },
  strengthContainer: {
    gap: 8,
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  strengthText: {
    fontSize: 14,
    color: colors.text.muted,
  },
  strengthBar: {
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 4,
  },
  rememberContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.yellow[200],
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: colors.yellow[500],
    borderColor: colors.yellow[500],
  },
  checkmark: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  rememberText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  forgotText: {
    fontSize: 14,
    color: colors.orange[500],
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: colors.yellow[500],
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: colors.yellow[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: colors.gray[400],
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spinner: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: colors.white,
    borderTopColor: 'transparent',
    borderRadius: 10,
    marginRight: 8,
  },
  loadingText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  socialContainer: {
    marginTop: 24,
    gap: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.gray[300],
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: colors.text.muted,
    backgroundColor: colors.white,
    paddingHorizontal: 8,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.yellow[200],
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  socialIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  socialText: {
    fontSize: 12,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontWeight: '500',
  },
  footerDot: {
    fontSize: 14,
    color: colors.text.muted,
    marginHorizontal: 16,
  },
});

export default AuthScreen;


