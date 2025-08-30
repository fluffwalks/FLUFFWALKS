import React, { useEffect, useState, useCallback } from 'react';
import apiService, { UserInfo, UpdateProfileRequest } from '../services/api';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, StatusBar, Linking, TextInput, Modal, ScrollView, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import roleStorage from '../utils/roleStorage';
import { RootStackParamList } from '../navigation/AppNavigator';
import { StackNavigationProp } from '@react-navigation/stack';

const { width } = Dimensions.get('window');

const colors = {
  background: '#FFF7ED',
  card: '#FFFFFF',
  textPrimary: '#1F2937',
  textSecondary: '#4B5563',
  accent: '#F59E0B',
  accentDark: '#D97706',
  border: '#F1F5F9',
  muted: '#E5E7EB',
  success: '#10B981',
};

const genderOptions = ['Male', 'Female', 'Other'];

type ProfileScreenNavigationProp = StackNavigationProp<RootStackParamList>;

const ProfileBlank: React.FC = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editPhone, setEditPhone] = useState<string>('');
  const [editGender, setEditGender] = useState<string>('');
  const [editAddress, setEditAddress] = useState<string>('');
  const [showGenderModal, setShowGenderModal] = useState<boolean>(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const me = await apiService.getCurrentUser();
      setUser(me);
      setEditPhone(me?.phoneNumber || '');
      setEditGender(me?.gender || '');
      setEditAddress(me?.location || '');
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
      return () => {};
    }, [])
  );

  const handleSave = async () => {
    try {
      setLoading(true);
      const updateData: UpdateProfileRequest = {
        phoneNumber: editPhone,
        gender: editGender,
        address: editAddress,
      };
      
      const updatedUser = await apiService.updateProfile(updateData);
      setUser(updatedUser);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
      // You might want to show an error message to the user here
    } finally {
      setLoading(false);
    }
  };

  const selectGender = (gender: string) => {
    setEditGender(gender);
    setShowGenderModal(false);
  };

  const handleLogout = async () => {
    const userName = user ? `${user.firstName} ${user.lastName}` : 'User';
    Alert.alert(
      'Logout',
      `Are you sure you want to logout, ${userName}?`,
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
              setLoading(true);
              await apiService.logout();
              await roleStorage.clearRole();
              
              // Map API role to UserRole type and navigate to Auth screen
              const userRole = user?.role === 'WALKER' ? 'walker' : 'owner';
              navigation.reset({
                index: 0,
                routes: [{ name: 'Auth', params: { selectedRole: userRole } }],
              });
            } catch (error) {
              console.error('Logout failed:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Profile Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryLeft}>
          <Text style={styles.nameText}>{user ? `${user.firstName} ${user.lastName}` : '...'}</Text>
          <Text style={styles.subText}>
            {user?.role === 'WALKER' ? 'Dog Walker' : user?.role === 'PET_OWNER' ? 'Pet Owner' : 'Member'}
            
          </Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>{(user?.firstName || 'U').charAt(0)}</Text>
        </View>
      </View>

      {/* Details Section */}
      <Text style={styles.sectionTitle}>Details {loading ? '(loading...)' : ''}</Text>

      <View style={styles.detailItem}>
        <View style={styles.iconPill}>
          <Ionicons name="mail-outline" size={20} color={colors.textPrimary} />
        </View>
        <Text style={styles.detailText}>{user?.email || '...'}</Text>
      </View>

      <View style={styles.detailItem}>
        <View style={styles.iconPill}>
          <Ionicons name="call-outline" size={20} color={colors.textPrimary} />
        </View>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={editPhone}
            onChangeText={setEditPhone}
            keyboardType="phone-pad"
            placeholder="Phone Number"
          />
        ) : (
          <Text style={styles.detailText}>{user?.phoneNumber || 'N/A'}</Text>
        )}
      </View>

      <View style={styles.detailItem}>
        <View style={styles.iconPill}>
          <Ionicons name="location-outline" size={20} color={colors.textPrimary} />
        </View>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={editAddress}
            onChangeText={setEditAddress}
            placeholder="Address"
          />
        ) : (
          <Text style={styles.detailText}>{user?.location || '—'}</Text>
        )}
      </View>

      <View style={styles.detailItem}>
        <View style={styles.iconPill}>
          <Ionicons name="male-female-outline" size={20} color={colors.textPrimary} />
        </View>
        {isEditing ? (
          <TouchableOpacity 
            style={styles.dropdownButton} 
            onPress={() => setShowGenderModal(true)}
          >
            <Text style={[styles.dropdownText, !editGender && styles.placeholderText]}>
              {editGender || 'Select Gender'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : (
          <Text style={styles.detailText}>{user?.gender || '—'}</Text>
        )}
      </View>

      {/* Actions */}
      <TouchableOpacity 
        style={styles.primaryButton} 
        activeOpacity={0.9} 
        onPress={isEditing ? handleSave : () => setIsEditing(!isEditing)}
        disabled={loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading ? 'Saving...' : isEditing ? 'Save' : 'Edit Profile'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.secondaryButton} 
        activeOpacity={0.9}
        onPress={() => navigation.navigate('ChangePassword' as never)}
      >
        <Text style={styles.secondaryButtonText}>Change Password</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[
          styles.secondaryButton,
          user?.adminApprovalStatus === 'APPROVED' && styles.verifiedButton,
          user?.adminApprovalStatus === 'PENDING' && styles.pendingButton
        ]} 
        activeOpacity={0.9}
        onPress={() => navigation.navigate('Verification')}
        disabled={user?.adminApprovalStatus === 'APPROVED'}
      >
        <Text style={[
          styles.secondaryButtonText,
          user?.adminApprovalStatus === 'APPROVED' && styles.verifiedButtonText,
          user?.adminApprovalStatus === 'PENDING' && styles.pendingButtonText
        ]}>
          {user?.adminApprovalStatus === 'APPROVED' ? 'Verified ✓' :
           user?.adminApprovalStatus === 'PENDING' ? 'Verification Pending ⏳' :
           'Verification'}
        </Text>
      </TouchableOpacity>

      {/* Footer Links */}
      <View style={styles.footerLinks}>
        <TouchableOpacity onPress={() => Linking.openURL('about:blank')}>
          <Text style={styles.linkText}>Terms of Service</Text>
        </TouchableOpacity>
        <Text style={styles.linkDivider}> | </Text>
        <TouchableOpacity onPress={() => Linking.openURL('about:blank')}>
          <Text style={styles.linkText}>Privacy Policy</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity 
        style={[styles.logout, loading && styles.logoutDisabled]} 
        onPress={handleLogout}
        disabled={loading}
        activeOpacity={0.7}
      >
        <Text style={[styles.logoutText, loading && styles.logoutTextDisabled]}>
          {loading ? 'Logging out...' : 'Logout'}
        </Text>
      </TouchableOpacity>

      {/* Gender Selection Modal */}
      <Modal
        visible={showGenderModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowGenderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Gender</Text>
              <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {genderOptions.map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={styles.genderOption}
                  onPress={() => selectGender(gender)}
                >
                  <Text style={styles.genderOptionText}>{gender}</Text>
                  {editGender === gender && (
                    <Ionicons name="checkmark" size={20} color={colors.accent} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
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
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 8,
  },
  summaryLeft: {
    flex: 1,
    paddingRight: 16,
  },
  roleText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  nameText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  subText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 6,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 16,
    backgroundColor: '#FFE3C2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF4E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailText: {
    color: colors.textPrimary,
    fontSize: 16,
    flexShrink: 1,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 16,
    paddingVertical: 8,
  },
  dropdownButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  dropdownText: {
    color: colors.textPrimary,
    fontSize: 16,
  },
  placeholderText: {
    color: colors.textSecondary,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 14,
    shadowColor: colors.accentDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#F8F5F2',
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#EDE9E3',
  },
  secondaryButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  linkText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  linkDivider: {
    color: colors.textSecondary,
    marginHorizontal: 6,
  },
  logout: {
    alignItems: 'center',
    marginTop: 18,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '700',
  },
  logoutDisabled: {
    opacity: 0.7,
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
  },
  logoutTextDisabled: {
    color: '#9CA3AF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.muted,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalBody: {
    padding: 20,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.muted,
  },
  genderOptionText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  verifiedButton: {
    backgroundColor: '#F0FDF4',
    borderColor: colors.success,
  },
  pendingButton: {
    backgroundColor: '#FFF7ED',
    borderColor: colors.accent,
  },
  verifiedButtonText: {
    color: colors.success,
  },
  pendingButtonText: {
    color: colors.accent,
  },
});

export default ProfileBlank;


