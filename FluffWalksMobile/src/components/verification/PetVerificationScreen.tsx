import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {
  Camera,
  Upload,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Microchip,
  Tag,
  AlertCircle,
  ChevronRight,
} from 'lucide-react-native';
import { colors } from '../../styles/colors';
import { Pet, VaccinationRecord, HealthCertificate, PhysicalIdentification } from '../../types/pet';

const { width: screenWidth } = Dimensions.get('window');

interface PetVerificationScreenProps {
  pet: Pet;
  onSave: (pet: Pet) => void;
  onBack: () => void;
}

const PetVerificationScreen: React.FC<PetVerificationScreenProps> = ({
  pet,
  onSave,
  onBack,
}) => {
  const [verificationData, setVerificationData] = useState(pet.verification);
  const [physicalId, setPhysicalId] = useState(pet.physicalIdentification);
  const [healthInfo, setHealthInfo] = useState(pet.healthInfo);

  const handleSave = () => {
    const updatedPet = {
      ...pet,
      verification: verificationData,
      physicalIdentification: physicalId,
      healthInfo: healthInfo,
    };
    onSave(updatedPet);
  };

  const addVaccination = () => {
    const newVaccination: VaccinationRecord = {
      id: Date.now().toString(),
      name: '',
      date: new Date(),
      expiryDate: new Date(),
      administeredBy: '',
      isRequired: true,
    };
    setHealthInfo({
      ...healthInfo,
      vaccinations: [...healthInfo.vaccinations, newVaccination],
    });
  };

  const updateVaccination = (id: string, field: keyof VaccinationRecord, value: any) => {
    setHealthInfo({
      ...healthInfo,
      vaccinations: healthInfo.vaccinations.map(v => 
        v.id === id ? { ...v, [field]: value } : v
      ),
    });
  };

  const addHealthCertificate = () => {
    const newCertificate: HealthCertificate = {
      id: Date.now().toString(),
      type: 'VACCINATION',
      title: '',
      description: '',
      issueDate: new Date(),
      issuedBy: '',
      verificationStatus: 'PENDING',
    };
    setHealthInfo({
      ...healthInfo,
      healthCertificates: [...healthInfo.healthCertificates, newCertificate],
    });
  };

  const updateHealthCertificate = (id: string, field: keyof HealthCertificate, value: any) => {
    setHealthInfo({
      ...healthInfo,
      healthCertificates: healthInfo.healthCertificates.map(c => 
        c.id === id ? { ...c, [field]: value } : c
      ),
    });
  };

  const getVerificationStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED': return colors.success;
      case 'REJECTED': return colors.error;
      case 'IN_PROGRESS': return colors.warning;
      default: return colors.textTertiary;
    }
  };

  const getVerificationStatusIcon = (status: string) => {
    switch (status) {
      case 'VERIFIED': return <CheckCircle size={20} color={colors.success} />;
      case 'REJECTED': return <XCircle size={20} color={colors.error} />;
      case 'IN_PROGRESS': return <Clock size={20} color={colors.warning} />;
      default: return <Clock size={20} color={colors.textTertiary} />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pet Verification</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Verification Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Status</Text>
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              {getVerificationStatusIcon(verificationData.verificationStatus)}
              <Text style={[styles.statusText, { color: getVerificationStatusColor(verificationData.verificationStatus) }]}>
                {verificationData.verificationStatus.replace('_', ' ')}
              </Text>
            </View>
            {verificationData.verificationDate && (
              <Text style={styles.statusDate}>
                Verified on: {verificationData.verificationDate.toLocaleDateString()}
              </Text>
            )}
            {verificationData.verificationNotes && (
              <Text style={styles.statusNotes}>{verificationData.verificationNotes}</Text>
            )}
          </View>
        </View>

        {/* Physical Identification */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Physical Identification</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Microchip Number</Text>
            <TextInput
              value={physicalId.microchipNumber || ''}
              onChangeText={(text) => setPhysicalId({ ...physicalId, microchipNumber: text })}
              placeholder="Enter microchip number"
              style={styles.textInput}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Microchip Company</Text>
            <TextInput
              value={physicalId.microchipCompany || ''}
              onChangeText={(text) => setPhysicalId({ ...physicalId, microchipCompany: text })}
              placeholder="e.g., HomeAgain, AVID"
              style={styles.textInput}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Distinctive Markings</Text>
            <TextInput
              value={physicalId.distinctiveMarkings.join(', ') || ''}
              onChangeText={(text) => setPhysicalId({ 
                ...physicalId, 
                distinctiveMarkings: text.split(',').map(m => m.trim()).filter(m => m) 
              })}
              placeholder="e.g., White patch on chest, scar on left ear"
              style={styles.textInput}
              multiline
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.inputLabel}>Collar Color</Text>
              <TextInput
                value={physicalId.collarColor || ''}
                onChangeText={(text) => setPhysicalId({ ...physicalId, collarColor: text })}
                placeholder="e.g., Red, Blue"
                style={styles.textInput}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>ID Tag Number</Text>
              <TextInput
                value={physicalId.idTagNumber || ''}
                onChangeText={(text) => setPhysicalId({ ...physicalId, idTagNumber: text })}
                placeholder="Enter tag number"
                style={styles.textInput}
              />
            </View>
          </View>
        </View>

        {/* Vaccinations */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Vaccinations</Text>
            <TouchableOpacity onPress={addVaccination} style={styles.addButton}>
              <Text style={styles.addButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {healthInfo.vaccinations.map((vaccination, index) => (
            <View key={vaccination.id} style={styles.vaccinationCard}>
              <View style={styles.vaccinationHeader}>
                <Text style={styles.vaccinationTitle}>Vaccination {index + 1}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setHealthInfo({
                      ...healthInfo,
                      vaccinations: healthInfo.vaccinations.filter(v => v.id !== vaccination.id)
                    });
                  }}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Vaccine Name *</Text>
                <TextInput
                  value={vaccination.name}
                  onChangeText={(text) => updateVaccination(vaccination.id, 'name', text)}
                  placeholder="e.g., Rabies, DHPP"
                  style={styles.textInput}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.inputLabel}>Date Given</Text>
                  <TextInput
                    value={vaccination.date.toLocaleDateString()}
                    onChangeText={(text) => updateVaccination(vaccination.id, 'date', new Date(text))}
                    placeholder="MM/DD/YYYY"
                    style={styles.textInput}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Expiry Date</Text>
                  <TextInput
                    value={vaccination.expiryDate.toLocaleDateString()}
                    onChangeText={(text) => updateVaccination(vaccination.id, 'expiryDate', new Date(text))}
                    placeholder="MM/DD/YYYY"
                    style={styles.textInput}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Administered By</Text>
                <TextInput
                  value={vaccination.administeredBy}
                  onChangeText={(text) => updateVaccination(vaccination.id, 'administeredBy', text)}
                  placeholder="Veterinarian or clinic name"
                  style={styles.textInput}
                />
              </View>

              <TouchableOpacity style={styles.uploadButton}>
                <Upload size={16} color={colors.primary} />
                <Text style={styles.uploadButtonText}>Upload Certificate</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Health Certificates */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Health Certificates</Text>
            <TouchableOpacity onPress={addHealthCertificate} style={styles.addButton}>
              <Text style={styles.addButtonText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {healthInfo.healthCertificates.map((certificate, index) => (
            <View key={certificate.id} style={styles.certificateCard}>
              <View style={styles.certificateHeader}>
                <Text style={styles.certificateTitle}>Certificate {index + 1}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setHealthInfo({
                      ...healthInfo,
                      healthCertificates: healthInfo.healthCertificates.filter(c => c.id !== certificate.id)
                    });
                  }}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Certificate Type</Text>
                <View style={styles.pickerContainer}>
                  {['VACCINATION', 'HEALTH_CHECK', 'BEHAVIOR_ASSESSMENT', 'TRAINING'].map(type => (
                    <TouchableOpacity
                      key={type}
                      onPress={() => updateHealthCertificate(certificate.id, 'type', type)}
                      style={[
                        styles.pickerOption,
                        certificate.type === type && styles.pickerOptionSelected
                      ]}
                    >
                      <Text style={[
                        styles.pickerOptionText,
                        certificate.type === type && styles.pickerOptionTextSelected
                      ]}>
                        {type.replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Title</Text>
                <TextInput
                  value={certificate.title}
                  onChangeText={(text) => updateHealthCertificate(certificate.id, 'title', text)}
                  placeholder="Certificate title"
                  style={styles.textInput}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Issued By</Text>
                <TextInput
                  value={certificate.issuedBy}
                  onChangeText={(text) => updateHealthCertificate(certificate.id, 'issuedBy', text)}
                  placeholder="Issuing organization"
                  style={styles.textInput}
                />
              </View>

              <TouchableOpacity style={styles.uploadButton}>
                <FileText size={16} color={colors.primary} />
                <Text style={styles.uploadButtonText}>Upload Certificate</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Verification Requirements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Requirements</Text>
          <View style={styles.requirementsCard}>
            <Text style={styles.requirementsText}>
              To complete pet verification, please ensure you have:
            </Text>
            <View style={styles.requirementList}>
              <Text style={styles.requirementItem}>• Current vaccination records</Text>
              <Text style={styles.requirementItem}>• Clear photos from multiple angles</Text>
              <Text style={styles.requirementItem}>• Microchip information (if applicable)</Text>
              <Text style={styles.requirementItem}>• Emergency contact details</Text>
              <Text style={styles.requirementItem}>• Health certificate from veterinarian</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryLighter,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: colors.cardBg,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primaryLighter,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statusDate: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  statusNotes: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.primaryLighter,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  vaccinationCard: {
    backgroundColor: colors.cardBg,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primaryLighter,
    marginBottom: 16,
  },
  vaccinationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vaccinationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '500',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLighter,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  certificateCard: {
    backgroundColor: colors.cardBg,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primaryLighter,
    marginBottom: 16,
  },
  certificateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  certificateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryLighter,
    backgroundColor: colors.cardBg,
  },
  pickerOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pickerOptionText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  pickerOptionTextSelected: {
    color: 'white',
  },
  requirementsCard: {
    backgroundColor: colors.cardBg,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primaryLighter,
  },
  requirementsText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  requirementList: {
    marginLeft: 8,
  },
  requirementItem: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 6,
    lineHeight: 20,
  },
});

export default PetVerificationScreen;
