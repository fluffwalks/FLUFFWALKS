import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, getApiConfig } from '../config/api';

// Token storage keys
const ACCESS_TOKEN_KEY = '@FluffWalks:accessToken';
const REFRESH_TOKEN_KEY = '@FluffWalks:refreshToken';
const USER_INFO_KEY = '@FluffWalks:userInfo';

export interface UserInfo {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phoneNumber?: string;
  profileImageUrl?: string;
  isEmailVerified: boolean;
  location?: string;
  gender?: string;
  aadharNumber?: string;
  adminApprovalStatus?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserInfo;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  role: string;
  phoneNumber?: string;
}

export interface UpdateProfileRequest {
  phoneNumber?: string;
  gender?: string;
  address?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AadharVerificationRequest {
  aadharNumber: string;
  fileData?: string; // Base64 encoded file data
}

class ApiService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.loadTokens();
  }

  private async loadTokens() {
    try {
      this.accessToken = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
      this.refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error loading tokens:', error);
    }
  }

  private async saveTokens(accessToken: string, refreshToken: string) {
    try {
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
    } catch (error) {
      console.error('Error saving tokens:', error);
    }
  }

  private async clearTokens() {
    try {
      await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
      await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
      await AsyncStorage.removeItem(USER_INFO_KEY);
      this.accessToken = null;
      this.refreshToken = null;
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  private getHeaders(includeAuth: boolean = true): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (includeAuth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    includeAuth: boolean = true
  ): Promise<T> {
    const config = getApiConfig();
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = this.getHeaders(includeAuth);

    const requestConfig: RequestInit = {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    };

    // Add timeout using AbortController
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.timeout);
    requestConfig.signal = controller.signal;

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= config.retryAttempts; attempt++) {
      try {
        const response = await fetch(url, requestConfig);
        clearTimeout(timeoutId);

        if (response.status === 401 && includeAuth) {
          // Token expired, try to refresh
          const refreshed = await this.refreshAccessToken();
          if (refreshed) {
            // Retry the request with new token
            const newHeaders = this.getHeaders(true);
            const retryConfig: RequestInit = {
              ...options,
              headers: {
                ...newHeaders,
                ...options.headers,
              },
              signal: controller.signal,
            };
            const retryResponse = await fetch(url, retryConfig);
            return this.handleResponse<T>(retryResponse);
          }
        }

        return this.handleResponse<T>(response);
      } catch (error) {
        lastError = error as Error;
        console.warn(`API request attempt ${attempt} failed:`, error);
        
        if (attempt < config.retryAttempts) {
          // Wait before retrying (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    clearTimeout(timeoutId);
    console.error('All API request attempts failed:', lastError);
    throw new Error('Network request failed');
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.log('Error response data:', errorData);
      
      // Handle structured error response from backend
      let errorMessage = `HTTP ${response.status}`;
      
      if (errorData.message) {
        errorMessage = errorData.message;
      } else if (errorData.error) {
        errorMessage = errorData.error;
      } else if (errorData.errors) {
        errorMessage = errorData.errors;
      }
      
      // If it's a validation error with details, extract the first validation error
      if (errorData.details && typeof errorData.details === 'object') {
        const details = errorData.details as Record<string, any>;
        const firstError = Object.values(details)[0];
        if (firstError) {
          errorMessage = String(firstError);
        }
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  }

  private async refreshAccessToken(): Promise<boolean> {
    if (!this.refreshToken) {
      return false;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (response.ok) {
        const data: AuthResponse = await response.json();
        await this.saveTokens(data.accessToken, data.refreshToken);
        return true;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
    }

    // Refresh failed, clear tokens
    await this.clearTokens();
    return false;
  }

  // Authentication methods
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.makeRequest<AuthResponse>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      },
      false
    );

    await this.saveTokens(response.accessToken, response.refreshToken);
    await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(response.user));

    return response;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await this.makeRequest<AuthResponse>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(userData),
      },
      false
    );

    await this.saveTokens(response.accessToken, response.refreshToken);
    await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(response.user));

    return response;
  }

  async logout(): Promise<void> {
    try {
      await this.makeRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      await this.clearTokens();
    }
  }

  async getCurrentUser(): Promise<UserInfo | null> {
    try {
      // Fetch profile from dedicated endpoint
      const profile = await this.makeRequest<UserInfo>('/profile/me');
      await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(profile));
      return profile;
    } catch (error) {
      console.error('Failed to get current user:', error);
    }
    
    return null;
  }

  async updateProfile(profileData: UpdateProfileRequest): Promise<UserInfo> {
    const response = await this.makeRequest<UserInfo>(
      '/profile/me',
      {
        method: 'PUT',
        body: JSON.stringify(profileData),
      }
    );

    await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(profileData));
    return response;
  }

  async changePassword(passwordData: ChangePasswordRequest): Promise<void> {
    console.log('Sending change password request:', passwordData);
    console.log('Request body JSON:', JSON.stringify(passwordData));
    
    const requestBody = JSON.stringify(passwordData);
    console.log('Request body length:', requestBody.length);
    console.log('Request body type:', typeof requestBody);
    
    await this.makeRequest<void>(
      '/auth/change-password',
      {
        method: 'POST',
        body: requestBody,
      }
    );
  }

  async verifyAadhar(aadharData: AadharVerificationRequest): Promise<void> {
    console.log('Sending Aadhar verification request:', { 
      aadharNumber: aadharData.aadharNumber ? '***' : 'null',
      fileData: aadharData.fileData ? '***' : 'null'
    });
    
    const requestBody = JSON.stringify(aadharData);
    console.log('Request body length:', requestBody.length);
    console.log('Request body type:', typeof requestBody);
    
    await this.makeRequest<void>(
      '/auth/verify-aadhar',
      {
        method: 'POST',
        body: requestBody,
      }
    );
  }

  async isAuthenticated(): Promise<boolean> {
    return this.accessToken !== null;
  }

  // Generic API methods
  async get<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiService = new ApiService();
export default apiService;
