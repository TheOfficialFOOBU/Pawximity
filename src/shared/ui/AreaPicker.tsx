import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { areaGroups } from '@/constants/areas';
import { radii, spacing, typography } from '@/shared/theme/tokens';
import { SearchField } from './SearchField';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { selectionHaptic } from '@/shared/utils/haptics';
import type { ThemeColors } from '@/shared/theme/tokens';

type AreaPickerProps = {
  visible: boolean;
  selectedArea: string;
  onClose: () => void;
  onSelect: (area: string) => void;
  onNearMe?: () => void;
};

export function AreaPicker({ visible, selectedArea, onClose, onSelect, onNearMe }: AreaPickerProps) {
  const { colors, overlays } = useAppTheme();
  const styles = createStyles(colors, overlays);
  const [search, setSearch] = useState('');
  const term = search.trim();
  const filteredGroups = areaGroups
    .map((group) => ({
      ...group,
      areas: group.areas.filter((area) => area.toLowerCase().includes(term.toLowerCase())),
    }))
    .filter((group) => group.areas.length > 0);
  const hasExactQuickPick = areaGroups.some(({ areas }) =>
    areas.some((area) => area.toLowerCase() === term.toLowerCase()),
  );

  function close() {
    Keyboard.dismiss();
    setSearch('');
    onClose();
  }

  function choose(area: string) {
    void selectionHaptic();
    Keyboard.dismiss();
    setSearch('');
    onSelect(area);
  }

  function chooseNearMe() {
    void selectionHaptic();
    Keyboard.dismiss();
    setSearch('');
    onClose();
    onNearMe?.();
  }

  return (
    <Modal animationType="slide" onRequestClose={close} transparent visible={visible}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel="Close area selection" accessibilityRole="button" onPress={close} style={StyleSheet.absoluteFill} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoiding}>
        <SafeAreaView accessibilityViewIsModal edges={['bottom']} style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headingRow}>
            <View style={styles.headingCopy}>
              <Text accessibilityRole="header" style={styles.title}>Choose your area</Text>
              <Text style={styles.subtitle}>Search or enter a city, municipality, province, or barangay.</Text>
            </View>
            <Pressable accessibilityLabel="Close area selection" accessibilityRole="button" onPress={close} style={styles.closeButton}>
              <Ionicons accessible={false} name="close" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>
          <SearchField
            accessibilityLabel="Search or enter a Philippine city, municipality, province, or barangay"
            onChangeText={setSearch}
            onSubmitEditing={() => { if (term) choose(term); }}
            placeholder="Search or enter an area"
            value={search}
          />
          {onNearMe ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Use current location (Near me)" onPress={chooseNearMe} style={({ pressed }) => [styles.customOption, pressed && styles.pressed]}>
              <Ionicons accessible={false} name="navigate-outline" size={20} color={colors.primary} />
              <Text style={styles.optionLabel}>Use current location (Near me)</Text>
            </Pressable>
          ) : null}
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {filteredGroups.map((group) => (
              <View key={group.label} style={styles.group}>
                <Text style={styles.groupLabel}>{group.label}</Text>
                {group.areas.map((area) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedArea === area }}
                    key={area}
                    onPress={() => choose(area)}
                    style={({ pressed }) => [styles.option, selectedArea === area && styles.selectedOption, pressed && styles.pressed]}
                  >
                    <Text style={styles.optionLabel}>{area}</Text>
                    {selectedArea === area ? <Ionicons accessible={false} name="checkmark" size={22} color={colors.textPrimary} /> : null}
                  </Pressable>
                ))}
              </View>
            ))}
            {term && !hasExactQuickPick ? (
              <Pressable
                accessibilityLabel={`Use ${term} as the selected area`}
                accessibilityRole="button"
                onPress={() => choose(term)}
                style={({ pressed }) => [styles.customOption, pressed && styles.pressed]}
              >
                <Ionicons accessible={false} name="location-outline" size={20} color={colors.primary} />
                <Text style={styles.optionLabel}>Use this area: {term}</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function createStyles(colors: ThemeColors, overlays: ReturnType<typeof import('@/shared/theme/tokens').getThemeEffects>['overlays']) {
return StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: overlays.scrim },
  keyboardAvoiding: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '82%', paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xl, backgroundColor: overlays.sheet.backgroundColor, borderColor: overlays.sheet.borderColor, borderTopWidth: overlays.sheet.borderWidth, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, gap: spacing.sm },
  handle: { alignSelf: 'center', width: 40, height: 4, marginBottom: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.border },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headingCopy: { flex: 1, gap: spacing.xs },
  title: { ...typography.h2, color: colors.textPrimary },
  subtitle: { ...typography.bodySmall, color: colors.textSecondary },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  group: { gap: spacing.xs, marginTop: spacing.md },
  groupLabel: { ...typography.caption, color: colors.textSecondary, marginHorizontal: spacing.xs },
  option: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, borderRadius: radii.md },
  selectedOption: { backgroundColor: colors.primarySoft },
  optionLabel: { ...typography.body, color: colors.textPrimary },
  customOption: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md },
  pressed: { opacity: 0.75 },
});
}
