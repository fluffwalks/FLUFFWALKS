import React, { useState, useEffect } from 'react';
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
import { apiService, VerificationStatusResponse, VerificationSubmissionRequest, VerificationSubmissionResponse } from '../services/api';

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

type VerificationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Verification'>;

const VerificationScreen = () => {
  const navigation = useNavigation<VerificationScreenNavigationProp>();
  
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    aadharNumber: '',
  });

  // Fetch verification status when component mounts
  useEffect(() => {
    fetchVerificationStatus();
  }, []);

  const fetchVerificationStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      const status = await apiService.getVerificationStatus();
      setVerificationStatus(status);
      
      // Pre-fill form if user has already submitted
      if (status.aadharNumber) {
        setFormData(prev => ({
          ...prev,
          aadharNumber: status.aadharNumber || '',
        }));
      }
    } catch (err) {
      console.error('Failed to fetch verification status:', err);
      setError('Failed to load verification status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitVerification = async () => {
    try {
      setSubmitting(true);
      
      // Validate Aadhar number
      if (!formData.aadharNumber.trim()) {
        Alert.alert('Validation Error', 'Aadhar number is required.');
        return;
      }
      
      if (!/^[0-9]{12}$/.test(formData.aadharNumber)) {
        Alert.alert('Validation Error', 'Aadhar number must be exactly 12 digits.');
        return;
      }
      
      const submissionData: VerificationSubmissionRequest = {
        aadharNumber: formData.aadharNumber.trim(),
        documentPath: 'placeholder_path', // Will be implemented in future
      };
      
      console.log('Submitting verification with data:', submissionData);
      
      const response = await apiService.submitVerification(submissionData);
      
      Alert.alert('Success', response.message);
      
      // Refresh verification status
      await fetchVerificationStatus();
      
    } catch (error) {
      console.error('Error submitting verification:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit verification. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return colors.warning;
      case 'SUBMITTED':
        return colors.primaryAccent;
      case 'APPROVED':
        return colors.success;
      case 'REJECTED':
        return colors.error;
      case 'UNDER_REVIEW':
        return colors.secondaryAccent;
      default:
        return colors.textMuted;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Not Submitted';
      case 'SUBMITTED':
        return 'Under Review';
      case 'APPROVED':
        return 'Approved';
      case 'REJECTED':
        return 'Rejected';
      case 'UNDER_REVIEW':
        return 'Under Review';
      default:
        return status;
    }
  };

  // Show loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primaryAccent} />
          <Text style={styles.loadingText}>Loading verification status...</Text>
        </View>
      </View>
    );
  }

  // Show error state
  if (error && !verificationStatus) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchVerificationStatus}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verification</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Section */}
        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Verification Status</Text>
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Status:</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(verificationStatus?.verificationStatus || 'PENDING') }]}>
                <Text style={styles.statusBadgeText}>
                  {getStatusText(verificationStatus?.verificationStatus || 'PENDING')}
                </Text>
              </View>
            </View>
            
            {verificationStatus?.submittedAt && (
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Submitted:</Text>
                <Text style={styles.statusValue}>
                  {new Date(verificationStatus.submittedAt).toLocaleDateString()}
                </Text>
              </View>
            )}
            
            {verificationStatus?.approvedAt && (
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Approved:</Text>
                <Text style={styles.statusValue}>
                  {new Date(verificationStatus.approvedAt).toLocaleDateString()}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Form Section */}
        {verificationStatus?.canSubmit && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Submit Verification</Text>
            
            {/* Aadhar Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Aadhar Card Number *</Text>
              <TextInput
                style={styles.textInput}
                value={formData.aadharNumber}
                onChangeText={(text) => setFormData({...formData, aadharNumber: text})}
                placeholder="Enter 12-digit Aadhar number"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={12}
              />
            </View>

            {/* File Upload Placeholder */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Aadhar Card Copy *</Text>
              <TouchableOpacity style={styles.fileUploadButton}>
                <Ionicons name="cloud-upload-outline" size={24} color={colors.primaryAccent} />
                <Text style={styles.fileUploadText}>Upload Aadhar Card Copy</Text>
                <Text style={styles.fileUploadSubtext}>File upload will be implemented in future</Text>
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity 
              style={[styles.submitButton, submitting && styles.disabledButton]} 
              onPress={handleSubmitVerification}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={styles.submitButtonText}>Submit Verification</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Verification Process</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              1. Enter your 12-digit Aadhar card number
            </Text>
            <Text style={styles.infoText}>
              2. Upload a clear copy of your Aadhar card
            </Text>
            <Text style={styles.infoText}>
              3. Our admin team will review your documents
            </Text>
            <Text style={styles.infoText}>
              4. You'll be notified once verification is complete
            </Text>
          </View>
        </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.primaryAccent,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  retryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  statusSection: {
    marginBottom: 24,
  },
  formSection: {
    marginBottom: 24,
  },
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  statusValue: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusBadgeText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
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
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.borderYellow,
  },
  textArea: {
    height: 100,
  },
  fileUploadButton: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderYellow,
    borderStyle: 'dashed',
  },
  fileUploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryAccent,
    marginTop: 8,
  },
  fileUploadSubtext: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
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
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 24,
  },
});

export default VerificationScreen;
