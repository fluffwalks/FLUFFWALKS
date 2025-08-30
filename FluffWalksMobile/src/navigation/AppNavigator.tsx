import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import FluffWalksSplash from '../components/ui/FluffWalksSplash';
import RoleSelectionScreen from '../components/ui/RoleSelectionScreen';
import AuthScreen from '../components/ui/AuthScreen';
import PetOwnerHomePage from '../screens/PetOwnerHomePage';
import PlaceholderScreen from '../screens/PlaceholderScreen';
import ProfileBlank from '../screens/ProfileBlank';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import VerificationScreen from '../screens/VerificationScreen';

// Import types
import { UserRole } from '../utils/roleStorage';

// Define navigation types
export type RootStackParamList = {
  Splash: undefined;
  RoleSelection: undefined;
  Auth: { selectedRole: UserRole };
  Main: { selectedRole: UserRole };
  ProfileBlank: undefined;
  ChangePassword: undefined;
  Verification: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  BookWalk: undefined;
  MyPets: undefined;
  Schedule: undefined;
  TrackWalker: undefined;
  Payments: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Main Tab Navigator for authenticated users
const MainTabNavigator = ({ selectedRole }: { selectedRole: UserRole | null }) => {
  // Provide a default role if none is provided
  const role = selectedRole || 'owner';
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'BookWalk') {
            iconName = focused ? 'paw' : 'paw-outline';
          } else if (route.name === 'MyPets') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Schedule') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'TrackWalker') {
            iconName = focused ? 'location' : 'location-outline';
          } else if (route.name === 'Payments') {
            iconName = focused ? 'card' : 'card-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#F59E0B',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#FDE68A',
          borderTopWidth: 2,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={PetOwnerHomePage}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen 
        name="BookWalk" 
        component={() => <PlaceholderScreen title="Book a Walk" description="Find the perfect walker for your pet" icon="paw" />}
        options={{ tabBarLabel: 'Book Walk' }}
      />
      <Tab.Screen 
        name="MyPets" 
        component={() => <PlaceholderScreen title="My Pets" description="Manage your pet profiles and preferences" icon="heart" />}
        options={{ tabBarLabel: 'My Pets' }}
      />
      <Tab.Screen 
        name="Schedule" 
        component={() => <PlaceholderScreen title="Schedule" description="View and manage your upcoming walks" icon="calendar" />}
        options={{ tabBarLabel: 'Schedule' }}
      />
      <Tab.Screen 
        name="TrackWalker" 
        component={() => <PlaceholderScreen title="Track Walker" description="Real-time tracking of your pet's walk" icon="location" />}
        options={{ tabBarLabel: 'Track' }}
      />
      <Tab.Screen 
        name="Payments" 
        component={() => <PlaceholderScreen title="Payments" description="Manage your payment methods and history" icon="card" />}
        options={{ tabBarLabel: 'Payments' }}
      />
    </Tab.Navigator>
  );
};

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
        component={({ route }) => {
          const routeSelectedRole = route.params?.selectedRole;
          const finalSelectedRole = routeSelectedRole || selectedRole || 'owner';
          return <MainTabNavigator selectedRole={finalSelectedRole} />;
        }}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="ProfileBlank" 
        component={ProfileBlank}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="ChangePassword" 
        component={ChangePasswordScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Verification" 
        component={VerificationScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
