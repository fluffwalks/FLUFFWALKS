import React, { useState, useEffect } from 'react';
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
import apiService, { AadharVerificationRequest, UserInfo } from '../services/api';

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

const VerificationScreen: React.FC = () => {
  const navigation = useNavigation();
  const [aadharNumber, setAadharNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileUploaded, setFileUploaded] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const currentUser = await apiService.getCurrentUser();
      setUser(currentUser);
      
      if (currentUser?.adminApprovalStatus === 'APPROVED') {
        setIsVerified(true);
      } else if (currentUser?.adminApprovalStatus === 'PENDING') {
        setIsPending(true);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const validateAadharNumber = (number: string): boolean => {
    // Remove spaces and dashes
    const cleanNumber = number.replace(/[\s-]/g, '');
    // Check if it's exactly 12 digits
    return /^\d{12}$/.test(cleanNumber);
  };

  const formatAadharNumber = (text: string): string => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    // Format as XXXX-XXXX-XXXX
    if (digits.length <= 4) return digits;
    if (digits.length <= 8) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
  };

  const handleAadharNumberChange = (text: string) => {
    const formatted = formatAadharNumber(text);
    setAadharNumber(formatted);
  };

  const handleFileUpload = () => {
    // TODO: Implement file upload functionality
    Alert.alert(
      'File Upload',
      'File upload functionality will be implemented in the future. For now, this is a placeholder.',
      [
        {
          text: 'OK',
          onPress: () => {
            setFileUploaded(true);
          },
        },
      ]
    );
  };

  const handleVerification = async () => {
    if (!aadharNumber.trim()) {
      Alert.alert('Error', 'Please enter your Aadhar card number');
      return;
    }

    if (!validateAadharNumber(aadharNumber)) {
      Alert.alert('Error', 'Please enter a valid 12-digit Aadhar card number');
      return;
    }

    if (!fileUploaded) {
      Alert.alert('Error', 'Please upload a copy of your Aadhar card');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare the verification request
      const verificationData: AadharVerificationRequest = {
        aadharNumber: aadharNumber.replace(/[\s-]/g, ''), // Remove formatting
        fileData: 'placeholder_file_data', // TODO: Implement actual file upload
      };
      
             await apiService.verifyAadhar(verificationData);
       
       // Refresh user data to get updated status
       await loadUserData();
       
       Alert.alert(
         'Success',
         'Your Aadhar verification has been submitted successfully! It will be reviewed by our admin team.',
         [
           {
             text: 'OK',
             onPress: () => {
               setAadharNumber('');
               setFileUploaded(false);
             },
           },
         ]
       );
    } catch (error: any) {
      console.error('Verification failed:', error);
      Alert.alert(
        'Verification Failed',
        error.message || 'Failed to verify your Aadhar card. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Aadhar Verification</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="card" size={48} color={colors.accent} />
          </View>
        </View>

                 {/* Title */}
         <Text style={styles.title}>
           {isVerified ? 'Identity Verified' : isPending ? 'Verification Pending' : 'Verify Your Identity'}
         </Text>
         
         {/* Description */}
         <Text style={styles.description}>
           {isVerified 
             ? 'Your Aadhar card has been successfully verified by our admin team. Your account is now fully verified.'
             : isPending
             ? 'Your Aadhar verification is currently under review by our admin team. You will be notified once the review is complete.'
             : 'Please provide your Aadhar card details to verify your identity. This helps us ensure the safety and security of our community.'
           }
         </Text>

                 {/* Conditional rendering based on verification status */}
         {!isVerified && !isPending ? (
           <>
             {/* Aadhar Number Input */}
             <View style={styles.inputContainer}>
               <Text style={styles.inputLabel}>Aadhar Card Number</Text>
               <View style={styles.aadharInputContainer}>
                 <TextInput
                   style={styles.aadharInput}
                   value={aadharNumber}
                   onChangeText={handleAadharNumberChange}
                   placeholder="XXXX-XXXX-XXXX"
                   placeholderTextColor={colors.textSecondary}
                   keyboardType="numeric"
                   maxLength={14} // 12 digits + 2 hyphens
                 />
                 <Ionicons name="card-outline" size={20} color={colors.textSecondary} />
               </View>
               <Text style={styles.inputHint}>
                 Enter your 12-digit Aadhar card number
               </Text>
             </View>

             {/* File Upload Section */}
             <View style={styles.uploadContainer}>
               <Text style={styles.inputLabel}>Upload Aadhar Card Copy</Text>
               
               <TouchableOpacity 
                 style={[styles.uploadButton, fileUploaded && styles.uploadButtonSuccess]} 
                 onPress={handleFileUpload}
                 activeOpacity={0.8}
               >
                 <View style={styles.uploadContent}>
                   <Ionicons 
                     name={fileUploaded ? "checkmark-circle" : "cloud-upload-outline"} 
                     size={32} 
                     color={fileUploaded ? colors.success : colors.accent} 
                   />
                   <Text style={[styles.uploadText, fileUploaded && styles.uploadTextSuccess]}>
                     {fileUploaded ? 'File Uploaded Successfully' : 'Tap to Upload Aadhar Card'}
                   </Text>
                   <Text style={styles.uploadSubtext}>
                     {fileUploaded ? 'PDF, JPG, or PNG (Max 5MB)' : 'PDF, JPG, or PNG (Max 5MB)'}
                   </Text>
                 </View>
               </TouchableOpacity>
               
               {fileUploaded && (
                 <View style={styles.uploadedFileInfo}>
                   <Ionicons name="document-text" size={16} color={colors.success} />
                   <Text style={styles.uploadedFileText}>aadhar_card_copy.pdf</Text>
                   <TouchableOpacity onPress={() => setFileUploaded(false)}>
                     <Ionicons name="close-circle" size={16} color={colors.error} />
                   </TouchableOpacity>
                 </View>
               )}
             </View>

             {/* Verify Button */}
             <TouchableOpacity 
               style={[styles.verifyButton, loading && styles.verifyButtonDisabled]} 
               activeOpacity={0.9} 
               onPress={handleVerification}
               disabled={loading}
             >
               <Text style={styles.verifyButtonText}>
                 {loading ? 'Verifying...' : 'Verify Aadhar Card'}
               </Text>
             </TouchableOpacity>
           </>
         ) : isVerified ? (
           /* Verified State */
           <View style={styles.verifiedContainer}>
             <View style={styles.verifiedIconContainer}>
               <Ionicons name="checkmark-circle" size={64} color={colors.success} />
             </View>
             <Text style={styles.verifiedTitle}>Verification Complete</Text>
             <Text style={styles.verifiedSubtitle}>
               Your Aadhar card has been successfully verified
             </Text>
             <View style={styles.verifiedInfo}>
               <Ionicons name="shield-checkmark" size={20} color={colors.success} />
               <Text style={styles.verifiedInfoText}>
                 Your account is now fully verified and secure
               </Text>
             </View>
           </View>
         ) : (
           /* Pending State */
           <View style={styles.pendingContainer}>
             <View style={styles.pendingIconContainer}>
               <Ionicons name="time" size={64} color={colors.accent} />
             </View>
             <Text style={styles.pendingTitle}>Verification in Progress</Text>
             <Text style={styles.pendingSubtitle}>
               Your Aadhar verification is being reviewed
             </Text>
             <View style={styles.pendingInfo}>
               <Ionicons name="information-circle" size={20} color={colors.accent} />
               <Text style={styles.pendingInfoText}>
                 Our admin team will review your submission within 24-48 hours
               </Text>
             </View>
           </View>
         )}

        {/* Privacy Notice */}
        <View style={styles.privacyContainer}>
          <Ionicons name="shield-checkmark-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.privacyText}>
            Your Aadhar card information is encrypted and stored securely. We only use this for identity verification purposes.
          </Text>
        </View>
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
  scrollContent: {
    paddingBottom: 40,
  },
  iconContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 24,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFF4E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  aadharInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.muted,
    paddingHorizontal: 16,
  },
  aadharInput: {
    flex: 1,
    fontSize: 18,
    color: colors.textPrimary,
    paddingVertical: 16,
    fontWeight: '600',
    letterSpacing: 1,
  },
  inputHint: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    marginLeft: 4,
  },
  uploadContainer: {
    marginBottom: 24,
  },
  uploadButton: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.muted,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonSuccess: {
    borderColor: colors.success,
    backgroundColor: '#F0FDF4',
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 4,
  },
  uploadTextSuccess: {
    color: colors.success,
  },
  uploadSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  uploadedFileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  uploadedFileText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: 8,
    fontWeight: '500',
  },
  verifyButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: colors.accentDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  verifyButtonDisabled: {
    opacity: 0.7,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  privacyContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
  },
  privacyText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginLeft: 8,
  },
  // Verified State Styles
  verifiedContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  verifiedIconContainer: {
    marginBottom: 24,
  },
  verifiedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.success,
    textAlign: 'center',
    marginBottom: 12,
  },
  verifiedSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  verifiedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 12,
    maxWidth: 300,
  },
  verifiedInfoText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: 12,
    lineHeight: 20,
  },
  // Pending State Styles
  pendingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  pendingIconContainer: {
    marginBottom: 24,
  },
  pendingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.accent,
    textAlign: 'center',
    marginBottom: 12,
  },
  pendingSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  pendingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    padding: 16,
    borderRadius: 12,
    maxWidth: 300,
  },
  pendingInfoText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: 12,
    lineHeight: 20,
  },
});

export default VerificationScreen;
