import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

export type PhotoSource = 'camera' | 'library';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [3, 4],
  quality: 0.7,
};

function showPermissionAlert(canAskAgain: boolean) {
  Alert.alert(
    'Kamera izni gerekli',
    'Kıyafetlerini fotoğraflayabilmek için kameraya erişim izni vermelisin.',
    canAskAgain
      ? [{ text: 'Tamam' }]
      : [
          { text: 'Vazgeç', style: 'cancel' },
          { text: 'Ayarlar', onPress: () => Linking.openSettings() },
        ]
  );
}

/**
 * Opens the camera or photo library and returns the picked image URI,
 * or `null` if the user cancelled or denied permission.
 */
export function usePhotoPicker() {
  const [cameraPermission, requestCameraPermission] = ImagePicker.useCameraPermissions();

  async function pickPhoto(source: PhotoSource): Promise<string | null> {
    if (source === 'camera') {
      let permission = cameraPermission;
      if (!permission?.granted) {
        permission = await requestCameraPermission();
      }
      if (!permission.granted) {
        showPermissionAlert(permission.canAskAgain);
        return null;
      }
    }

    // The system photo picker needs no library permission on current iOS/Android.
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);

    if (result.canceled) return null;
    return result.assets[0]?.uri ?? null;
  }

  return { pickPhoto };
}
