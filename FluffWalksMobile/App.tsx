import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AppNavigator from './src/navigation/AppNavigator';
import roleStorage, { UserRole } from './src/utils/roleStorage';
import apiService from './src/services/api';

const Stack = createStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState<string>('Splash');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  useEffect(() => {
    checkInitialState();
  }, []);

  const checkInitialState = async () => {
    try {
      // Check if user is already authenticated
      const isAuthenticated = await apiService.isAuthenticated();
      
      if (isAuthenticated) {
        const currentUser = await apiService.getCurrentUser();
        if (currentUser) {
          const role = currentUser.role === 'PET_OWNER' ? 'owner' : 'walker';
          setSelectedRole(role);
          setInitialRoute('Main');
        } else {
          setInitialRoute('Splash');
        }
      } else {
        // Check if user has a saved role
        const savedRole = await roleStorage.getRole();
        if (savedRole) {
          setSelectedRole(savedRole);
          setInitialRoute('Auth');
        } else {
          setInitialRoute('Splash');
        }
      }
    } catch (error) {
      console.error('Error checking initial state:', error);
      setInitialRoute('Splash');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    // Show a simple loading screen
    return null;
  }

  return (
    <NavigationContainer>
      <AppNavigator 
        initialRoute={initialRoute}
        selectedRole={selectedRole}
        onRoleSelect={setSelectedRole}
      />
    </NavigationContainer>
  );
}
