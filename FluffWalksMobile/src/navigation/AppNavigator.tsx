import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Import screens
import FluffWalksSplash from '../components/ui/FluffWalksSplash';
import RoleSelectionScreen from '../components/ui/RoleSelectionScreen';
import AuthScreen from '../components/ui/AuthScreen';
import MainScreen from '../screens/MainScreen';
import PetProfileScreen from '../screens/PetProfileScreen';
import PetFormScreen from '../screens/PetFormScreen';
import PetVerificationScreen from '../components/verification/PetVerificationScreen';

// Import types
import { UserRole } from '../utils/roleStorage';

// Define navigation types
export type RootStackParamList = {
  Splash: undefined;
  RoleSelection: undefined;
  Auth: { selectedRole: UserRole };
  Main: { selectedRole: UserRole };
  PetList: undefined;
  PetProfile: { pet: any };
  PetForm: { pet: any | null };
  PetVerification: { pet: any };
};



const Stack = createStackNavigator<RootStackParamList>();

// Root Stack Navigator
interface AppNavigatorProps {
  initialRoute: string;
  selectedRole: UserRole | null;
  onRoleSelect: (role: UserRole) => void;
}

const AppNavigator = ({ initialRoute, selectedRole, onRoleSelect }: AppNavigatorProps) => {
  return (
    <Stack.Navigator
      initialRouteName={initialRoute as keyof RootStackParamList}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="Splash" 
        component={FluffWalksSplash}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="RoleSelection" 
        component={RoleSelectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Auth" 
        component={AuthScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Main" 
        component={MainScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="PetProfile" 
        component={PetProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="PetForm" 
        component={PetFormScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="PetVerification" 
        component={PetVerificationScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
