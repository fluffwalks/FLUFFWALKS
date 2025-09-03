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
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  gender: string;
  adminApprovalStatus: string;
  verificationStatus?: string;
  role: string;
}

export interface UserProfileUpdateRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  gender?: string;
}

export interface VerificationSubmissionRequest {
  aadharNumber: string;
  documentPath?: string;
}

export interface VerificationStatusResponse {
  verificationStatus: string;
  aadharNumber?: string;
  submittedAt?: string;
  approvedAt?: string;
  canSubmit: boolean;
}

export interface VerificationSubmissionResponse {
  message: string;
  success: boolean;
}

export interface PasswordChangeEmailRequest {
  email: string;
}

export interface OtpVerificationRequest {
  email: string;
  otp: string;
}

export interface PasswordChangeRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface PasswordChangeResponse {
  message: string;
  success: boolean;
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

// Pet interfaces
export interface Pet {
  id: string;
  name: string;
  breed: string;
  age: number;
  size: 'SMALL' | 'MEDIUM' | 'LARGE';
  gender: 'MALE' | 'FEMALE' | 'UNKNOWN';
  photos: PetPhoto[];
  healthInfo: PetHealthInfo;
  preferences: PetPreferences;
  emergencyContacts: EmergencyContact[];
  specialInstructions: string;
  verification: PetVerification;
  createdAt: Date;
  updatedAt: Date;
}

export interface PetPhoto {
  id: string;
  url: string;
  description?: string;
  isPrimary: boolean;
  storagePath: string;
  fileSize: number;
  dimensions: { width: number; height: number };
  uploadedAt: Date;
}

export interface PetHealthInfo {
  vaccinations: VaccinationRecord[];
  medicalConditions: string[];
  medications: string[];
  allergies: string[];
  lastVetVisit?: Date;
  vetClinic?: string;
  vetPhone?: string;
  emergencyVet?: string;
  emergencyVetPhone?: string;
  healthCertificates: HealthCertificate[];
  notes?: string;
}

export interface VaccinationRecord {
  id: string;
  name: string;
  dateGiven: Date;
  expiryDate: Date;
  administeredBy: string;
  certificateUrl?: string;
  isRequired: boolean;
  batchNumber?: string;
  notes?: string;
}

export interface HealthCertificate {
  id: string;
  type: string;
  title: string;
  issuedBy: string;
  issueDate: Date;
  expiryDate?: Date;
  certificateUrl?: string;
  notes?: string;
}

export interface PetPreferences {
  walking: WalkingPreferences;
  feeding?: any;
  grooming?: any;
  training?: any;
}

export interface WalkingPreferences {
  durationMinutes: number;
  pace: string;
  energyLevel: number;
  socialBehavior: string;
  specialNeeds: string[];
  preferredTerrain: string[];
  weatherPreferences: string[];
  avoidOtherDogs: boolean;
  leashRequired: boolean;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  address?: string;
  isPrimary: boolean;
}

export interface PetVerification {
  verificationStatus: 'PENDING' | 'IN_PROGRESS' | 'VERIFIED' | 'REJECTED';
  submittedAt: Date;
  requiredDocuments: string[];
  completedDocuments: string[];
  pendingDocuments: string[];
  verificationHistory: VerificationHistory[];
}

export interface VerificationHistory {
  action: string;
  date: Date;
  notes: string;
  performedBy: string;
}

export interface CreatePetRequest {
  name: string;
  breed: string;
  size: 'SMALL' | 'MEDIUM' | 'LARGE';
  gender: 'MALE' | 'FEMALE' | 'UNKNOWN';
  ageInMonths: number;
  description?: string;
  specialInstructions?: string;
  photos?: any[];
  healthInfo?: any;
  preferences?: any;
  emergencyContacts?: any[];
  physicalIdentification?: any;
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

    console.log('API Request Details:', {
      url,
      method: options.method || 'GET',
      headers,
      includeAuth,
      hasAccessToken: !!this.accessToken
    });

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
      throw new Error(errorData.message || `HTTP ${response.status}`);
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
      const response = await this.makeRequest<{ username: string; authenticated: boolean }>(
        '/auth/me'
      );
      
      if (response.authenticated) {
        const userInfo = await AsyncStorage.getItem(USER_INFO_KEY);
        return userInfo ? JSON.parse(userInfo) : null;
      }
    } catch (error) {
      console.error('Failed to get current user:', error);
    }
    
    return null;
  }

  async getUserProfile(): Promise<UserProfile> {
    return this.makeRequest<UserProfile>('/users/profile');
  }

  async updateUserProfile(profileData: UserProfileUpdateRequest): Promise<UserProfile> {
    return this.makeRequest<UserProfile>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async getVerificationStatus(): Promise<VerificationStatusResponse> {
    return this.makeRequest<VerificationStatusResponse>('/users/verification/status');
  }

  async submitVerification(verificationData: VerificationSubmissionRequest): Promise<VerificationSubmissionResponse> {
    return this.makeRequest<VerificationSubmissionResponse>('/users/verification/submit', {
      method: 'POST',
      body: JSON.stringify(verificationData),
    });
  }

  async initiatePasswordChange(emailData: PasswordChangeEmailRequest): Promise<PasswordChangeResponse> {
    return this.makeRequest<PasswordChangeResponse>('/users/password/initiate', {
      method: 'POST',
      body: JSON.stringify(emailData),
    });
  }

  async verifyOtpForPasswordChange(otpData: OtpVerificationRequest): Promise<PasswordChangeResponse> {
    return this.makeRequest<PasswordChangeResponse>('/users/password/verify-otp', {
      method: 'POST',
      body: JSON.stringify(otpData),
    });
  }

  async changePassword(passwordData: PasswordChangeRequest): Promise<PasswordChangeResponse> {
    return this.makeRequest<PasswordChangeResponse>('/users/password/change', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  }

  async isAuthenticated(): Promise<boolean> {
    return this.accessToken !== null;
  }

  // Pet management methods
  async getMyPets(): Promise<Pet[]> {
    console.log('Calling getMyPets API endpoint...');
    try {
      const result = await this.makeRequest<Pet[]>('/pets/my-pets');
      console.log('getMyPets API call successful:', result);
      return result;
    } catch (error) {
      console.error('getMyPets API call failed:', error);
      throw error;
    }
  }

  async getPetById(petId: string): Promise<Pet> {
    return this.makeRequest<Pet>(`/pets/${petId}`);
  }

  async createPet(petData: CreatePetRequest): Promise<Pet> {
    return this.makeRequest<Pet>('/pets', {
      method: 'POST',
      body: JSON.stringify(petData),
    });
  }

  async updatePet(petId: string, petData: CreatePetRequest): Promise<Pet> {
    return this.makeRequest<Pet>(`/pets/${petId}`, {
      method: 'PUT',
      body: JSON.stringify(petData),
    });
  }

  async deletePet(petId: string): Promise<void> {
    return this.makeRequest<void>(`/pets/${petId}`, {
      method: 'DELETE',
    });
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



