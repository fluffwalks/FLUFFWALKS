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

# Install development dependencies
npm install --save-dev @types/react @types/react-native
```

### 4. Environment Setup

Create a `.env` file in the root directory (if needed):

```bash
# .env
EXPO_PUBLIC_API_URL=http://localhost:8080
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
2. **Scan the QR code** displayed in your terminal
3. **App will load** on your device automatically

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

## 🏗️ Project Structure

```
FluffWalksMobile/
├── src/
│   ├── components/
│   │   └── ui/                 # UI Components
│   │       ├── FluffWalksSplash.tsx
│   │       ├── RoleSelectionScreen.tsx
│   │       └── AuthScreen.tsx
│   ├── utils/                   # Utility Functions
│   │   └── roleStorage.ts      # Role persistence
│   └── styles/                  # Global Styles
│       └── colors.ts           # Color palette
├── assets/                      # Static Assets
│   └── SplashScreenDog.json    # Lottie animation
├── App.tsx                     # Main App Component
├── package.json                # Dependencies
└── app.json                    # Expo Configuration
```

## 🎨 Key Components

### 1. App.tsx
- Main application entry point
- Manages app state and navigation flow
- Handles role persistence and authentication flow

### 2. FluffWalksSplash.tsx
- Animated splash screen with Lottie
- Warm color palette with decorative elements
- Smooth transitions and animations

### 3. RoleSelectionScreen.tsx
- User role selection (Pet Owner/Walker)
- Enhanced UI with background decorations
- Responsive design for all screen sizes

### 4. AuthScreen.tsx
- Complete authentication system
- Login/Register toggle
- Form validation and real-time feedback
- Social login options

## 🔧 Configuration

### Expo Configuration (app.json)

```json
{
  "expo": {
    "name": "FluffWalks",
    "slug": "fluffwalks-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FEFCE8"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FEFCE8"
      }
    }
  }
}
```

### Metro Configuration

The app uses default Metro configuration. If you need to customize:

```javascript
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;
```

## 🎭 Available Scripts

```bash
# Start development server
npm start

# Start Android emulator
npm run android

# Start iOS simulator
npm run ios

# Build for production
npm run build

# Eject from Expo (if needed)
npm run eject
```

## 🧪 Testing

### Unit Testing
```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

### E2E Testing
```bash
# Install Detox (if using)
npm install -g detox-cli

# Run E2E tests
detox test
```

## 📱 Device Testing

### Android
- **Minimum SDK**: API 21 (Android 5.0)
- **Target SDK**: API 33 (Android 13)
- **Tested on**: Android 8.0+

### iOS
- **Minimum Version**: iOS 12.0
- **Target Version**: iOS 16.0
- **Tested on**: iOS 14.0+

## 🚨 Common Issues & Solutions

### Issue: Metro bundler not starting
**Solution**: Clear Metro cache
```bash
npx expo start --clear
```

### Issue: App crashes on startup
**Solution**: Check dependencies and clear cache
```bash
rm -rf node_modules
npm install
npx expo start --clear
```

### Issue: Lottie animations not working
**Solution**: Ensure Lottie files are in assets folder
```bash
# Check if file exists
ls assets/SplashScreenDog.json
```

### Issue: AsyncStorage not working
**Solution**: Ensure package is properly installed
```bash
npx expo install @react-native-async-storage/async-storage
```

## 🔄 Development Workflow

1. **Start development server**: `npm start`
2. **Make code changes** in your editor
3. **Save files** - app will reload automatically
4. **Test on device** using Expo Go or emulator
5. **Debug issues** using React Native Debugger or console logs

## 📚 Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Expo Go App](https://expo.dev/client)
- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)

## 🆘 Getting Help

If you encounter issues:

1. **Check this documentation** first
2. **Search existing issues** in the repository
3. **Create a new issue** with:
   - Error message
   - Steps to reproduce
   - Device/OS information
   - Screenshots if applicable

---

**Next Steps**: After setting up the mobile app, proceed to the [Backend Setup Guide](./backend-setup.md) to configure the Spring Boot backend.
