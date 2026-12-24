import Ionicons from '@expo/vector-icons/Ionicons';
import { IosAuthorizationStatus } from 'expo-notifications';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getSelectedArea, saveSelectedArea } from '@/features/discovery/area-store';
import { deleteBackupAccount, getBackupUser, getLastSyncedAt, saveLastSyncedAt, sendSignInCode, signOutBackup, syncBackup, verifySignInCode } from '@/features/sync/backup';
import { getOwnerProfile, saveOwnerProfile, type OwnerProfile } from '@/features/sync/owner-profile';
import { CommunityProviderSuggestionSheet } from '@/features/discovery/CommunityProviderSuggestionSheet';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { fonts, radii, spacing, typography } from '@/shared/theme/tokens';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { OptionalPhotoControl } from '@/shared/ui/OptionalPhotoControl';
import { OwnerPortrait } from '@/shared/ui/IllustratedPlaceholders';
import { PawximityBrand } from '@/shared/ui/PawximityBrand';
import { LegalConsent } from '@/shared/ui/LegalConsent';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { successHaptic } from '@/shared/utils/haptics';

const privacySections = [
  ['Data we handle', 'An account is optional. If you create one, Pawximity uses your email for one-time sign-in codes. Your owner profile, pets, care reminders, and saved provider IDs stay in local SQLite until you choose Cloud Backup & Account sync. Sync stores pet and reminder details, saved provider IDs, and owner name and home area in Supabase. Photos are optional, stay on this device, and are not uploaded. Shop suggestions are sent to Supabase as unpublished drafts for moderation. Listing reports store the listing name and ID and selected issue type. A hashed account or network identifier is used for hourly abuse limits on both flows.'],
  ['Discovery and maps', 'The area you select filters directory results. If you choose Near me, Pawximity requests foreground location permission to center the map and sort currently loaded providers by distance. Coordinates stay temporarily in app memory and are never saved or sent to Pawximity servers. You can keep browsing by area without location access. Pawximity does not access location in the background. Map views load styles and tiles from MapTiler, which receives ordinary network metadata such as your IP address and requested tiles. Calls, directions, websites, and booking links open external apps or services with their own privacy practices.'],
  ['Ads and tracking', 'Pawximity does not include advertising or advertising tracking.'],
  ['How we protect information', 'Pawximity sends account and cloud-backup requests to Supabase over HTTPS. Row-level security restricts synced pet, reminder, and saved-provider records to their signed-in owner. Authentication sessions are stored using the platform’s secure storage.'],
  ['Retention and deletion', 'Local profile, pet, reminder, and saved-provider data remains on your device until you remove it, delete the app, or use the in-app account deletion action. Synced account data remains in Supabase until account deletion.'],
  ['Delete your account in Pawximity', 'Open You → Cloud Backup & Account → Delete Account & Cloud Data. Confirm the request twice. Pawximity deletes the signed-in account and its synced pets, reminders, saved providers, and profile metadata, clears the local SQLite records, and signs you out. Photos in your device photo library are not deleted.'],
  ['Request deletion outside the app', 'If you cannot access the app, email the developer contact shown on the Pawximity Google Play listing from your account email and request account and associated data deletion. Public directory browsing does not require an account.'],
];

