import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ComponentProps } from 'react';

import { pickOptionalPhoto } from '@/shared/utils/pickOptionalPhoto';
import { colors, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { PetPortrait, OwnerPortrait } from './IllustratedPlaceholders';
import type { PetSpecies } from '@/features/pets/store';

type OptionalPhotoControlProps = {
  uri: string | null;
  initials: string;
  fallbackIcon?: ComponentProps<typeof Ionicons>['name'];
  species?: PetSpecies;
  label: string;
  onChange: (uri: string | null) => void;
};

export function OptionalPhotoControl({ uri, fallbackIcon = 'person-outline', species, label, onChange }: OptionalPhotoControlProps) {
  const [busy, setBusy] = useState(false);
  const { colors } = useAppTheme();

  async function choosePhoto() {
    setBusy(true);
    try {
      const result = await pickOptionalPhoto();
      if (result.status === 'selected') onChange(result.uri);
      if (result.status === 'denied') Alert.alert('Photo access is off', 'Allow photo library access in Settings to add a photo. You can continue without one.');
    } catch {
      Alert.alert('Photo picker unavailable', 'You can continue without a photo and try again later.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${uri ? 'Change' : 'Add'} ${label.toLowerCase()}`} disabled={busy} onPress={() => { void choosePhoto(); }} style={({ pressed }) => [styles.avatarButton, { backgroundColor: colors.primarySoft, borderColor: colors.border }, pressed && styles.pressed]}>
        {uri ? <Image accessibilityLabel={`${label} photo preview`} source={{ uri }} style={styles.avatar} /> : species ? <PetPortrait species={species} size={64} /> : label.toLowerCase().includes('profile') ? <OwnerPortrait size={64} /> : <Ionicons accessible={false} name={fallbackIcon} size={30} color={colors.leaf800} />}
      </Pressable>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => { void choosePhoto(); }} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Text style={[styles.actionText, { color: colors.lagoon800 }]}>{busy ? 'Opening photos…' : uri ? 'Change photo' : 'Add photo (optional)'}</Text>
        </Pressable>
        {uri ? <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${label.toLowerCase()}`} onPress={() => onChange(null)} style={({ pressed }) => [styles.action, pressed && styles.pressed]}><Text style={[styles.removeText, { color: colors.error }]}>Remove photo</Text></Pressable> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatarButton: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.lagoon100, borderWidth: 1, borderColor: colors.borderDefault },
  avatar: { width: '100%', height: '100%' },
  actions: { flex: 1, alignItems: 'flex-start' },
  action: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.sm },
  actionText: { ...typography.control, color: colors.lagoon800 },
  removeText: { ...typography.control, color: colors.emergency },
  pressed: { opacity: 0.72 },
});
