import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  StyleSheet
} from 'react-native';
import { CameraView, CameraType, FlashMode, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import {
  CameraIcon,
  ImageIcon,
  X,
  Check,
  Upload,
  Trash2,
  Star,
  StarOff,
  Move,
  AlertCircle
} from 'lucide-react-native';
import { colors } from '../../styles/colors';
import { PetPhoto } from '../../types/photo';
import cloudinaryService from '../../services/cloudinaryService';
import apiService from '../../services/api';

const { width: screenWidth } = Dimensions.get('window');
const PHOTO_SIZE = (screenWidth - 60) / 3; // 3 photos per row with margins

interface PhotoManagerProps {
  photos: PetPhoto[];
  onPhotosChange: (photos: PetPhoto[]) => void;
  maxPhotos: number;
  allowEditing: boolean;
}

const PhotoManager: React.FC<PhotoManagerProps> = ({
  photos,
  onPhotosChange,
  maxPhotos,
  allowEditing
}) => {
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PetPhoto | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
  const [mediaPermission, setMediaPermission] = useState<boolean | null>(null);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');
  const [flashMode, setFlashMode] = useState<'on' | 'off'>('off');
  
  const cameraRef = useRef<any>(null);

  // Get camera permissions hook at the top level
  const [cameraPermissionStatus, requestCameraPermission] = useCameraPermissions();

  // Request permissions on component mount and when camera permission status changes
  React.useEffect(() => {
    requestPermissions();
  }, [cameraPermissionStatus?.status]);

  const requestPermissions = async () => {
    try {
      // Request camera permission if not already granted
      if (cameraPermissionStatus?.status !== 'granted') {
        await requestCameraPermission();
      }
      
      const mediaStatus = await MediaLibrary.requestPermissionsAsync();
      
      setCameraPermission(cameraPermissionStatus?.status === 'granted');
      setMediaPermission(mediaStatus.status === 'granted');
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setCameraPermission(false);
      setMediaPermission(false);
    }
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
        exif: false
      });

      if (photo.base64) {
        await processAndUploadPhoto(photo.base64, 'camera_photo.jpg', 'image/jpeg');
        setCameraModalVisible(false);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true
      });

      if (!result.canceled && result.assets[0] && result.assets[0].base64) {
        const asset = result.assets[0];
        const filename = asset.fileName || 'gallery_photo.jpg';
        const mimeType = asset.type || 'image/jpeg';
        await processAndUploadPhoto(asset.base64!, filename, mimeType);
      }
    } catch (error) {
      console.error('Error picking from gallery:', error);
      Alert.alert('Error', 'Failed to pick photo from gallery. Please try again.');
    }
  };

  const processAndUploadPhoto = async (base64Data: string, filename: string, mimeType: string) => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Limit Reached', `You can only upload up to ${maxPhotos} photos.`);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Step 1: Process image (resize and compress)
      setUploadProgress(20);
      const processedImage = await ImageManipulator.manipulateAsync(
        `data:${mimeType};base64,${base64Data}`,
        [
          { resize: { width: 1200, height: 1200 } }
        ],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true
        }
      );

      setUploadProgress(40);

      // Step 2: Upload to Cloudinary
      if (!processedImage.base64) {
        throw new Error('Failed to process image');
      }

      const uploadResult = await cloudinaryService.uploadPhoto(
        `data:${mimeType};base64,${processedImage.base64}`,
        {
          caption: filename,
          isPrimary: photos.length === 0,
          displayOrder: photos.length
        }
      );

      setUploadProgress(80);

      if (!uploadResult.success || !uploadResult.photo) {
        throw new Error(uploadResult.error || 'Upload failed');
      }

      // Step 3: Create photo object from result
      const newPhoto = uploadResult.photo;

      // Step 4: Update photos array
      const updatedPhotos = [...photos, newPhoto];
      onPhotosChange(updatedPhotos);

      setUploadProgress(100);
      Alert.alert('Success', 'Photo uploaded successfully!');

    } catch (error) {
      console.error('Error processing/uploading photo:', error);
      Alert.alert('Error', 'Failed to upload photo. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeletePhoto = useCallback((photoId: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedPhotos = photos.filter(p => p.id !== photoId);
            onPhotosChange(updatedPhotos);
            
            // If we deleted the primary photo, make the first remaining photo primary
            const deletedPhoto = photos.find(p => p.id === photoId);
            if (deletedPhoto?.isPrimary && updatedPhotos.length > 0) {
              const reorderedPhotos = updatedPhotos.map((p, index) => ({
                ...p,
                isPrimary: index === 0,
                displayOrder: index
              }));
              onPhotosChange(reorderedPhotos);
            }
          }
        }
      ]
    );
  }, [photos, onPhotosChange]);

  const handleSetPrimary = useCallback((photoId: string) => {
    const updatedPhotos = photos.map(p => ({
      ...p,
      isPrimary: p.id === photoId
    }));
    onPhotosChange(updatedPhotos);
  }, [photos, onPhotosChange]);

  const handleReorderPhotos = useCallback((fromIndex: number, toIndex: number) => {
    const updatedPhotos = [...photos];
    const [movedPhoto] = updatedPhotos.splice(fromIndex, 1);
    updatedPhotos.splice(toIndex, 0, movedPhoto);
    
    // Update display order
    const reorderedPhotos = updatedPhotos.map((p, index) => ({
      ...p,
      displayOrder: index
    }));
    
    onPhotosChange(reorderedPhotos);
  }, [photos, onPhotosChange]);

  const renderPhotoItem = useCallback((photo: PetPhoto, index: number) => (
    <View key={photo.id} style={styles.photoItem}>
      <TouchableOpacity
        onPress={() => {
          setSelectedPhoto(photo);
          setPreviewModalVisible(true);
        }}
        style={styles.photoContainer}
      >
        <Image source={{ uri: photo.thumbnailUrl || photo.url }} style={styles.photo} />
        
        {photo.isPrimary && (
          <View style={styles.primaryBadge}>
            <Star size={12} color="white" fill="white" />
          </View>
        )}
      </TouchableOpacity>

      {allowEditing && (
        <View style={styles.photoActions}>
          <TouchableOpacity
            onPress={() => handleSetPrimary(photo.id)}
            style={[
              styles.actionButton,
              { backgroundColor: photo.isPrimary ? colors.success[500] : colors.primary[500] }
            ]}
          >
            {photo.isPrimary ? (
              <Star size={16} color="white" fill="white" />
            ) : (
              <StarOff size={16} color="white" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleDeletePhoto(photo.id)}
            style={[styles.actionButton, { backgroundColor: colors.error[500] }]}
          >
            <Trash2 size={16} color="white" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  ), [allowEditing, handleDeletePhoto, handleSetPrimary]);

  const renderAddPhotoButton = useCallback(() => (
    <TouchableOpacity
      onPress={() => {
        if (photos.length >= maxPhotos) {
          Alert.alert('Limit Reached', `You can only upload up to ${maxPhotos} photos.`);
          return;
        }
        Alert.alert(
          'Add Photo',
          'Choose how you want to add a photo',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Take Photo', onPress: () => setCameraModalVisible(true) },
            { text: 'Choose from Gallery', onPress: handlePickFromGallery }
          ]
        );
      }}
      style={[styles.photoItem, styles.addPhotoButton]}
    >
      <View style={styles.addPhotoContent}>
        <CameraIcon size={32} color={colors.primary[500]} />
        <Text style={styles.addPhotoText}>Add Photo</Text>
        <Text style={styles.photoCount}>{photos.length}/{maxPhotos}</Text>
      </View>
    </TouchableOpacity>
  ), [photos.length, maxPhotos, handlePickFromGallery]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pet Photos</Text>
        <Text style={styles.subtitle}>
          {photos.length === 0 
            ? 'No photos yet. Add some photos of your pet!' 
            : `${photos.length} photo${photos.length !== 1 ? 's' : ''}`
          }
        </Text>
      </View>

      {/* Photo Grid */}
      <View style={styles.photoGrid}>
        {photos.map(renderPhotoItem)}
        {photos.length < maxPhotos && renderAddPhotoButton()}
      </View>

      {/* Upload Progress */}
      {isUploading && (
        <View style={styles.uploadProgress}>
          <ActivityIndicator size="small" color={colors.primary[500]} />
          <Text style={styles.uploadText}>Uploading photo... {uploadProgress}%</Text>
        </View>
      )}

      {/* Camera Modal */}
      <Modal
        visible={cameraModalVisible}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={styles.cameraContainer}>
          {cameraPermissionStatus?.status === 'granted' ? (
            <>
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing={cameraType as any}
                flash={flashMode as any}
              >
                <View style={styles.cameraControls}>
                  <TouchableOpacity
                    onPress={() => setCameraModalVisible(false)}
                    style={styles.closeButton}
                  >
                    <X size={24} color="white" />
                  </TouchableOpacity>

                  <View style={styles.cameraOptions}>
                    <TouchableOpacity
                      onPress={() => setCameraType(
                        cameraType === 'back' ? 'front' : 'back'
                      )}
                      style={styles.optionButton}
                    >
                      <Text style={styles.optionText}>Flip</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => setFlashMode(
                        flashMode === 'off' ? 'on' : 'off'
                      )}
                      style={styles.optionButton}
                    >
                      <Text style={styles.optionText}>
                        {flashMode === 'off' ? 'Flash Off' : 'Flash On'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.cameraActions}>
                  <TouchableOpacity
                    onPress={handleTakePhoto}
                    style={styles.captureButton}
                    disabled={isUploading}
                  >
                    <View style={styles.captureButtonInner} />
                  </TouchableOpacity>
                </View>
              </CameraView>
            </>
          ) : (
            <View style={styles.permissionDenied}>
              <AlertCircle size={48} color={colors.error[500]} />
              <Text style={styles.permissionText}>Camera permission is required</Text>
              <TouchableOpacity
                onPress={requestPermissions}
                style={styles.permissionButton}
              >
                <Text style={styles.permissionButtonText}>Grant Permission</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>

      {/* Photo Preview Modal */}
      <Modal
        visible={previewModalVisible}
        animationType="fade"
        transparent={true}
      >
        <View style={styles.previewModal}>
          <TouchableOpacity
            onPress={() => setPreviewModalVisible(false)}
            style={styles.previewCloseButton}
          >
            <X size={24} color="white" />
          </TouchableOpacity>
          
          {selectedPhoto && (
            <Image
              source={{ uri: selectedPhoto.url }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.muted,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  photoItem: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    marginBottom: 12,
  },
  photoContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  primaryBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.success[500],
    borderRadius: 12,
    padding: 4,
  },
  photoActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoButton: {
    borderWidth: 2,
    borderColor: colors.primary[500],
    borderStyle: 'dashed',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  addPhotoContent: {
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 12,
    color: colors.primary[500],
    fontWeight: '500',
    marginTop: 4,
  },
  photoCount: {
    fontSize: 10,
    color: colors.text.muted,
    marginTop: 2,
  },
  uploadProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    marginTop: 12,
  },
  uploadText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.text.muted,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  closeButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  cameraOptions: {
    flexDirection: 'row',
  },
  optionButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 8,
  },
  optionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  cameraActions: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'white',
  },
  permissionDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  permissionText: {
    fontSize: 16,
    color: colors.text.primary,
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  previewModal: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCloseButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
    zIndex: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
});

export default PhotoManager;
