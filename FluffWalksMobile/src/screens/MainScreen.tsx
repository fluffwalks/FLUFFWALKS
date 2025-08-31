import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import PetOwnerHomePage from './PetOwnerHomePage';
import PlaceholderScreen from './PlaceholderScreen';
import PetListScreen from './PetListScreen';
import { UserRole } from '../utils/roleStorage';
import roleStorage from '../utils/roleStorage';

const Tab = createBottomTabNavigator();

interface MainScreenProps {
  route: any;
}

const MainScreen: React.FC<MainScreenProps> = ({ route }) => {
  // Get the selectedRole from route params or fall back to stored role
  const [selectedRole, setSelectedRole] = React.useState<UserRole>('owner');
  const [isLoading, setIsLoading] = React.useState(true);
  
  React.useEffect(() => {
    const getRole = async () => {
      try {
        setIsLoading(true);
        const storedRole = await roleStorage.getRole();
        if (storedRole) {
          setSelectedRole(storedRole);
        }
      } catch (error) {
        console.error('Error getting stored role:', error);
        // Fall back to default role
        setSelectedRole('owner');
      } finally {
        setIsLoading(false);
      }
    };
    
    // Use route params if available, otherwise get from storage
    if (route.params?.selectedRole) {
      setSelectedRole(route.params.selectedRole);
      setIsLoading(false);
    } else {
      getRole();
    }
  }, [route.params?.selectedRole]);

  // Show loading state while determining role
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FEFCE8' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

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
        component={PlaceholderScreen}
        options={{ tabBarLabel: 'Book Walk' }}
        initialParams={{ title: "Book a Walk", description: "Find the perfect walker for your pet", icon: "paw" }}
      />
      <Tab.Screen 
        name="MyPets" 
        component={PetListScreen}
        options={{ tabBarLabel: 'My Pets' }}
      />
      <Tab.Screen 
        name="Schedule" 
        component={PlaceholderScreen}
        options={{ tabBarLabel: 'Schedule' }}
        initialParams={{ title: "Schedule", description: "View and manage your upcoming walks", icon: "calendar" }}
      />
      <Tab.Screen 
        name="TrackWalker" 
        component={PlaceholderScreen}
        options={{ tabBarLabel: 'Track' }}
        initialParams={{ title: "Track Walker", description: "Real-time tracking of your pet's walk", icon: "location" }}
      />
      <Tab.Screen 
        name="Payments" 
        component={PlaceholderScreen}
        options={{ tabBarLabel: 'Payments' }}
        initialParams={{ title: "Payments", description: "Manage your payment methods and history", icon: "card" }}
      />
    </Tab.Navigator>
  );
};

export default MainScreen;
