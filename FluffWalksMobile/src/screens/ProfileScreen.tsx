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
  Modal,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { apiService, UserProfile, UserProfileUpdateRequest } from '../services/api';
import roleStorage from '../utils/roleStorage';

const { width, height } = Dimensions.get('window');

const GENDER_OPTIONS = [
  { label: 'Male', value: 'MALE' },
  { label: 'Female', value: 'FEMALE' },
  { label: 'Transgender', value: 'TRANSGENDER' },
];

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

type ProfileScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Profile'>;

const ProfileScreen = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [editData, setEditData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: '',
    gender: '',
  });

  // Fetch user profile when component mounts
  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
      // Initialize edit data with current profile data
      setEditData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        email: profile.email || '',
        phoneNumber: profile.phoneNumber || '',
        address: profile.address || '',
        gender: profile.gender || '',
      });
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
      setError('Failed to load profile. Please try again.');
      // Fallback to mock data for development
      setUserProfile({
        firstName: 'Sophia',
        lastName: 'Carter',
        email: 'sophia.carter@email.com',
        phoneNumber: '+1 (555) 123-4567',
        address: 'San Francisco, CA',
        gender: 'Female',
        adminApprovalStatus: 'APPROVED'
      });
      setEditData({
        firstName: 'Sophia',
        lastName: 'Carter',
        email: 'sophia.carter@email.com',
        phoneNumber: '+1 (555) 123-4567',
        address: 'San Francisco, CA',
        gender: 'Female',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    setIsEditing(true);
  };

  const handleGenderSelect = (gender: string) => {
    setEditData({...editData, gender});
    setShowGenderDropdown(false);
  };

  const getGenderLabel = (value: string) => {
    const option = GENDER_OPTIONS.find(opt => opt.value === value);
    return option ? option.label : value;
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      
      // Validate required fields
      if (!editData.firstName.trim() || !editData.lastName.trim() || !editData.email.trim()) {
        Alert.alert('Validation Error', 'First name, last name, and email are required.');
        return;
      }
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editData.email)) {
        Alert.alert('Validation Error', 'Please enter a valid email address.');
        return;
      }
      
      // Validate phone number if provided
      if (editData.phoneNumber && !/^[+]?[0-9\s\-()]{10,15}$/.test(editData.phoneNumber)) {
        Alert.alert('Validation Error', 'Please enter a valid phone number.');
        return;
      }
      

      
      console.log('Saving profile with data:', editData);
      
      // Prepare update request
      const updateRequest: UserProfileUpdateRequest = {
        firstName: editData.firstName.trim(),
        lastName: editData.lastName.trim(),
        email: editData.email.trim(),
        phoneNumber: editData.phoneNumber.trim() || undefined,
        address: editData.address.trim() || undefined,
        gender: editData.gender.trim() || undefined,
      };
      
      // Call API to update profile
      const updatedProfile = await apiService.updateUserProfile(updateRequest);
      
      // Update local state with the response
      setUserProfile(updatedProfile);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    // Reset edit data to original values
    if (userProfile) {
      setEditData({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        email: userProfile.email || '',
        phoneNumber: userProfile.phoneNumber || '',
        address: userProfile.address || '',
        gender: userProfile.gender || '',
      });
    }
    setIsEditing(false);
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
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primaryAccent} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  // Show error state
  if (error && !userProfile) {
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
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchUserProfile}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Format role for display
  const formatRole = (role: string) => {
    switch (role) {
      case 'PET_OWNER':
        return 'Pet Owner';
      case 'WALKER':
        return 'Walker';
      default:
        return role || 'Walker';
    }
  };

  // Use real data or fallback
  const user = userProfile ? {
    name: `${userProfile.firstName} ${userProfile.lastName}`,
    role: formatRole(userProfile.role), // Formatted role from API response
    service: 'Dog Walker', // This could come from user context or another API call
    isVerified: userProfile.adminApprovalStatus === 'APPROVED',
    email: userProfile.email,
    phone: userProfile.phoneNumber || 'Not provided',
    address: userProfile.address || 'Not provided',
    gender: userProfile.gender || 'Not provided',
    profileImageUrl: 'https://example.com/sophia-profile.jpg', // Placeholder
  } : {
    name: 'Sophia Carter',
    role: 'Walker',
    service: 'Dog Walker',
    isVerified: true,
    email: 'sophia.carter@email.com',
    phone: '+1 (555) 123-4567',
    address: 'San Francisco, CA',
    gender: 'Female',
    profileImageUrl: 'https://example.com/sophia-profile.jpg', // Placeholder
  };

  const handleChangePassword = () => {
    navigation.navigate('PasswordChange');
  };

  const handleVerification = () => {
    navigation.navigate('Verification');
  };

  // Get verification status display and button state
  const getVerificationInfo = () => {
    if (!userProfile?.verificationStatus) {
      return { status: 'Pending', color: colors.warning, disabled: false };
    }

    switch (userProfile.verificationStatus) {
      case 'PENDING':
        return { status: 'Pending', color: colors.warning, disabled: false };
      case 'SUBMITTED':
        return { status: 'Under Review', color: colors.primaryAccent, disabled: true };
      case 'UNDER_REVIEW':
        return { status: 'Under Review', color: colors.primaryAccent, disabled: true };
      case 'APPROVED':
        return { status: 'Verified ✓', color: colors.success, disabled: true };
      case 'REJECTED':
        return { status: 'Rejected', color: colors.error, disabled: false };
      default:
        return { status: 'Pending', color: colors.warning, disabled: false };
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.logout();
              await roleStorage.clearRole();
              // Navigate back to splash screen
              navigation.reset({
                index: 0,
                routes: [{ name: 'Splash' as never }],
              });
            } catch (error) {
              console.error('Logout failed:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleTermsOfService = () => {
    // TODO: Navigate to terms of service screen
    console.log('Terms of Service pressed');
  };

  const handlePrivacyPolicy = () => {
    // TODO: Navigate to privacy policy screen
    console.log('Privacy Policy pressed');
  };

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
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* User Identification Section */}
        <View style={styles.userSection}>
          <View style={styles.userInfoContainer}>
            <View style={styles.userTextContainer}>
              <Text style={styles.userRole}>{user.role}</Text>
              <Text style={styles.userName}>{user.name}</Text>
              <View style={styles.serviceRow}>
                <Text style={styles.serviceText}>
                  <Text style={{ color: getVerificationInfo().color }}>{getVerificationInfo().status}</Text>
                </Text>
              </View>
            </View>
            
            {/* Profile Picture - Positioned on the right */}
            <View style={styles.profileImageContainer}>
              <View style={styles.profileImage}>
                <Text style={styles.profileImageText}>
                  {user.name.split(' ').map(n => n[0]).join('')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Details Section */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Details</Text>
          
          {/* First Name - Editable */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="person-outline" size={20} color={colors.lightBrown} />
            </View>
            {isEditing ? (
              <TextInput
                style={styles.editableInput}
                value={editData.firstName}
                onChangeText={(text) => setEditData({...editData, firstName: text})}
                placeholder="First Name"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.detailText}>{userProfile?.firstName || user.name.split(' ')[0]}</Text>
            )}
          </View>

          {/* Last Name - Editable */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="person-outline" size={20} color={colors.lightBrown} />
            </View>
            {isEditing ? (
              <TextInput
                style={styles.editableInput}
                value={editData.lastName}
                onChangeText={(text) => setEditData({...editData, lastName: text})}
                placeholder="Last Name"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.detailText}>{userProfile?.lastName || user.name.split(' ')[1]}</Text>
            )}
          </View>

          {/* Email - Editable */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="mail-outline" size={20} color={colors.lightBrown} />
            </View>
            {isEditing ? (
              <TextInput
                style={[styles.editableInput, styles.disabledInput]}
                value={editData.email}
                editable={false}
                placeholder="Email"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            ) : (
              <Text style={styles.detailText}>{user.email}</Text>
            )}
          </View>

          {/* Phone - Editable */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="call-outline" size={20} color={colors.lightBrown} />
            </View>
            {isEditing ? (
              <TextInput
                style={styles.editableInput}
                value={editData.phoneNumber}
                onChangeText={(text) => setEditData({...editData, phoneNumber: text})}
                placeholder="Phone Number"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.detailText}>{user.phone}</Text>
            )}
          </View>

          {/* Address - Editable */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="location-outline" size={20} color={colors.lightBrown} />
            </View>
            {isEditing ? (
              <TextInput
                style={styles.editableInput}
                value={editData.address}
                onChangeText={(text) => setEditData({...editData, address: text})}
                placeholder="Address"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.detailText}>{user.address}</Text>
            )}
          </View>

          {/* Gender - Editable */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="person-outline" size={20} color={colors.lightBrown} />
            </View>
            {isEditing ? (
              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setShowGenderDropdown(true)}
              >
                <Text style={[styles.dropdownButtonText, !editData.gender && styles.placeholderText]}>
                  {editData.gender ? getGenderLabel(editData.gender) : 'Select Gender'}
                </Text>
                <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            ) : (
              <Text style={styles.detailText}>{getGenderLabel(user.gender)}</Text>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          {isEditing ? (
            <>
              <TouchableOpacity 
                style={[styles.saveButton, isSaving && styles.disabledButton]} 
                onPress={handleSaveProfile}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color={colors.white} size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.cancelButton, isSaving && styles.disabledButton]} 
                onPress={handleCancelEdit}
                disabled={isSaving}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.editProfileButton} onPress={handleEditProfile}>
                <Text style={styles.editProfileButtonText}>Edit Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.changePasswordButton} onPress={handleChangePassword}>
                <Text style={styles.changePasswordButtonText}>Change Password</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.changePasswordButton, 
                  getVerificationInfo().disabled && styles.disabledButton
                ]} 
                onPress={getVerificationInfo().disabled ? undefined : handleVerification}
                disabled={getVerificationInfo().disabled}
              >
                <Text style={[
                  styles.changePasswordButtonText,
                  getVerificationInfo().disabled && styles.disabledButtonText
                ]}>
                  Verification {getVerificationInfo().disabled ? `(${getVerificationInfo().status})` : ''}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Footer Links */}
        <View style={styles.footerSection}>
          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={handleTermsOfService}>
              <Text style={styles.footerLinkText}>Terms of Service</Text>
            </TouchableOpacity>
            <Text style={styles.footerLinkSeparator}> | </Text>
            <TouchableOpacity onPress={handlePrivacyPolicy}>
              <Text style={styles.footerLinkText}>Privacy Policy</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Gender Dropdown Modal */}
      <Modal
        visible={showGenderDropdown}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowGenderDropdown(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Gender</Text>
              <TouchableOpacity
                onPress={() => setShowGenderDropdown(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={GENDER_OPTIONS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.dropdownItem,
                    editData.gender === item.value && styles.selectedDropdownItem
                  ]}
                  onPress={() => handleGenderSelect(item.value)}
                >
                  <Text style={[
                    styles.dropdownItemText,
                    editData.gender === item.value && styles.selectedDropdownItemText
                  ]}>
                    {item.label}
                  </Text>
                  {editData.gender === item.value && (
                    <Ionicons name="checkmark" size={20} color={colors.primaryAccent} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 0,
  },
  userSection: {
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  userTextContainer: {
    flex: 1,
    paddingRight: 20,
  },
  userRole: {
    fontSize: 14,
    color: colors.lightBrown,
    marginBottom: 8,
    textAlign: 'left',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'left',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  serviceText: {
    fontSize: 16,
    color: colors.lightBrown,
    textAlign: 'left',
  },
  profileImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: colors.primaryAccent,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderYellow,
  },
  profileImageText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.white,
  },
  detailsSection: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 32,
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 16,
    color: colors.textSecondary,
    flex: 1,
  },
  editableInput: {
    fontSize: 16,
    color: colors.textSecondary,
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryAccent,
    paddingVertical: 4,
  },
  disabledInput: {
    color: colors.textMuted,
    opacity: 0.7,
    borderBottomColor: colors.borderYellow,
  },
  actionsSection: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  editProfileButton: {
    backgroundColor: colors.primaryAccent,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  editProfileButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: colors.success,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: colors.lightBeige,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderYellow,
  },
  cancelButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  changePasswordButton: {
    backgroundColor: colors.lightBeige,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderYellow,
    marginBottom: 12,
  },
  changePasswordButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
    backgroundColor: colors.lightBeige,
  },
  disabledButtonText: {
    color: colors.textMuted,
  },
  footerSection: {
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  footerLinkText: {
    fontSize: 14,
    color: colors.lightBrown,
    textDecorationLine: 'underline',
  },
  footerLinkSeparator: {
    fontSize: 14,
    color: colors.lightBrown,
    marginHorizontal: 8,
  },
  logoutButton: {
    backgroundColor: colors.lightBeige,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderYellow,
  },
  logoutButtonText: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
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
  disabledButton: {
    opacity: 0.6,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryAccent,
    paddingVertical: 4,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  placeholderText: {
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 12,
    width: width * 0.8,
    maxHeight: height * 0.6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderYellow,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  closeButton: {
    padding: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderYellow,
  },
  selectedDropdownItem: {
    backgroundColor: colors.lightBeige,
  },
  dropdownItemText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  selectedDropdownItemText: {
    color: colors.primaryAccent,
    fontWeight: '600',
  },
});

export default ProfileScreen;
