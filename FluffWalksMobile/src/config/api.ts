import { Platform } from 'react-native';

// API Configuration
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
}
  
// Development configuration
const devConfig: ApiConfig = {
  baseUrl: 'http://192.168.1.7:8080', // Removed /api since backend no longer has context path
  timeout: 10000,
  retryAttempts: 3,
};

// Production configuration
const prodConfig: ApiConfig = {
  baseUrl: 'https://your-production-domain.com/api', // Update with your actual domain
  timeout: 15000,
  retryAttempts: 2,
};

// Get configuration based on environment
export const getApiConfig = (): ApiConfig => {
  if (__DEV__) {
    return devConfig;
  }
  return prodConfig;
};

// Helper function to get current IP (for manual updates)
export const getCurrentIP = (): string => {
  // You can run this in your terminal to get your current IP:
  // Windows: ipconfig | findstr "IPv4"
  // Mac/Linux: ifconfig | grep "inet " | grep -v 127.0.0.1
  
  // For now, return the current IP - update this when it changes
  return '192.168.1.5';
};

// Function to update development IP
export const updateDevIP = (newIP: string) => {
  if (__DEV__) {
    console.log(`Updating development IP to: ${newIP}`);
    // In a real app, you might want to store this in AsyncStorage
    // For now, just log it so you know to update the config
  }
};

// Export the base URL for convenience
export const API_BASE_URL = getApiConfig().baseUrl;
