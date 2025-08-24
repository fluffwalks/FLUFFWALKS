import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FluffWalksSplash from './src/components/ui/FluffWalksSplash';
import RoleSelectionScreen from './src/components/ui/RoleSelectionScreen';
import AuthScreen from './src/components/ui/AuthScreen';
import roleStorage, { UserRole } from './src/utils/roleStorage';
import apiService from './src/services/api';

type AppState = 'splash' | 'role-selection' | 'auth' | 'main';

export default function App() {
  const [appState, setAppState] = useState<AppState>('splash');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for saved role on app start
  useEffect(() => {
    checkSavedRole();
    checkAuthenticationStatus();
  }, []);

  const checkSavedRole = async () => {
    try {
      const savedRole = await roleStorage.getRole();
      if (savedRole) {
        setSelectedRole(savedRole);
        setAppState('auth'); // Go directly to auth if role exists
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Error checking saved role:', error);
      setIsLoading(false);
    }
  };

  const checkAuthenticationStatus = async () => {
    try {
      const isAuthenticated = await apiService.isAuthenticated();
      if (isAuthenticated) {
        const currentUser = await apiService.getCurrentUser();
        if (currentUser) {
          setSelectedRole(currentUser.role === 'PET_OWNER' ? 'owner' : 'walker');
          setAppState('main');
        }
      }
    } catch (error) {
      console.error('Error checking authentication status:', error);
    }
  };

  const handleSplashFinish = async () => {
    if (isLoading) return;
    
    if (selectedRole) {
      setAppState('auth'); // User has a role, go to auth
    } else {
      setAppState('role-selection'); // No role, show selection
    }
  };

  const handleRoleSelect = async (role: UserRole) => {
    try {
      // Save role to persistent storage
      await roleStorage.saveRole(role);
      setSelectedRole(role);
      setAppState('auth');
    } catch (error) {
      console.error('Error saving role:', error);
      // Still proceed even if storage fails
      setSelectedRole(role);
      setAppState('auth');
    }
  };

  const handleAuthSuccess = (role: UserRole) => {
    // User successfully authenticated, navigate to main app
    setAppState('main');
  };

  const handleLogout = async () => {
    try {
      await apiService.logout();
      await roleStorage.clearRole();
      setSelectedRole(null);
      setAppState('splash');
    } catch (error) {
      console.error('Error during logout:', error);
      // Still clear local state even if API call fails
      await roleStorage.clearRole();
      setSelectedRole(null);
      setAppState('splash');
    }
  };

  const renderCurrentScreen = () => {
    if (isLoading) {
      return <FluffWalksSplash onFinish={() => {}} />;
    }

    switch (appState) {
      case 'splash':
        return <FluffWalksSplash onFinish={handleSplashFinish} />;
      
      case 'role-selection':
        return <RoleSelectionScreen onRoleSelect={handleRoleSelect} />;
      
      case 'auth':
        return (
          <AuthScreen 
            onAuthSuccess={handleAuthSuccess}
            selectedRole={selectedRole!}
          />
        );
      
      case 'main':
        return (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEFCE8' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#B45309', marginBottom: 20 }}>
              Welcome to FluffWalks!
            </Text>
            <Text style={{ fontSize: 18, color: '#4B5563', marginBottom: 20, textAlign: 'center' }}>
              You are now signed in as a {selectedRole === 'owner' ? 'Pet Owner' : 'Pet Walker'}
            </Text>
            <TouchableOpacity
              style={{
                backgroundColor: '#F59E0B',
                paddingVertical: 16,
                paddingHorizontal: 32,
                borderRadius: 16,
                shadowColor: '#D97706',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        );
      
      default:
        return <FluffWalksSplash onFinish={handleSplashFinish} />;
    }
  };

  return renderCurrentScreen();
}
