import AsyncStorage from '@react-native-async-storage/async-storage';

const ROLE_STORAGE_KEY = '@FluffWalks:userRole';

export type UserRole = 'owner' | 'walker';

export const roleStorage = {
  // Save user role to persistent storage
  async saveRole(role: UserRole): Promise<void> {
    try {
      await AsyncStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch (error) {
      console.error('Error saving user role:', error);
    }
  },

  // Get user role from persistent storage
  async getRole(): Promise<UserRole | null> {
    try {
      const role = await AsyncStorage.getItem(ROLE_STORAGE_KEY);
      return role as UserRole | null;
    } catch (error) {
      console.error('Error getting user role:', error);
      return null;
    }
  },

  // Clear user role (for logout)
  async clearRole(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ROLE_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing user role:', error);
    }
  },

  // Check if user has a saved role
  async hasRole(): Promise<boolean> {
    const role = await this.getRole();
    return role !== null;
  }
};

export default roleStorage;
