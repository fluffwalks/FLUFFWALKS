import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { 
  apiService, 
  PasswordChangeEmailRequest, 
  OtpVerificationRequest, 
  PasswordChangeRequest,
  PasswordChangeResponse 
} from '../services/api';

const { width, height } = Dimensions.get('window');

const colors = {
  background: '#FEFCE8',
  cardBackground: '#FFFFFF',
  primaryAccent: '#F59E0B',
  secondaryAccent: '#F97316',
  textPrimary: '#1F2937',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  borderYellow: '#FDE68A',
  borderOrange: '#FED7AA',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  lightBrown: '#A78B71',
  lightBeige: '#F5F5DC',
  white: '#FFFFFF',
};

type PasswordChangeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PasswordChange'>;

type Step = 'email' | 'otp' | 'password';

const PasswordChangeScreen = () => {
  const navigation = useNavigation<PasswordChangeScreenNavigationProp>();
  
  const [currentStep, setCurrentStep] = useState<Step>('email');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleEmailSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Please enter your email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);
      
      const emailData: PasswordChangeEmailRequest = {
        email: email.trim(),
      };
      
      const response = await apiService.initiatePasswordChange(emailData);
      
      if (response.success) {
        Alert.alert('Success', response.message);
        setCurrentStep('otp');
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (error) {
      console.error('Error initiating password change:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to send OTP. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async () => {
    if (!otp.trim()) {
      Alert.alert('Validation Error', 'Please enter the OTP.');
      return;
    }

    if (!/^[0-9]{6}$/.test(otp)) {
      Alert.alert('Validation Error', 'OTP must be exactly 6 digits.');
      return;
    }

    try {
      setLoading(true);
      
      const otpData: OtpVerificationRequest = {
        email: email.trim(),
        otp: otp.trim(),
      };
      
      const response = await apiService.verifyOtpForPasswordChange(otpData);
      
      if (response.success) {
        Alert.alert('Success', response.message);
        setCurrentStep('password');
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to verify OTP. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!newPassword.trim()) {
      Alert.alert('Validation Error', 'Please enter a new password.');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Validation Error', 'Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match.');
      return;
    }

    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(newPassword)) {
      Alert.alert(
        'Password Requirements',
        'Password must contain at least:\n• One uppercase letter\n• One lowercase letter\n• One number\n• One special character (@$!%*?&)'
      );
      return;
    }

    try {
      setLoading(true);
      
      const passwordData: PasswordChangeRequest = {
        email: email.trim(),
        otp: otp.trim(),
        newPassword: newPassword.trim(),
      };
      
      const response = await apiService.changePassword(passwordData);
      
      if (response.success) {
        Alert.alert('Success', response.message, [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (error) {
      console.error('Error changing password:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to change password. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 'otp') {
      setCurrentStep('email');
    } else if (currentStep === 'password') {
      setCurrentStep('otp');
    } else {
      navigation.goBack();
    }
  };

  // Password validation functions
  const isPasswordLengthValid = () => newPassword.length >= 8;
  const hasUppercase = () => /[A-Z]/.test(newPassword);
  const hasLowercase = () => /[a-z]/.test(newPassword);
  const hasNumber = () => /\d/.test(newPassword);
  const hasSpecialChar = () => /[@$!%*?&]/.test(newPassword);
  const isPasswordMatch = () => newPassword === confirmPassword && confirmPassword.length > 0;

  const renderEmailStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Enter Your Email</Text>
      <Text style={styles.stepDescription}>
        We'll send you a verification code to reset your password.
      </Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Email Address *</Text>
        <TextInput
          style={styles.textInput}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email address"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <TouchableOpacity 
        style={[styles.submitButton, loading && styles.disabledButton]} 
        onPress={handleEmailSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} size="small" />
        ) : (
          <Text style={styles.submitButtonText}>Send OTP</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderOtpStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Enter Verification Code</Text>
      <Text style={styles.stepDescription}>
        We've sent a 6-digit code to {email}
      </Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Verification Code *</Text>
        <TextInput
          style={styles.textInput}
          value={otp}
          onChangeText={setOtp}
          placeholder="Enter 6-digit code"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          maxLength={6}
        />
      </View>

      <TouchableOpacity 
        style={[styles.submitButton, loading && styles.disabledButton]} 
        onPress={handleOtpSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} size="small" />
        ) : (
          <Text style={styles.submitButtonText}>Verify Code</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderPasswordStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Set New Password</Text>
      <Text style={styles.stepDescription}>
        Create a strong password for your account.
      </Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>New Password *</Text>
        <View style={styles.passwordInputContainer}>
          <TextInput
            style={styles.passwordTextInput}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Enter new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showNewPassword}
          />
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowNewPassword(!showNewPassword)}
          >
            <Ionicons
              name={showNewPassword ? "eye-off" : "eye"}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Confirm Password *</Text>
        <View style={styles.passwordInputContainer}>
          <TextInput
            style={styles.passwordTextInput}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showConfirmPassword}
          />
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Ionicons
              name={showConfirmPassword ? "eye-off" : "eye"}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        </View>
        {confirmPassword.length > 0 && (
          <Text style={[
            styles.passwordMatchText,
            { color: isPasswordMatch() ? colors.success : colors.error }
          ]}>
            {isPasswordMatch() ? '✓ Passwords match' : '✗ Passwords do not match'}
          </Text>
        )}
      </View>

      <View style={styles.passwordRequirements}>
        <Text style={styles.requirementsTitle}>Password Requirements:</Text>
        <View style={styles.requirementItem}>
          <Ionicons
            name={isPasswordLengthValid() ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={isPasswordLengthValid() ? colors.success : colors.textMuted}
          />
          <Text style={[
            styles.requirementText,
            { color: isPasswordLengthValid() ? colors.success : colors.textSecondary }
          ]}>
            At least 8 characters long
          </Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons
            name={hasUppercase() ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={hasUppercase() ? colors.success : colors.textMuted}
          />
          <Text style={[
            styles.requirementText,
            { color: hasUppercase() ? colors.success : colors.textSecondary }
          ]}>
            One uppercase letter (A-Z)
          </Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons
            name={hasLowercase() ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={hasLowercase() ? colors.success : colors.textMuted}
          />
          <Text style={[
            styles.requirementText,
            { color: hasLowercase() ? colors.success : colors.textSecondary }
          ]}>
            One lowercase letter (a-z)
          </Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons
            name={hasNumber() ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={hasNumber() ? colors.success : colors.textMuted}
          />
          <Text style={[
            styles.requirementText,
            { color: hasNumber() ? colors.success : colors.textSecondary }
          ]}>
            One number (0-9)
          </Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons
            name={hasSpecialChar() ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={hasSpecialChar() ? colors.success : colors.textMuted}
          />
          <Text style={[
            styles.requirementText,
            { color: hasSpecialChar() ? colors.success : colors.textSecondary }
          ]}>
            One special character (@$!%*?&)
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.submitButton, loading && styles.disabledButton]} 
        onPress={handlePasswordSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} size="small" />
        ) : (
          <Text style={styles.submitButtonText}>Change Password</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBack}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressStep, currentStep === 'email' && styles.progressStepActive]}>
            <Text style={[styles.progressStepText, currentStep === 'email' && styles.progressStepTextActive]}>1</Text>
          </View>
          <View style={[styles.progressLine, currentStep !== 'email' && styles.progressLineActive]} />
          <View style={[styles.progressStep, currentStep === 'otp' && styles.progressStepActive]}>
            <Text style={[styles.progressStepText, currentStep === 'otp' && styles.progressStepTextActive]}>2</Text>
          </View>
          <View style={[styles.progressLine, currentStep === 'password' && styles.progressLineActive]} />
          <View style={[styles.progressStep, currentStep === 'password' && styles.progressStepActive]}>
            <Text style={[styles.progressStepText, currentStep === 'password' && styles.progressStepTextActive]}>3</Text>
          </View>
        </View>

        {/* Step Content */}
        {currentStep === 'email' && renderEmailStep()}
        {currentStep === 'otp' && renderOtpStep()}
        {currentStep === 'password' && renderPasswordStep()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: colors.background,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  progressStep: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.borderYellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressStepActive: {
    backgroundColor: colors.primaryAccent,
  },
  progressStepText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textMuted,
  },
  progressStepTextActive: {
    color: colors.white,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.borderYellow,
    marginHorizontal: 10,
  },
  progressLineActive: {
    backgroundColor: colors.primaryAccent,
  },
  stepContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.lightBeige,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.borderYellow,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightBeige,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderYellow,
  },
  passwordTextInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  eyeButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  passwordMatchText: {
    fontSize: 14,
    marginTop: 8,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: colors.primaryAccent,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  passwordRequirements: {
    backgroundColor: colors.lightBeige,
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
    flex: 1,
  },
});

export default PasswordChangeScreen;