const termsSections = [
  ['Informational directory only', 'Pawximity is a discovery tool and personal pet-care reminder tool. It is not a veterinary clinic, does not employ veterinarians to provide care through the app, and does not diagnose, treat, or give veterinary medical advice. Reminders help you track information you enter; they do not replace advice from a veterinarian. Directory listings and emergency directory entries are for information only. They are not medical advice, an emergency response service, or a guarantee that a clinic is open, reachable, accepting patients, or available 24/7. Call the provider to confirm current hours and services. In an emergency, contact a licensed veterinary professional directly.'],
  ['Third-party and community information', 'Directory information may come from public datasets, including OpenStreetMap, Overture Maps, and Foursquare Open Places, and from community suggestions. Data can be incomplete, outdated, incorrect, duplicated, or incorrectly categorized. Hours, phone numbers, addresses, locations, services, and availability can change without notice. Pawximity does not promise that a listing is accurate or current. Pawximity may review, edit, hide, or remove listings and community suggestions at any time. A community suggestion is not an endorsement or a verified listing. Any verification label is limited to the checks described in the app and does not guarantee service quality, safety, licensing, or outcomes.'],
  ['No endorsement and third-party services', 'Pawximity does not own, operate, or endorse listed clinics or other providers. Your choice to contact or visit a provider is yours. Any care, advice, products, prices, bookings, or other services are provided by the third party under its own terms. Pawximity is not responsible for services or conduct of third-party providers, or for external websites, phone, maps, or booking services opened from the app.'],
  ['Acceptable use', 'Before submitting a community suggestion, you must acknowledge these Terms of Use and the Privacy Policy. Use Pawximity lawfully and do not disrupt or misuse the app. Do not submit spam, knowingly false or misleading shop suggestions or reports, threats, harassment, hateful or discriminatory content, sexually explicit content, or private information you are not allowed to share. Pawximity reviews community suggestions before publication and may reject or remove submissions, restrict access, or take other appropriate action when needed to protect users, providers, or the service. Use a listing’s in-app report action to flag closed, incorrect, or inappropriate information.'],
  ['Availability and limits', 'We work to keep Pawximity useful, but features, listings, and network services may be unavailable, interrupted, or changed. We are not responsible for temporary app, internet, map, or third-party service outages. To the extent permitted by Philippine law, Pawximity and its operators are not liable for indirect or consequential loss arising from use of directory information, third-party services, or temporary outages. Nothing in these terms excludes a right or liability that cannot lawfully be excluded under Philippine law.'],
  ['Governing law', 'These terms are governed by the laws of the Republic of the Philippines. Disputes are subject to the jurisdiction of the competent courts in the Philippines, as applicable law requires.'],
  ['Contact and related policy', 'For support, use the developer contact shown on the Pawximity Google Play listing. The Privacy Policy and Account Deletion explains how information is handled and how to request account deletion.'],
  ['Open Data & Map Attributions', 'Map tiles and rendering: © MapTiler and © OpenStreetMap contributors. Directory sources: OpenStreetMap (ODbL), Overture Maps Foundation (CDLA-Permissive-2.0), and Foursquare Open Places (Apache 2.0).'],
];

const faqSections = [
  ['Are all clinics verified?', 'No. A listing may come from public datasets or a community suggestion. A verification label is shown only when supported and does not guarantee quality, licensing, or availability. Call to confirm details.'],
  ['Does Pawximity give medical advice?', 'No. Pawximity is a discovery and reminder tool, not a veterinary provider. Contact a licensed veterinary professional for medical advice or urgent care.'],
  ['What works offline?', 'Your pet details, care notes, saved providers, and reminders stay on your device. The latest successfully loaded emergency directory entries are cached for offline access; their contact and availability details may be outdated. Browsing and map requests need an internet connection.'],
  ['How do I suggest a missing shop?', 'In You, choose Suggest a Missing Shop and submit the available details. Suggestions are sent for moderation and are not automatically published or verified.'],
  ['How do I delete my account and data?', 'Open You → Cloud Backup & Account, sign in, choose Delete Account & Cloud Data, then review and confirm twice. If you cannot access the app, request deletion using the developer contact on the Google Play listing.'],
];

