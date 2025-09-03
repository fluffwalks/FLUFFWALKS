# Mobile App Setup Guide

## 📱 FluffWalks Mobile App Setup

This guide will help you set up the FluffWalks React Native mobile application on your development machine.

## 🎯 Prerequisites

Before starting, ensure you have the following installed:

### Required Software
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Git** - [Download here](https://git-scm.com/)

### Mobile Development Tools
- **Expo CLI** - Install globally: `npm install -g @expo/cli`
- **Expo Go App** - Download on your mobile device from App Store/Play Store

### Optional (Recommended)
- **Android Studio** - For Android emulator testing
- **Xcode** - For iOS development (macOS only)
- **VS Code** - Recommended code editor

## 🚀 Installation Steps

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd FluffWalks/FluffWalksMobile
```

### 2. Install Dependencies

```bash
# Install all required packages
npm install

# Or if using yarn
yarn install
```

### 3. Install Additional Dependencies

The app requires several additional packages for full functionality:

```bash
# Install Expo packages
npx expo install expo-constants expo-status-bar

# Install React Native packages
npx expo install @react-native-async-storage/async-storage
npx expo install react-native-svg
npx expo install lottie-react-native

# Install navigation packages
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context

# Install UI and icon packages
npm install lucide-react-native
npm install react-native-reanimated

# Install development dependencies
npm install --save-dev @types/react @types/react-native

# Photo capture and gallery
npx expo install expo-camera expo-image-picker expo-media-library

# Image processing
npx expo install expo-image-manipulator

# Cloudinary SDK
npm install cloudinary-react-native

# UI enhancements
npm install react-native-image-crop-picker
npm install react-native-fast-image
```

### 4. Environment Setup

#### API Configuration

Edit `src/config/api.ts` to set your backend API URL:

```typescript
// For development on local machine
const devConfig = {
  baseUrl: 'http://192.168.1.5:8080', // Your local IP address
};

// For production
const prodConfig = {
  baseUrl: 'https://your-production-domain.com',
};
```

**Important**: Replace `192.168.1.5` with your actual local IP address for development.

#### Environment Variables (Optional)

Create a `.env` file in the root directory if needed:

```bash
# .env
EXPO_PUBLIC_API_URL=http://192.168.1.5:8080
EXPO_PUBLIC_APP_NAME=FluffWalks
```

## 📱 Running the App

### Development Mode

```bash
# Start the development server
npx expo start

# Or use npm script
npm start
```

### Testing on Physical Device

1. **Install Expo Go** on your mobile device
2. **Ensure your device and computer are on the same network**
3. **Scan the QR code** displayed in your terminal
4. **App will load** on your device automatically

### Testing on Emulator

#### Android Emulator
```bash
# Start Android emulator first, then:
npx expo start --android
```

#### iOS Simulator (macOS only)
```bash
# Start iOS simulator first, then:
npx expo start --ios
```

## 🔐 Authentication Setup

### JWT Token Management

The app includes a complete JWT authentication system:

#### Token Storage

```typescript
// Tokens are automatically stored in AsyncStorage
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_INFO_KEY = 'user_info';
```

#### Automatic Token Inclusion

```typescript
// All API requests automatically include JWT tokens
const headers = await getHeaders(); // Includes Authorization: Bearer <token>
```

### Testing Authentication

1. **Start the backend** (see [Backend Setup Guide](./backend-setup.md))
2. **Open the mobile app**
3. **Navigate to Authentication screen**
4. **Register a new user** or **login with existing credentials**
5. **Verify JWT token is stored** and used in subsequent requests

## 🐕 Pet Management Features

### Available Screens

The app includes the following pet management screens:

- **PetListScreen**: Display user's pets with animations
- **PetFormScreen**: Multi-step form for adding/editing pets
- **PetProfileScreen**: Detailed pet information view
- **PetVerificationScreen**: Pet verification workflow

### Testing Pet Management

1. **Login to the app** with a valid user account
2. **Navigate to Pet Management** tab
3. **Add a new pet** using the multi-step form
4. **View pet details** and verification status
5. **Edit pet information** and preferences
6. **Delete pets** (with confirmation)

## 🎨 UI Components

### Custom Component Library

The app includes a comprehensive UI component library:

#### Color Palette
```typescript
const colors = {
  primary: '#F59E0B',      // Warm yellow
  secondary: '#F97316',     // Orange
  background: '#FEFCE8',    // Cream
  cardBg: '#FFFFFF',        // White
  textPrimary: '#1F2937',   // Dark gray
  textSecondary: '#4B5563', // Medium gray
  success: '#10B981',       // Green
  error: '#EF4444',         // Red
};
```

#### Animation Components
- **Lottie Animations**: Splash screen and loading states
- **React Native Animated**: Smooth transitions and micro-interactions
- **Reanimated**: High-performance animations

### Icon System

The app uses `lucide-react-native` for consistent iconography:

```typescript
import { Plus, Heart, Star, User, Home } from 'lucide-react-native';

// Usage in components
<Plus size={24} color={colors.primary} />
```

## 🧪 Testing

### Manual Testing

1. **Authentication Flow**:
   - Registration with validation
   - Login with error handling
   - JWT token management
   - Automatic token refresh

2. **Pet Management Flow**:
   - Add new pets
   - Edit existing pets
   - Delete pets
   - View pet details
   - Verification workflow

3. **Navigation Flow**:
   - Splash screen → Role selection
   - Authentication → Main app
   - Tab navigation between screens
   - Stack navigation for detailed views

### Debugging

#### Console Logs

The app includes comprehensive logging for debugging:

```typescript
// API requests
console.log('📡 Calling apiService.getMyPets()...');

// State changes
console.log('🔄 Pets state changed:', pets.length, 'pets');

// Rendering
console.log('🎨 Rendering PetListScreen - loading:', loading, 'pets count:', pets.length);
```

#### Network Debugging

Use the Network tab in your browser's developer tools to monitor API requests when testing on physical devices.

## 🚨 Troubleshooting

### Common Issues

#### Expo Go Connection Issues

**Problem**: App won't load on physical device
**Solution**: 
1. Ensure device and computer are on same network
2. Check firewall settings
3. Try using your computer's IP address instead of localhost

#### API Connection Issues

**Problem**: "Network request failed" errors
**Solution**:
1. Verify backend is running
2. Check API base URL in `src/config/api.ts`
3. Ensure correct IP address for your network

#### JWT Token Issues

**Problem**: "Unauthorized" or "Forbidden" errors
**Solution**:
1. Check if user is logged in
2. Verify JWT token is valid
3. Check backend JWT configuration

#### Animation Performance Issues

**Problem**: Animations are choppy or slow
**Solution**:
1. Use `useNativeDriver: true` for transform animations
2. Optimize animation timing and easing
3. Reduce animation complexity on older devices

### Performance Optimization

#### State Management

```typescript
// Use useCallback for expensive functions
const fetchPets = useCallback(async () => {
  // ... fetch logic
}, []);

// Use useMemo for expensive calculations
const filteredPets = useMemo(() => {
  return pets.filter(pet => pet.isActive);
}, [pets]);
```

#### Image Optimization

```typescript
// Use appropriate image sizes
<Image
  source={{ uri: photo.url }}
  style={{ width: 120, height: 120 }}
  resizeMode="cover"
  // Add loading and error states
/>
```

## 🔒 Security Considerations

### Development Security

1. **JWT Tokens**: Never log JWT tokens in production
2. **API Keys**: Use environment variables for sensitive data
3. **Network Security**: Use HTTPS in production
4. **Input Validation**: Validate all user inputs

### Production Security

1. **Certificate Pinning**: Implement SSL certificate pinning
2. **Biometric Authentication**: Add fingerprint/face ID support
3. **App Security**: Implement app-level security measures
4. **Data Encryption**: Encrypt sensitive data at rest

## 📱 Platform-Specific Setup

### Android

#### Permissions

Add required permissions to `app.json`:

```json
{
  "expo": {
    "android": {
      "permissions": [
        "INTERNET",
        "ACCESS_NETWORK_STATE",
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    }
  }
}
```

#### Build Configuration

```bash
# Build Android APK
npx expo build:android

# Build Android App Bundle
npx expo build:android --type app-bundle
```

### iOS

#### Permissions

Add required permissions to `app.json`:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "This app needs camera access to take pet photos",
        "NSPhotoLibraryUsageDescription": "This app needs photo library access to select pet photos"
      }
    }
  }
}
```

#### Build Configuration

```bash
# Build iOS app
npx expo build:ios

# Build for specific device
npx expo build:ios --device
```

## 📚 Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [React Navigation Documentation](https://reactnavigation.org/)
- [Lottie Documentation](https://lottiefiles.com/docs/react-native)
- [Lucide Icons](https://lucide.dev/)

## 🆘 Getting Help

If you encounter issues:

1. **Check this documentation** first
2. **Review console logs** for error details
3. **Verify backend setup** is correct
4. **Check network connectivity** between device and computer
5. **Search existing issues** in the repository
6. **Create a new issue** with:
   - Error message and stack trace
   - Steps to reproduce
   - Device information (OS, Expo Go version)
   - Backend status and configuration

---

**Next Steps**: After setting up the mobile app, test the complete authentication and pet management flow. Then proceed to implement additional features like walk scheduling and payment integration.

**Last Updated**: August 31, 2025  
**Current Version**: 1.0.0-beta (JWT + Pet Management Complete)
