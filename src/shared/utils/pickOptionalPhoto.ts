import * as ImagePicker from 'expo-image-picker';

export type PhotoPickResult =
  | { status: 'selected'; uri: string }
  | { status: 'cancelled' | 'denied' };

export async function pickOptionalPhoto(): Promise<PhotoPickResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return { status: 'denied' };

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  return result.canceled || !result.assets[0]
    ? { status: 'cancelled' }
    : { status: 'selected', uri: result.assets[0].uri };
}