export default function YouScreen() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const { bottomNavClearance } = useResponsiveLayout();
  const { legal } = useLocalSearchParams<{ legal?: 'terms' | 'privacy' }>();
  const { refresh: refreshSavedProviders } = useSavedProviders();
  const [area, setArea] = useState('All Philippines');
  const [profile, setProfile] = useState<OwnerProfile>({ displayName: '', homeArea: 'All Philippines', photoUri: null, updatedAt: null });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [notificationStatus, setNotificationStatus] = useState('Checking');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [profilePickerVisible, setProfilePickerVisible] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [careOpen, setCareOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [suggestionOpen, setSuggestionOpen] = useState(false);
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
      void successHaptic();
      setProfile(saved);
      setProfileMessage('Profile saved on this device.');
      setProfileOpen(false);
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
        void successHaptic();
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

  function confirmAccountDeletion() {
    Alert.alert('Delete Account & Cloud Data?', 'This permanently deletes your account and synced information, then clears Pawximity data stored on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Continue', onPress: () => Alert.alert('Confirm permanent deletion', 'This action cannot be undone. Delete your Pawximity account and cloud data?', [
        { text: 'Keep account', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: () => { void deleteAccount(); } },
      ]) },
    ]);
  }

  async function deleteAccount() {
    setBackupBusy(true);
    setBackupError('');
    try {
      await deleteBackupAccount();
      setBackupUserEmail(null);
      setLastSynced(null);
      setProfile({ displayName: '', homeArea: 'All Philippines', photoUri: null, updatedAt: null });
      await refreshSavedProviders();
      setBackupOpen(false);
      Alert.alert('Account deleted', 'Your Pawximity account and cloud data were deleted, local app data was cleared, and you were signed out.');
    } catch (error) {
      const user = await getBackupUser().catch(() => null);
      setBackupUserEmail(user?.email ?? null);
      setBackupError(error instanceof Error ? error.message : 'Account deletion could not finish. Check your connection and try again.');
    } finally {
      setBackupBusy(false);
    }
  }

  const synced = Boolean(backupUserEmail && lastSynced);

  return (
    <Screen contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomNavClearance }]} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHero}>
          <Text accessibilityRole="header" style={styles.screenTitle}>You</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Edit profile and photo" onPress={() => setProfileOpen(true)} style={styles.avatarButton}>
            <View style={styles.avatar}>
              {profile.photoUri ? <Image accessibilityLabel="Owner profile photo" source={{ uri: profile.photoUri }} style={styles.avatarImage} /> : <OwnerPortrait />}
            </View>
            <View style={styles.cameraBadge}><Ionicons accessible={false} importantForAccessibility="no" name="camera" size={16} color={colors.surface} /></View>
          </Pressable>
          <Text style={styles.displayName}>{profile.displayName.trim() || 'Your profile'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Home area: ${profile.homeArea}. Edit profile`} onPress={() => setProfileOpen(true)} style={styles.homeAreaChip}>
            <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={16} color={colors.primary} />
            <Text style={styles.homeAreaLabel}>{profile.homeArea}</Text>
          </Pressable>
          <View accessible accessibilityLabel={synced ? `Synced, last synced ${lastSynced}` : 'Local only'} style={[styles.syncBadge, synced ? styles.syncBadgeSynced : styles.syncBadgeLocal]}>
            <Ionicons accessible={false} importantForAccessibility="no" name={synced ? 'cloud-done-outline' : 'phone-portrait-outline'} size={16} color={colors.primary} />
            <Text style={styles.syncBadgeLabel}>{synced ? 'Synced' : 'Local only'}</Text>
          </View>
          {profileMessage ? <Text accessibilityLiveRegion="polite" style={styles.profileMessage}>{profileMessage}</Text> : null}
        </View>

        <View style={styles.actionGroup}>
          <UtilityRow icon="person-outline" title="Edit Profile & Photo" detail="Name, home area, and optional photo" onPress={() => setProfileOpen(true)} />
          <View style={styles.separator} />
          <UtilityRow icon="cloud-outline" title="Cloud Backup & Account" detail={backupUserEmail ?? 'Sign in or create an account'} onPress={() => { setLegalAccepted(false); setBackupOpen(true); }} />
          <View style={styles.separator} />
          <UtilityRow icon="notifications-outline" title="Care Reminders & Directory Info" detail="Notifications, discovery area, and Pawximity info" onPress={() => setCareOpen(true)} />
          <View style={styles.separator} />
          <UtilityRow icon="add-circle-outline" title="Suggest a Missing Shop" detail="Add a clinic, groomer, pharmacy, or boarding service" onPress={() => setSuggestionOpen(true)} />
        </View>
        <View style={styles.brandFooter}><PawximityBrand compact /></View>
      </ScrollView>

      <Modal visible={profileOpen} animationType="slide" transparent onRequestClose={() => setProfileOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss profile editor" onPress={() => setProfileOpen(false)} style={StyleSheet.absoluteFill} />
          <KeyboardAvoidingView style={styles.keyboardAvoiding} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.sheetContent, { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]} keyboardShouldPersistTaps="handled" style={styles.sheet}>
            <SheetHeader title="Edit Profile & Photo" onClose={() => setProfileOpen(false)} />
            <OptionalPhotoControl uri={profile.photoUri} initials="" label="profile photo" onChange={(photoUri) => setProfile((current) => ({ ...current, photoUri }))} />
            <Text style={styles.fieldLabel}>Your name <Text style={styles.optional}>(optional)</Text></Text>
            <TextInput accessibilityLabel="Your name, optional" autoCapitalize="words" onChangeText={(displayName) => { setProfileMessage(''); setProfile((current) => ({ ...current, displayName })); }} placeholder="Name to show on your profile" placeholderTextColor={colors.textSecondary} style={styles.backupInput} value={profile.displayName} />
            <Text style={styles.fieldLabel}>Home city or area</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Home area: ${profile.homeArea}. Change home area`} onPress={() => setProfilePickerVisible(true)} style={styles.areaButton}>
              <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={20} color={colors.primary} />
              <Text style={styles.areaName}>{profile.homeArea}</Text>
              <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={18} color={colors.textSecondary} />
            </Pressable>
            <Text style={styles.backupHint}>Photo is optional and stays on this device.</Text>
            {profileMessage ? <Text accessibilityLiveRegion="polite" style={profileMessage.startsWith('Profile could') ? styles.backupError : styles.backupStatus}>{profileMessage}</Text> : null}
            <Button label={profileSaving ? 'Saving…' : 'Save profile'} onPress={() => { void saveProfile(); }} disabled={profileSaving} />
          </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal visible={backupOpen} animationType="slide" transparent onRequestClose={() => setBackupOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss cloud backup" onPress={() => setBackupOpen(false)} style={StyleSheet.absoluteFill} />
          <KeyboardAvoidingView style={styles.keyboardAvoiding} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.sheetContent, { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]} keyboardShouldPersistTaps="handled" style={styles.sheet}>
            <SheetHeader title="Cloud Backup & Account" onClose={() => setBackupOpen(false)} />
            <Text style={styles.backupDescription}>Your pets, reminders, saved providers, and profile stay on this device until you choose to sync.</Text>
            {backupUserEmail ? (
              <>
                <Text style={styles.backupStatus}>Signed in as {backupUserEmail}</Text>
                <View style={styles.syncStatusRow}><Text style={styles.backupStatus}>Last synced: </Text><Text style={styles.backupMetadata}>{lastSynced ?? 'Not synced yet'}</Text></View>
                <Button label={backupBusy ? 'Working…' : 'Sync now'} onPress={() => { void runBackupSync(); }} disabled={backupBusy} />
                <Button label="Sign out" variant="secondary" onPress={() => { void leaveBackup(); }} disabled={backupBusy} />
                <Button label={backupBusy ? 'Deleting…' : 'Delete Account & Cloud Data'} variant="secondary" onPress={confirmAccountDeletion} disabled={backupBusy} />
              </>
            ) : codeSent ? (
              <>
                <Text style={styles.backupStatus}>Enter the 6-digit code sent to {backupEmail.trim()}.</Text>
                <Text style={styles.backupHint}>If your code expires, request a new one below.</Text>
                <TextInput accessibilityLabel="6-digit email sign-in code" accessibilityHint="Enter the 6-digit code from your email." autoComplete="one-time-code" keyboardType="number-pad" maxLength={6} onChangeText={setOtp} placeholder="000000" placeholderTextColor={colors.textSecondary} style={styles.backupInput} value={otp} />
                <Button label={backupBusy ? 'Verifying…' : 'Verify code'} onPress={() => { void confirmCode(); }} disabled={backupBusy || otp.trim().length !== 6} />
                <Button label={backupBusy ? 'Sending…' : 'Resend code'} variant="secondary" onPress={() => { void requestCode(); }} disabled={backupBusy} />
                <Button label="Use another email" variant="secondary" onPress={() => { setCodeSent(false); setOtp(''); }} disabled={backupBusy} />
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>Email address</Text>
                <TextInput accessibilityLabel="Email address for cloud backup" accessibilityHint="Enter your email to receive a one-time sign-in code." autoCapitalize="none" autoComplete="email" keyboardType="email-address" onChangeText={setBackupEmail} placeholder="you@example.com" placeholderTextColor={colors.textSecondary} style={styles.backupInput} textContentType="emailAddress" value={backupEmail} />
                <Text style={styles.backupHint}>We’ll send a one-time code. New accounts are created after email verification.</Text>
                <LegalConsent accepted={legalAccepted} onToggle={() => setLegalAccepted((accepted) => !accepted)} onTerms={() => { setBackupOpen(false); setTermsOpen(true); }} onPrivacy={() => { setBackupOpen(false); setPrivacyOpen(true); }} />
                <Button label={backupBusy ? 'Sending code…' : 'Create account or sign in'} onPress={() => { void requestCode(); }} disabled={!legalAccepted || backupBusy || !backupEmail.trim().includes('@')} />
              </>
            )}
            {backupError ? <Text accessibilityRole="alert" style={styles.backupError}>{backupError}</Text> : null}
          </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal visible={careOpen} animationType="slide" transparent onRequestClose={() => setCareOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss care and directory information" onPress={() => setCareOpen(false)} style={StyleSheet.absoluteFill} />
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.sheetContent, { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]} style={styles.sheet}>
            <SheetHeader title="Care Reminders & Directory Info" onClose={() => setCareOpen(false)} />
            <Text style={styles.fieldLabel}>Appearance</Text>
            <View style={styles.appearanceOptions}>
              {(['system', 'light', 'dark'] as const).map((appearance) => <Pressable key={appearance} accessibilityRole="button" accessibilityState={{ selected: theme.appearance === appearance }} onPress={() => theme.setAppearance(appearance)} style={[styles.appearanceOption, theme.appearance === appearance && styles.appearanceSelected]}><Text style={[styles.appearanceLabel, theme.appearance === appearance && styles.appearanceLabelSelected]}>{appearance === 'system' ? 'System' : appearance === 'light' ? 'Light' : 'Dark'}</Text></Pressable>)}
            </View>
            <UtilityRow icon="location-outline" title="Discovery area" detail={area} onPress={() => { setCareOpen(false); setPickerVisible(true); }} />
            <UtilityRow icon="notifications-outline" title="Notification permissions" detail={notificationStatus} onPress={() => { void manageNotifications(); }} />
            <UtilityRow icon="information-circle-outline" title="About Pawximity" detail="About, data & verification standards" onPress={() => Alert.alert('About Pawximity', 'Pawximity helps pet owners discover pet care across the Philippines. Browsing is available without an account. Provider verification is shown only when verification data is available; sample listings and emergency directory drafts are not verified contact recommendations.')} />
            <UtilityRow icon="shield-checkmark-outline" title="Privacy Policy & Data Deletion" detail="Data use, account and deletion choices" onPress={() => { setCareOpen(false); setPrivacyOpen(true); }} />
            <UtilityRow icon="document-text-outline" title="Terms of Use & FAQ" detail="Directory disclaimers and common questions" onPress={() => { setCareOpen(false); setTermsOpen(true); }} />
          </ScrollView>
        </View>
      </Modal>
      <Modal visible={privacyOpen || legal === 'privacy'} animationType="slide" transparent onRequestClose={() => { setPrivacyOpen(false); if (legal === 'privacy') router.setParams({ legal: undefined }); }}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss privacy policy" onPress={() => { setPrivacyOpen(false); if (legal === 'privacy') router.setParams({ legal: undefined }); }} style={StyleSheet.absoluteFill} />
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.sheetContent, { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]} style={styles.sheet}>
            <SheetHeader title="Privacy Policy & Data Deletion" onClose={() => { setPrivacyOpen(false); if (legal === 'privacy') router.setParams({ legal: undefined }); }} />
            <Text style={styles.backupHint}>Last updated December 4, 2026</Text>
            {privacySections.map(([heading, body]) => <View key={heading} style={styles.privacySection}><Text style={styles.fieldLabel}>{heading}</Text><Text style={styles.backupDescription}>{body}</Text></View>)}
          </ScrollView>
        </View>
      </Modal>
      <Modal visible={termsOpen || legal === 'terms'} animationType="slide" transparent onRequestClose={() => { setTermsOpen(false); if (legal === 'terms') router.setParams({ legal: undefined }); }}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss terms and FAQ" onPress={() => { setTermsOpen(false); if (legal === 'terms') router.setParams({ legal: undefined }); }} style={StyleSheet.absoluteFill} />
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.sheetContent, { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]} style={styles.sheet}>
            <SheetHeader title="Terms of Use & FAQ" onClose={() => { setTermsOpen(false); if (legal === 'terms') router.setParams({ legal: undefined }); }} />
            <Text style={styles.backupHint}>Last updated December 24, 2026</Text>
            {termsSections.map(([heading, body]) => <View key={heading} style={styles.privacySection}><Text style={styles.fieldLabel}>{heading}</Text><Text style={styles.backupDescription}>{body}</Text></View>)}
            <Text accessibilityRole="header" style={styles.fieldLabel}>Frequently asked questions</Text>
            {faqSections.map(([question, answer]) => <View key={question} style={styles.privacySection}><Text style={styles.fieldLabel}>{question}</Text><Text style={styles.backupDescription}>{answer}</Text></View>)}
          </ScrollView>
        </View>
      </Modal>
      <CommunityProviderSuggestionSheet visible={suggestionOpen} onClose={() => setSuggestionOpen(false)} onOpenTerms={() => { setSuggestionOpen(false); setTermsOpen(true); }} onOpenPrivacy={() => { setSuggestionOpen(false); setPrivacyOpen(true); }} />
      <AreaPicker visible={pickerVisible} selectedArea={area} onClose={() => setPickerVisible(false)} onSelect={(selectedArea) => { void chooseArea(selectedArea); }} />
      <AreaPicker visible={profilePickerVisible} selectedArea={profile.homeArea} onClose={() => setProfilePickerVisible(false)} onSelect={(homeArea) => { setProfile((current) => ({ ...current, homeArea })); setProfilePickerVisible(false); }} />
    </Screen>
  );
}

