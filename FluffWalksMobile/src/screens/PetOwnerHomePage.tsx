import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import apiService from '../services/api';
import roleStorage from '../utils/roleStorage';
import { RootStackParamList } from '../navigation/AppNavigator';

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
};

type HomePageNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const FluffWalksHomePage = () => {
  const navigation = useNavigation<HomePageNavigationProp>();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState(3);
  const [activeWalk, setActiveWalk] = useState(true);
  const [currentTip, setCurrentTip] = useState(0);

  // Mock user data
  const user = {
    firstName: 'Sarah',
    avatar: 'S',
    totalWalks: 47,
    pets: 2,
    upcomingWalks: 1
  };

  // Mock recent activity data
  const recentActivity = [
    {
      id: 1,
      walkerName: 'Mike Johnson',
      walkerAvatar: 'M',
      date: 'Today, 2:30 PM',
      duration: '30 mins',
      status: 'completed',
      rating: 5,
      petName: 'Luna'
    },
    {
      id: 2,
      walkerName: 'Emma Davis',
      walkerAvatar: 'E',
      date: 'Yesterday, 4:00 PM',
      duration: '45 mins',
      status: 'completed',
      rating: 4,
      petName: 'Max'
    },
    {
      id: 3,
      walkerName: 'David Wilson',
      walkerAvatar: 'D',
      date: 'Tomorrow, 10:00 AM',
      duration: '30 mins',
      status: 'scheduled',
      petName: 'Luna'
    }
  ];

  const tips = [
    "Book early for weekend walks! 📅",
    "Don't forget to rate your walker! ⭐",
    "Update your pet's preferences for better matches! 🐕",
    "Check the weather before scheduling walks! 🌤️"
  ];

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const tipTimer = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 5000);

    return () => {
      clearInterval(timer);
      clearInterval(tipTimer);
    };
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleNotificationPress = () => {
    setNotifications(0);
  };

  const handleBookWalk = () => {
    // Navigate to book walk screen
    navigation.navigate('BookWalk' as never);
  };

  const handleMyPets = () => {
    // Navigate to my pets screen
    navigation.navigate('MyPets' as never);
  };

  const handleSchedule = () => {
    // Navigate to schedule screen
    navigation.navigate('Schedule' as never);
  };

  const handleTrackWalker = () => {
    // Navigate to track walker screen
    navigation.navigate('TrackWalker' as never);
  };

  const handlePayments = () => {
    // Navigate to payments screen
    navigation.navigate('Payments' as never);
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

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Ionicons
        key={i}
        name={i < rating ? 'star' : 'star-outline'}
        size={12}
        color={i < rating ? '#FBBF24' : '#D1D5DB'}
        style={{ marginRight: 1 }}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      {/* Background Decorative Elements */}
      <View style={[styles.decorativeCircle1, { backgroundColor: colors.primaryAccent }]} />
      <View style={[styles.decorativeCircle2, { backgroundColor: colors.secondaryAccent }]} />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={[styles.header, { backgroundColor: colors.cardBackground }]}>
          <View style={styles.headerContent}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <View style={[styles.logoIcon, { backgroundColor: colors.primaryAccent }]}>
                <Text style={styles.logoText}>🐾</Text>
              </View>
              <Text style={[styles.logoText, { color: colors.textPrimary }]}>FluffWalks</Text>
            </View>

            {/* Right Section */}
            <View style={styles.headerRight}>
              {/* Notification Bell */}
              <TouchableOpacity onPress={handleNotificationPress} style={styles.notificationButton}>
                <Ionicons name="notifications" size={24} color={colors.textSecondary} />
                {notifications > 0 && (
                  <View style={[styles.notificationBadge, { backgroundColor: colors.error }]}>
                    <Text style={styles.notificationText}>{notifications}</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* User Avatar - Profile Button */}
              <TouchableOpacity 
                style={[styles.userAvatar, { backgroundColor: colors.secondaryAccent }]}
                onPress={() => navigation.navigate('Profile')}
              >
                <Text style={styles.userAvatarText}>{user.avatar}</Text>
                <View style={styles.profileIconOverlay}>
                  <Ionicons name="person" size={12} color={colors.white} />
                </View>
              </TouchableOpacity>

              {/* Menu */}
              <TouchableOpacity style={styles.menuButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={[styles.greetingText, { color: colors.textPrimary }]}>
            {getGreeting()}, {user.firstName}! 🐕
          </Text>
          <Text style={[styles.subtitleText, { color: colors.textSecondary }]}>
            {user.upcomingWalks > 0 
              ? `You have ${user.upcomingWalks} upcoming walk${user.upcomingWalks > 1 ? 's' : ''}`
              : 'Ready for your next adventure?'
            }
          </Text>

          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.borderYellow }]}>
              <Text style={[styles.statNumber, { color: colors.primaryAccent }]}>{user.totalWalks}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Walks</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.borderOrange }]}>
              <Text style={[styles.statNumber, { color: colors.secondaryAccent }]}>{user.pets}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>My Pets</Text>
            </View>
          </View>
        </View>

        {/* Main Action Cards */}
        <View style={styles.actionSection}>
          {/* Primary Action */}
          <TouchableOpacity 
            style={[styles.primaryActionButton, { backgroundColor: colors.primaryAccent }]}
            onPress={handleBookWalk}
          >
            <View style={styles.primaryActionContent}>
              <Text style={styles.primaryActionIcon}>🐾</Text>
              <Text style={styles.primaryActionText}>Book a Walk</Text>
            </View>
            <Text style={styles.primaryActionSubtext}>Find the perfect walker for your pet</Text>
          </TouchableOpacity>

          {/* Secondary Action Grid */}
          <View style={styles.actionGrid}>
            {[
              { icon: 'paw', title: 'My Pets', subtitle: `${user.pets} pets`, color: colors.success, onPress: handleMyPets },
              { icon: 'calendar', title: 'Schedule', subtitle: 'Next: Today 5PM', color: colors.warning, onPress: handleSchedule },
              { icon: 'location', title: 'Track Walker', subtitle: activeWalk ? 'Active walk' : 'No active walk', color: activeWalk ? colors.success : colors.textMuted, onPress: handleTrackWalker },
              { icon: 'card', title: 'Payments', subtitle: 'View history', color: colors.secondaryAccent, onPress: handlePayments }
            ].map((card, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.actionCard, { backgroundColor: colors.cardBackground, borderColor: colors.borderYellow }]}
                onPress={card.onPress}
              >
                <Ionicons name={card.icon as any} size={24} color={card.color} style={styles.actionCardIcon} />
                <View style={styles.actionCardContent}>
                  <Text style={[styles.actionCardTitle, { color: colors.textPrimary }]}>{card.title}</Text>
                  <Text style={[styles.actionCardSubtitle, { color: colors.textMuted }]}>{card.subtitle}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Activity</Text>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={[styles.viewAllText, { color: colors.primaryAccent }]}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primaryAccent} />
            </TouchableOpacity>
          </View>

          <View style={styles.activityList}>
            {recentActivity.slice(0, 2).map((activity, index) => (
              <View
                key={activity.id}
                style={[styles.activityCard, { backgroundColor: colors.cardBackground, borderColor: colors.borderYellow }]}
              >
                <View style={styles.activityContent}>
                  <View style={styles.activityLeft}>
                    <View style={[styles.walkerAvatar, { backgroundColor: colors.secondaryAccent }]}>
                      <Text style={styles.walkerAvatarText}>{activity.walkerAvatar}</Text>
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={[styles.walkerName, { color: colors.textPrimary }]}>
                        {activity.walkerName}
                      </Text>
                      <Text style={[styles.activityDetails, { color: colors.textMuted }]}>
                        {activity.petName} • {activity.date}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.activityRight}>
                    <View style={[
                      styles.statusBadge,
                      { 
                        backgroundColor: activity.status === 'completed' ? '#D1FAE5' : 
                                        activity.status === 'scheduled' ? '#FEF3C7' : '#DBEAFE'
                      }
                    ]}>
                      <Text style={[
                        styles.statusText,
                        { 
                          color: activity.status === 'completed' ? '#065F46' : 
                                  activity.status === 'scheduled' ? '#92400E' : '#1E40AF'
                        }
                      ]}>
                        {activity.status}
                      </Text>
                    </View>
                    {activity.status === 'completed' && activity.rating && (
                      <View style={styles.ratingContainer}>
                        {renderStars(activity.rating)}
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Tips Section */}
        <View style={styles.tipsSection}>
          <View style={[styles.tipsCard, { backgroundColor: colors.cardBackground, borderColor: colors.borderOrange }]}>
            <View style={styles.tipsContent}>
              <View style={[styles.tipsIcon, { backgroundColor: colors.secondaryAccent }]}>
                <Text style={styles.tipsIconText}>💡</Text>
              </View>
              <View style={styles.tipsTextContainer}>
                <Text style={[styles.tipsTitle, { color: colors.textPrimary }]}>Quick Tip</Text>
                <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
                  {tips[currentTip]}
                </Text>
              </View>
            </View>
            
            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={[styles.progressLabel, { color: colors.textMuted }]}>Pet Care Journey</Text>
                <Text style={[styles.progressPercentage, { color: colors.textMuted }]}>78%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { backgroundColor: colors.primaryAccent, width: '78%' }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 128,
    height: 128,
    borderRadius: 64,
    opacity: 0.3,
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: 80,
    left: -20,
    width: 96,
    height: 96,
    borderRadius: 48,
    opacity: 0.2,
  },
  header: {
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationButton: {
    padding: 8,
    marginRight: 16,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    position: 'relative',
  },
  userAvatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileIconOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: colors.primaryAccent,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  menuButton: {
    padding: 8,
  },
  welcomeSection: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 18,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  actionSection: {
    paddingHorizontal: 24,
  },
  primaryActionButton: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  primaryActionIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  primaryActionText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  primaryActionSubtext: {
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: (width - 72) / 2,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  actionCardIcon: {
    marginBottom: 8,
  },
  actionCardContent: {
    alignItems: 'flex-start',
  },
  actionCardTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionCardSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  activitySection: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  },
  activityList: {
    gap: 12,
  },
  activityCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  activityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  walkerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  walkerAvatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  activityInfo: {
    flex: 1,
  },
  walkerName: {
    fontSize: 14,
    fontWeight: '600',
  },
  activityDetails: {
    fontSize: 12,
    marginTop: 2,
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  ratingContainer: {
    flexDirection: 'row',
    marginTop: 4,
  },
  tipsSection: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  tipsCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  tipsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipsIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tipsIconText: {
    fontSize: 16,
  },
  tipsTextContainer: {
    flex: 1,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  tipsText: {
    fontSize: 14,
  },
  progressContainer: {
    marginTop: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 12,
  },
  progressPercentage: {
    fontSize: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  bottomSpacing: {
    height: 24,
  },
});

export default FluffWalksHomePage;
