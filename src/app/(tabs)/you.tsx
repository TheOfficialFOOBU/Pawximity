import Ionicons from '@expo/vector-icons/Ionicons';
import { IosAuthorizationStatus } from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getSelectedArea, saveSelectedArea } from '@/features/discovery/area-store';
import { listCareReminders, listPets } from '@/features/pets/store';
import { listSavedProviders } from '@/features/saved/store';
import { colors, radii, spacing, typography } from '@/shared/theme/tokens';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

export default function YouScreen() {
  const [area, setArea] = useState('All Philippines');
  const [savedCount, setSavedCount] = useState(0);
  const [petCount, setPetCount] = useState(0);
  const [reminderCount, setReminderCount] = useState(0);
  const [notificationStatus, setNotificationStatus] = useState('Checking');
  const [pickerVisible, setPickerVisible] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    Promise.all([getSelectedArea(), listSavedProviders(), listPets(), listCareReminders()])
      .then(([selectedArea, saved, pets, reminders]) => {
        if (!active) return;
        setArea(selectedArea);
        setSavedCount(saved.length);
        setPetCount(pets.length);
        setReminderCount(reminders.filter((reminder) => !reminder.completedAt).length);
      })
      .catch(() => {});
    import('expo-notifications').then(({ getPermissionsAsync }) => getPermissionsAsync())
      .then((permission) => {
        if (!active) return;
        setNotificationStatus(permission.granted || permission.ios?.status === IosAuthorizationStatus.PROVISIONAL ? 'On' : 'Off');
      })
      .catch(() => { if (active) setNotificationStatus('Unavailable'); });
    return () => { active = false; };
  }, []));

  async function chooseArea(selectedArea: string) {
    try {
      await saveSelectedArea(selectedArea);
      setArea(selectedArea);
      setPickerVisible(false);
    } catch {
      Alert.alert('Area not saved', 'Please try choosing your discovery area again.');
    }
  }

  async function manageNotifications() {
    try {
      const Notifications = await import('expo-notifications');
      let permission = await Notifications.getPermissionsAsync();
      if (permission.granted || permission.ios?.status === IosAuthorizationStatus.PROVISIONAL) {
        setNotificationStatus('On');
        Alert.alert('Notifications are on', 'Pet care reminder notifications are enabled.');
        return;
      }
      if (permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
      const enabled = permission.granted || permission.ios?.status === IosAuthorizationStatus.PROVISIONAL;
      setNotificationStatus(enabled ? 'On' : 'Off');
      if (!enabled && !permission.canAskAgain) {
        Alert.alert('Notifications are off', 'You can enable them in device settings.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open settings', onPress: () => { void Linking.openSettings(); } },
        ]);
      }
    } catch {
      setNotificationStatus('Unavailable');
      Alert.alert('Notifications unavailable', 'Your local pet care reminders remain saved on this device.');
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="You" description="Your Pawximity, kept close." />

        <View style={styles.summary}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Default discovery area: ${area}. Change area`} onPress={() => setPickerVisible(true)} style={styles.areaButton}>
            <Ionicons accessible={false} name="location-outline" size={20} color={colors.primary} />
            <View style={styles.areaCopy}>
              <Text style={styles.label}>Your discovery area</Text>
              <Text style={styles.areaName}>{area}</Text>
            </View>
            <Ionicons accessible={false} name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>
          <View style={styles.counts}>
            <View style={styles.countItem}><Text style={styles.count}>{savedCount}</Text><Text style={styles.countLabel}>Saved</Text></View>
            <View style={styles.countDivider} />
            <View style={styles.countItem}><Text style={styles.count}>{petCount}</Text><Text style={styles.countLabel}>Pets</Text></View>
            <View style={styles.countDivider} />
            <View style={styles.countItem}><Text style={styles.count}>{reminderCount}</Text><Text style={styles.countLabel}>Open reminders</Text></View>
          </View>
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>Your settings</Text>
        <UtilityRow icon="navigate-outline" title="Default discovery area" detail={area} onPress={() => setPickerVisible(true)} />
        <UtilityRow icon="notifications-outline" title="Notification permissions" detail={notificationStatus} onPress={() => { void manageNotifications(); }} />
        <UtilityRow icon="information-circle-outline" title="About Pawximity" detail="About, data & verification standards" onPress={() => Alert.alert(
          'About Pawximity',
          'Pawximity helps pet owners discover pet care across the Philippines. Browsing is available without an account. Provider verification is shown only when verification data is available; sample listings and emergency directory drafts are not verified contact recommendations.',
        )} />
      </ScrollView>
      <AreaPicker visible={pickerVisible} selectedArea={area} onClose={() => setPickerVisible(false)} onSelect={(selectedArea) => { void chooseArea(selectedArea); }} />
    </Screen>
  );
}

function UtilityRow({ icon, title, detail, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Ionicons accessible={false} name={icon} size={22} color={colors.primary} />
      <View style={styles.rowCopy}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowDetail}>{detail}</Text></View>
      <Ionicons accessible={false} name="chevron-forward" size={18} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: 136 },
  summary: { marginTop: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border },
  areaButton: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  areaCopy: { flex: 1, gap: 2 },
  label: { ...typography.caption, color: colors.textSecondary },
  areaName: { ...typography.h3, color: colors.textPrimary },
  counts: { minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  countItem: { alignItems: 'center', gap: 2 },
  count: { ...typography.h2, color: colors.textPrimary },
  countLabel: { ...typography.caption, color: colors.textSecondary },
  countDivider: { height: 32, width: 1, backgroundColor: colors.border },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.md, marginBottom: -spacing.xs },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { ...typography.body, color: colors.textPrimary },
  rowDetail: { ...typography.bodySmall, color: colors.textSecondary },
  pressed: { opacity: 0.72 },
});
