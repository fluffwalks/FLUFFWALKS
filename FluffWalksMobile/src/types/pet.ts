export interface PetPhoto {
  id: string;
  uri: string;
  isPrimary: boolean;
  createdAt: Date;
  description?: string;
}

export interface VaccinationRecord {
  id: string;
  name: string;
  date: Date;
  expiryDate: Date;
  administeredBy: string;
  certificateUri?: string;
  isRequired: boolean;
}

export interface HealthCertificate {
  id: string;
  type: 'VACCINATION' | 'HEALTH_CHECK' | 'BEHAVIOR_ASSESSMENT' | 'TRAINING';
  title: string;
  description: string;
  issueDate: Date;
  expiryDate?: Date;
  issuedBy: string;
  certificateUri?: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  notes?: string;
}

export interface PhysicalIdentification {
  microchipNumber?: string;
  microchipCompany?: string;
  tattooLocation?: string;
  tattooDescription?: string;
  distinctiveMarkings: string[];
  collarColor?: string;
  collarSize?: string;
  idTagNumber?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phoneNumber: string;
  email?: string;
  isPrimary: boolean;
}

export interface HealthInfo {
  vaccinations: VaccinationRecord[];
  healthCertificates: HealthCertificate[];
  medicalConditions: string[];
  medications: string[];
  allergies: string[];
  lastVetVisit: Date;
  vetClinic: string;
  vetPhone: string;
  emergencyVet?: string;
  emergencyVetPhone?: string;
}

export interface WalkingPreferences {
  duration: number; // in minutes
  pace: 'SLOW' | 'MODERATE' | 'FAST';
  energyLevel: number; // 1-5 scale
  socialBehavior: 'FRIENDLY' | 'CAUTIOUS' | 'AGGRESSIVE' | 'NEUTRAL';
  specialNeeds: string[];
  preferredTerrain: 'PAVEMENT' | 'TRAIL' | 'PARK' | 'BEACH' | 'ANY';
  weatherPreferences: 'SUNNY' | 'CLOUDY' | 'RAINY' | 'ANY';
}

export interface PetVerification {
  verificationStatus: 'PENDING' | 'IN_PROGRESS' | 'VERIFIED' | 'REJECTED';
  verificationDate?: Date;
  verifiedBy?: string;
  verificationNotes?: string;
  requiredDocuments: string[];
  completedDocuments: string[];
  nextVerificationDate?: Date;
}

export interface Pet {
  id: string;
  name: string;
  breed: string;
  age: number; // in months
  size: 'SMALL' | 'MEDIUM' | 'LARGE';
  gender: 'MALE' | 'FEMALE';
  photos: PetPhoto[];
  physicalIdentification: PhysicalIdentification;
  healthInfo: HealthInfo;
  preferences: WalkingPreferences;
  emergencyContacts: EmergencyContact[];
  specialInstructions: string;
  verification: PetVerification;
  createdAt: Date;
  updatedAt: Date;
}

export interface PetFormData {
  id: string;
  name: string;
  breed: string;
  age: number;
  size: 'SMALL' | 'MEDIUM' | 'LARGE';
  gender: 'MALE' | 'FEMALE';
  photos: PetPhoto[];
  physicalIdentification: PhysicalIdentification;
  healthInfo: HealthInfo;
  preferences: WalkingPreferences;
  emergencyContacts: EmergencyContact[];
  specialInstructions: string;
  verification: PetVerification;
  createdAt: Date;
  updatedAt: Date;
}
