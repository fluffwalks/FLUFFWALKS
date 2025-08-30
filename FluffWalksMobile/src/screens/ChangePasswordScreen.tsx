import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiService, { ChangePasswordRequest } from '../services/api';

const colors = {
  background: '#FFF7ED',
  card: '#FFFFFF',
  textPrimary: '#1F2937',
  textSecondary: '#4B5563',
  accent: '#F59E0B',
  accentDark: '#D97706',
  border: '#F1F5F9',
  muted: '#E5E7EB',
  error: '#EF4444',
  success: '#10B981',
};



const ChangePasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = (): string | null => {
    if (!currentPassword.trim()) {
      return 'Please enter your current password';
    }
    if (!newPassword.trim()) {
      return 'Please enter a new password';
    }
    if (newPassword.length < 8) {
      return 'New password must be at least 8 characters long';
    }
    if (newPassword === currentPassword) {
      return 'New password must be different from current password';
    }
    if (newPassword !== confirmPassword) {
      return 'New passwords do not match';
    }
    // Check if password has at least one letter and one number
    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasNumber = /\d/.test(newPassword);
    if (!hasLetter || !hasNumber) {
      return 'Password must contain at least one letter and one number';
    }
    return null;
  };

  const handleChangePassword = async () => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setLoading(true);
      
      // Call the API to change password
      await apiService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      Alert.alert(
        'Success',
        'Your password has been changed successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Clear form and go back
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Password change failed:', error);
      
      // Handle different types of errors
      let errorMessage = 'Failed to change password. Please try again.';
      
      if (error.message) {
        // Check for specific error messages from the backend
        if (error.message.includes('Current password is incorrect')) {
          errorMessage = 'Current password is incorrect. Please try again.';
        } else if (error.message.includes('New password and confirmation do not match')) {
          errorMessage = 'New password and confirmation do not match.';
        } else if (error.message.includes('New password must be different from current password')) {
          errorMessage = 'New password must be different from your current password.';
        } else if (error.message.includes('Password must contain at least one letter and one number')) {
          errorMessage = 'Password must contain at least one letter and one number.';
        } else if (error.message.includes('at least 8 characters long')) {
          errorMessage = 'New password must be at least 8 characters long.';
        } else {
          errorMessage = error.message;
        }
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordInput = (
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string,
    showPassword: boolean,
    setShowPassword: (show: boolean) => void,
    label: string
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.passwordInputContainer}>
        <TextInput
          style={styles.passwordInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={styles.eyeButton}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Ionicons
            name={showPassword ? 'eye-off' : 'eye'}
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info Text */}
        <View style={styles.infoContainer}>
          <Ionicons name="information-circle" size={24} color={colors.accent} />
          <Text style={styles.infoText}>
            Please enter your current password to verify your identity, then create a new password.
          </Text>
        </View>

        {/* Current Password */}
        {renderPasswordInput(
          currentPassword,
          setCurrentPassword,
          'Enter your current password',
          showCurrentPassword,
          setShowCurrentPassword,
          'Current Password'
        )}
        
        {/* Current Password Status */}
        {currentPassword.length > 0 && (
          <View style={styles.statusContainer}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={colors.success}
            />
            <Text style={styles.statusText}>Current password entered</Text>
          </View>
        )}

        {/* New Password */}
        {renderPasswordInput(
          newPassword,
          setNewPassword,
          'Enter new password (min 8 characters)',
          showNewPassword,
          setShowNewPassword,
          'New Password'
        )}

        {/* Confirm New Password */}
        {renderPasswordInput(
          confirmPassword,
          setConfirmPassword,
          'Confirm your new password',
          showConfirmPassword,
          setShowConfirmPassword,
          'Confirm New Password'
        )}

        {/* Password Requirements */}
        <View style={styles.requirementsContainer}>
          <Text style={styles.requirementsTitle}>Password Requirements:</Text>
          <View style={styles.requirementItem}>
            <Ionicons
              name={newPassword.length >= 8 ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={newPassword.length >= 8 ? colors.success : colors.textSecondary}
            />
            <Text style={styles.requirementText}>At least 8 characters long</Text>
          </View>
          <View style={styles.requirementItem}>
            <Ionicons
              name={newPassword !== currentPassword ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={newPassword !== currentPassword ? colors.success : colors.textSecondary}
            />
            <Text style={styles.requirementText}>Different from current password</Text>
          </View>
          <View style={styles.requirementItem}>
            <Ionicons
              name={newPassword === confirmPassword && confirmPassword.length > 0 ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={newPassword === confirmPassword && confirmPassword.length > 0 ? colors.success : colors.textSecondary}
            />
            <Text style={styles.requirementText}>Passwords match</Text>
          </View>
          <View style={styles.requirementItem}>
            <Ionicons
              name={/[a-zA-Z]/.test(newPassword) ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={/[a-zA-Z]/.test(newPassword) ? colors.success : colors.textSecondary}
            />
            <Text style={styles.requirementText}>Contains at least one letter</Text>
          </View>
          <View style={styles.requirementItem}>
            <Ionicons
              name={/\d/.test(newPassword) ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={/\d/.test(newPassword) ? colors.success : colors.textSecondary}
            />
            <Text style={styles.requirementText}>Contains at least one number</Text>
          </View>
        </View>

        {/* Change Password Button */}
        <TouchableOpacity
          style={[styles.changeButton, loading && styles.changeButtonDisabled]}
          onPress={handleChangePassword}
          disabled={loading}
          activeOpacity={0.9}
        >
          <Text style={styles.changeButtonText}>
            {loading ? 'Changing Password...' : 'Change Password'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  backButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.muted,
    paddingHorizontal: 16,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: colors.textPrimary,
  },
  eyeButton: {
    padding: 8,
  },
  requirementsContainer: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  requirementsTitle: {
    fontSize: 16,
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
    marginLeft: 8,
    fontSize: 14,
    color: colors.textSecondary,
  },
  changeButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: colors.accentDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  changeButtonDisabled: {
    opacity: 0.7,
  },
  changeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginLeft: 4,
  },
  statusText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.success,
    fontWeight: '500',
  },
});

export default ChangePasswordScreen;