function UtilityRow({ icon, title, detail, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; detail: string; onPress: () => void }) {
  const theme = useAppTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Ionicons accessible={false} name={icon} size={22} color={colors.accentPrimary} />
      <View style={styles.rowCopy}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowDetail}>{detail}</Text></View>
      <Ionicons accessible={false} name="chevron-forward" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const theme = useAppTheme();
  const styles = createStyles(theme);
  return (
    <View style={styles.sheetHeader}>
      <Text accessibilityRole="header" style={styles.sheetTitle}>{title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`Close ${title}`} onPress={onClose} style={styles.closeButton}>
        <Ionicons accessible={false} importantForAccessibility="no" name="close" size={22} color={theme.colors.textPrimary} />
      </Pressable>
    </View>
  );
}

function createStyles({ colors, overlays }: AppTheme) {
return StyleSheet.create({
  screenContent: { paddingTop: 0 },
  content: { flexGrow: 1, gap: spacing.lg, paddingTop: spacing.sm, paddingHorizontal: spacing.md },
  brandFooter: { alignSelf: 'center', marginTop: 'auto', paddingTop: spacing.md, opacity: 0.78 },
  profileHero: { alignItems: 'center', gap: spacing.md, paddingBottom: spacing.md },
  screenTitle: { ...typography.h2, color: colors.textPrimary, alignSelf: 'flex-start' },
  avatarButton: { width: 104, height: 104, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  avatarImage: { width: '100%', height: '100%' },
  cameraBadge: { position: 'absolute', right: 0, bottom: 0, width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.primary },
  displayName: { ...typography.screenTitle, color: colors.textPrimary, textAlign: 'center' },
  homeAreaChip: { minHeight: 48, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: colors.primarySoft, borderRadius: radii.pill },
  homeAreaLabel: { ...typography.bodySmall, color: colors.primary, flexShrink: 1 },
  syncBadge: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radii.pill },
  syncBadgeSynced: { backgroundColor: colors.primarySoft },
  syncBadgeLocal: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  syncBadgeLabel: { ...typography.caption, color: colors.textPrimary },
  profileMessage: { ...typography.caption, color: colors.textSecondary },
  actionGroup: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radii.card, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  separator: { height: 1, backgroundColor: colors.background, marginLeft: 44 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: overlays.scrim },
  keyboardAvoiding: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '92%', backgroundColor: overlays.sheet.backgroundColor, borderColor: overlays.sheet.borderColor, borderTopWidth: overlays.sheet.borderWidth, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl },
  sheetContent: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xl },
  sheetHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  sheetTitle: { ...typography.h2, color: colors.textPrimary, flex: 1 },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  areaButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface },
  areaName: { ...typography.body, color: colors.textPrimary, flex: 1 },
  fieldLabel: { ...typography.bodySmall, fontFamily: fonts.semibold, color: colors.textPrimary, marginTop: spacing.xs },
  optional: { fontFamily: fonts.regular, color: colors.textSecondary },
  backupDescription: { ...typography.bodySmall, color: colors.textSecondary },
  privacySection: { gap: spacing.xs },
  backupStatus: { ...typography.bodySmall, color: colors.textSecondary },
  backupMetadata: { ...typography.tabular, color: colors.textSecondary, flexShrink: 1 },
  syncStatusRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  backupHint: { ...typography.caption, color: colors.textSecondary },
  backupInput: { minHeight: 52, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: spacing.md, color: colors.textPrimary, ...typography.body },
  backupError: { ...typography.bodySmall, color: colors.error },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.sm },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { ...typography.cardTitle, color: colors.textPrimary },
  rowDetail: { ...typography.bodySmall, color: colors.textSecondary },
  appearanceOptions: { flexDirection: 'row', gap: spacing.sm },
  appearanceOption: { minHeight: 48, flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.surface },
  appearanceSelected: { backgroundColor: colors.primarySoft },
  appearanceLabel: { ...typography.control, color: colors.textSecondary },
  appearanceLabelSelected: { color: colors.textPrimary },
  pressed: { opacity: 0.72 },
});
}
