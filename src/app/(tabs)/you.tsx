import Ionicons from '@expo/vector-icons/Ionicons';
import { IosAuthorizationStatus } from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getSelectedArea, saveSelectedArea } from '@/features/discovery/area-store';
import { getBackupUser, getLastSyncedAt, saveLastSyncedAt, sendSignInCode, signOutBackup, syncBackup, verifySignInCode } from '@/features/sync/backup';
import { getOwnerProfile, saveOwnerProfile, type OwnerProfile } from '@/features/sync/owner-profile';
import { colors, fonts, radii, spacing, typography } from '@/shared/theme/tokens';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { OptionalPhotoControl } from '@/shared/ui/OptionalPhotoControl';

export default function YouScreen() {
  const insets = useSafeAreaInsets();
  const [area, setArea] = useState('All Philippines');
  const [profile, setProfile] = useState<OwnerProfile>({ displayName: '', homeArea: 'All Philippines', photoUri: null, updatedAt: null });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [notificationStatus, setNotificationStatus] = useState('Checking');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [profilePickerVisible, setProfilePickerVisible] = useState(false);
  const [backupEmail, setBackupEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [backupUserEmail, setBackupUserEmail] = useState<string | null>(null);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupError, setBackupError] = useState('');
  const [lastSynced, setLastSynced] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    Promise.all([getSelectedArea(), getOwnerProfile()])
      .then(([selectedArea, ownerProfile]) => {
        if (!active) return;
        setArea(selectedArea);
        setProfile(ownerProfile);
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

  useFocusEffect(useCallback(() => {
    let active = true;
    Promise.all([getBackupUser(), getLastSyncedAt()]).then(([user, syncedAt]) => {
      if (!active) return;
      setBackupUserEmail(user?.email ?? null);
      setLastSynced(syncedAt ? new Date(syncedAt).toLocaleString() : null);
    }).catch(() => {
      if (active) setBackupError('Cloud backup is unavailable. Check your connection and try again.');
    });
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

  async function saveProfile() {
    setProfileSaving(true);
    setProfileMessage('');
    try {
      const saved = await saveOwnerProfile(profile);
      setProfile(saved);
      setProfileMessage('Profile saved on this device.');
    } catch {
      setProfileMessage('Profile could not be saved. Try again.');
    } finally {
      setProfileSaving(false);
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

  async function requestCode() {
    setBackupBusy(true);
    setBackupError('');
    try {
      await sendSignInCode(backupEmail);
      setCodeSent(true);
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Could not send the code. Try again.');
    } finally {
      setBackupBusy(false);
    }
  }

  async function confirmCode() {
    setBackupBusy(true);
    setBackupError('');
    try {
      await verifySignInCode(backupEmail, otp);
      const user = await getBackupUser();
      setBackupUserEmail(user?.email ?? backupEmail.trim());
      setCodeSent(false);
      setOtp('');
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'That code could not be verified. Try again.');
    } finally {
      setBackupBusy(false);
    }
  }

  async function runBackupSync() {
    setBackupBusy(true);
    setBackupError('');
    try {
      const result = await syncBackup();
      if (result === 'signed-out') {
        setBackupUserEmail(null);
        setBackupError('Sign in to sync your backup. Your local data is still available.');
      } else {
        const syncedAt = new Date().toISOString();
        await saveLastSyncedAt(syncedAt);
        setProfile(await getOwnerProfile());
        setLastSynced(new Date(syncedAt).toLocaleString());
      }
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Sync could not finish. Check your connection and try again.');
    } finally {
      setBackupBusy(false);
    }
  }

  async function leaveBackup() {
    setBackupBusy(true);
    setBackupError('');
    try {
      await signOutBackup();
      setBackupUserEmail(null);
      setCodeSent(false);
      setOtp('');
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Could not sign out. Try again.');
    } finally {
      setBackupBusy(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(136, insets.bottom + 100) }]} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="You" description="Your Pawximity, kept close." />

        <View style={styles.profileCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Your profile</Text>
          <OptionalPhotoControl
            uri={profile.photoUri}
            initials={profile.displayName}
            label="profile photo"
            onChange={(photoUri) => setProfile((current) => ({ ...current, photoUri }))}
          />
          <Text style={styles.fieldLabel}>Your name</Text>
          <TextInput
            accessibilityLabel="Your name, optional"
            autoCapitalize="words"
            onChangeText={(displayName) => setProfile((current) => ({ ...current, displayName }))}
            placeholder="Name to show on your profile"
            placeholderTextColor={colors.textTertiary}
            style={styles.backupInput}
            value={profile.displayName}
          />
          <Text style={styles.fieldLabel}>Home city or area</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Home area: ${profile.homeArea}. Change home area`} onPress={() => setProfilePickerVisible(true)} style={styles.areaButton}>
            <Ionicons accessible={false} name="location-outline" size={20} color={colors.primary} />
            <Text style={styles.areaName}>{profile.homeArea}</Text>
            <Ionicons accessible={false} name="chevron-down" size={18} color={colors.textSecondary} />
          </Pressable>
          <Text style={styles.backupHint}>Photo is optional and stays on this device.</Text>
          {profileMessage ? <Text accessibilityLiveRegion="polite" style={profileMessage.startsWith('Profile could') ? styles.backupError : styles.backupStatus}>{profileMessage}</Text> : null}
          <Button label={profileSaving ? 'Saving…' : 'Save profile'} onPress={() => { void saveProfile(); }} disabled={profileSaving} />
        </View>

        <View style={styles.backupCard}>
          <View style={styles.backupHeading}>
            <View style={styles.backupIcon}><Ionicons accessible={false} name="cloud-outline" size={22} color={colors.primary} /></View>
            <View style={styles.backupCopy}>
              <Text accessibilityRole="header" style={styles.backupTitle}>Account &amp; cloud backup</Text>
              <Text style={styles.backupDescription}>Create an account or sign in to back up your profile, pets, reminders, and saved places.</Text>
            </View>
          </View>
          <Text style={styles.backupHint}>Back up your profile, pets, reminders, and saved places across devices.</Text>
          {backupUserEmail ? (
            <>
              <Text style={styles.backupStatus}>Signed in as {backupUserEmail}</Text>
              <View style={styles.syncStatusRow}><Text style={styles.backupStatus}>Last synced: </Text><Text style={styles.backupMetadata}>{lastSynced ?? 'Not synced yet'}</Text></View>
              <View style={styles.backupActions}>
                <Button label={backupBusy ? 'Syncing…' : 'Sync now'} onPress={() => { void runBackupSync(); }} disabled={backupBusy} />
                <Button label="Sign out" variant="secondary" onPress={() => { void leaveBackup(); }} disabled={backupBusy} />
              </View>
            </>
          ) : codeSent ? (
            <>
              <Text style={styles.backupStatus}>Enter the 6-digit code sent to {backupEmail.trim()}.</Text>
              <Text style={styles.backupHint}>If your code expired, request a new one below.</Text>
              <TextInput
                accessibilityLabel="6-digit email sign-in code"
                accessibilityHint="Enter the 6-digit code from your email."
                autoComplete="one-time-code"
                keyboardType="number-pad"
                maxLength={6}
                onChangeText={setOtp}
                placeholder="000000"
                placeholderTextColor={colors.textTertiary}
                style={styles.backupInput}
                value={otp}
              />
              <View style={styles.backupActions}>
                <Button label={backupBusy ? 'Verifying…' : 'Verify code'} onPress={() => { void confirmCode(); }} disabled={backupBusy || otp.trim().length !== 6} />
                <Button label={backupBusy ? 'Sending…' : 'Resend code'} variant="secondary" onPress={() => { void requestCode(); }} disabled={backupBusy} />
                <Button label="Use another email" variant="secondary" onPress={() => { setCodeSent(false); setOtp(''); }} disabled={backupBusy} />
              </View>
            </>
          ) : (
            <>
              <TextInput
                accessibilityLabel="Email address for cloud backup"
                accessibilityHint="Enter your email to receive a one-time sign-in code."
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                onChangeText={setBackupEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textTertiary}
                style={styles.backupInput}
                textContentType="emailAddress"
                value={backupEmail}
              />
              <Text style={styles.backupHint}>New to Pawximity? We’ll create your account after you verify your email. Returning? The same code signs you in. Your data stays here until you choose to sync.</Text>
              <Button label={backupBusy ? 'Sending code…' : 'Create account or sign in'} onPress={() => { void requestCode(); }} disabled={backupBusy || !backupEmail.trim().includes('@')} />
            </>
          )}
          {backupError ? <Text accessibilityRole="alert" style={styles.backupError}>{backupError}</Text> : null}
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>Your settings</Text>
        <UtilityRow icon="location-outline" title="Discovery area" detail={area} onPress={() => setPickerVisible(true)} />
        <UtilityRow icon="notifications-outline" title="Notification permissions" detail={notificationStatus} onPress={() => { void manageNotifications(); }} />
        <UtilityRow icon="information-circle-outline" title="About Pawximity" detail="About, data & verification standards" onPress={() => Alert.alert(
          'About Pawximity',
          'Pawximity helps pet owners discover pet care across the Philippines. Browsing is available without an account. Provider verification is shown only when verification data is available; sample listings and emergency directory drafts are not verified contact recommendations.',
        )} />
      </ScrollView>
      <AreaPicker visible={pickerVisible} selectedArea={area} onClose={() => setPickerVisible(false)} onSelect={(selectedArea) => { void chooseArea(selectedArea); }} />
      <AreaPicker visible={profilePickerVisible} selectedArea={profile.homeArea} onClose={() => setProfilePickerVisible(false)} onSelect={(homeArea) => { setProfile((current) => ({ ...current, homeArea })); setProfilePickerVisible(false); }} />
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
  content: { gap: spacing.md },
  profileCard: { gap: spacing.sm, marginTop: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border },
  areaButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.background },
  areaName: { ...typography.h3, color: colors.textPrimary, flex: 1 },
  backupCard: { gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border },
  backupHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  backupIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.primarySoft },
  backupCopy: { flex: 1, gap: spacing.xs },
  backupTitle: { ...typography.h3, color: colors.textPrimary },
  backupDescription: { ...typography.bodySmall, color: colors.textSecondary },
  backupStatus: { ...typography.bodySmall, color: colors.textSecondary },
  backupMetadata: { ...typography.tabular, color: colors.textSecondary, flexShrink: 1 },
  syncStatusRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  fieldLabel: { ...typography.bodySmall, fontFamily: fonts.semibold, color: colors.textPrimary, marginTop: spacing.xs },
  backupHint: { ...typography.caption, color: colors.textSecondary },
  backupInput: { minHeight: 52, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, color: colors.textPrimary, ...typography.body },
  backupActions: { gap: spacing.sm },
  backupError: { ...typography.bodySmall, color: colors.error },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.md, marginBottom: -spacing.xs },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { ...typography.body, color: colors.textPrimary },
  rowDetail: { ...typography.bodySmall, color: colors.textSecondary },
  pressed: { opacity: 0.72 },
});
