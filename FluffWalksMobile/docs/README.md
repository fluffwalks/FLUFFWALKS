# FluffWalks - Pet Walking Service App

## 📱 Project Overview

FluffWalks is a React Native mobile application that connects pet owners with professional pet walkers. The app provides instant booking, live tracking, and real-time communication features for a seamless pet care experience.

## 🏗️ Project Architecture

- **Frontend**: React Native with Expo
- **Backend**: Spring Boot with Java
- **Database**: PostgreSQL
- **Authentication**: Custom implementation with role-based access
- **State Management**: React Hooks with AsyncStorage for persistence

## 📁 Project Structure

```
FluffWalks/
├── FluffWalksMobile/          # React Native Mobile App
│   ├── src/
│   │   ├── components/ui/     # UI Components
│   │   ├── utils/             # Utility Functions
│   │   └── styles/            # Global Styles
│   ├── assets/                # Images, Animations, etc.
│   └── App.tsx               # Main App Component
├── fluffwalks-backend/        # Spring Boot Backend
│   ├── src/main/java/
│   │   └── com/fluffwalks/backend/
│   │       ├── features/      # Feature modules
│   │       └── config/        # Configuration classes
│   └── src/main/resources/    # Configuration files
└── docs/                      # Documentation (This folder)
```

## 🚀 Quick Start

1. **Mobile App Setup**: [Mobile Setup Guide](./mobile-setup.md)
2. **Backend Setup**: [Backend Setup Guide](./backend-setup.md)
3. **API Documentation**: [API Reference](./api-reference.md)
4. **Feature Documentation**: [Features Overview](./features-overview.md)

## 🎯 Current Features

### ✅ Implemented
- **Splash Screen**: Animated Lottie dog animation with warm color palette
- **Role Selection**: Choose between Pet Owner and Pet Walker
- **Authentication**: Login/Register with form validation
- **Role Persistence**: User roles saved locally using AsyncStorage
- **Backend APIs**: Basic REST controllers for core entities
- **Database Setup**: PostgreSQL configuration with JPA entities

### 🚧 In Progress
- **User Management**: Complete authentication flow
- **Pet Management**: CRUD operations for pets
- **Walk Scheduling**: Booking and management system
- **Payment Integration**: Payment processing and history

### 📋 Planned
- **Live Tracking**: Real-time location sharing
- **Chat System**: In-app messaging between users
- **Instant Booking**: Quick walk scheduling
- **Rating System**: User reviews and ratings

## 🎨 Design System

The app uses a consistent warm color palette inspired by pet-friendly colors:
- **Primary**: Warm yellows (#F59E0B, #FBBF24)
- **Secondary**: Orange accents (#F97316, #FB923C)
- **Background**: Cream (#FEFCE8)
- **Text**: Dark grays (#1F2937, #4B5563)

## 🔧 Development Tools

- **Expo CLI**: For React Native development
- **Expo Go**: For testing on physical devices
- **Android Studio**: For Android emulator
- **PostgreSQL**: Database management
- **Spring Boot**: Backend development

## 📚 Documentation Index

- [Mobile Setup Guide](./mobile-setup.md) - Complete setup for React Native app
- [Backend Setup Guide](./backend-setup.md) - Spring Boot and database setup
- [API Reference](./api-reference.md) - Backend API endpoints and usage
- [Features Overview](./features-overview.md) - Detailed feature descriptions
- [Development Guidelines](./development-guidelines.md) - Coding standards and best practices

## 🤝 Contributing

Please read the [Development Guidelines](./development-guidelines.md) before contributing to the project.

## 📞 Support

For questions or issues:
1. Check the documentation first
2. Review existing issues
3. Create a new issue with detailed information

---

**Last Updated**: December 2024  
**Version**: 1.0.0-alpha
