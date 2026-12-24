import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle } from 'react-native-svg';
import { router } from 'expo-router';
import Animated, { ReduceMotion, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  type ListRenderItemInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clearCompletedCareReminders, completeCareReminder, createCareReminder, createPet, deletePet, listCareReminders, listPets, setCareReminderNotificationId, updateCareReminder, updatePet, type CareReminder, type CareReminderInput, type PetProfile, type PetProfileInput, type PetSpecies, type ReminderCategory } from '@/features/pets/store';
import { cancelCareReminderNotification, scheduleCareReminder } from '@/features/pets/notifications';
import { getBackupUser } from '@/features/sync/backup';
import { borders, fonts, radii, spacing, typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { OptionalPhotoControl } from '@/shared/ui/OptionalPhotoControl';
import { PetPortrait } from '@/shared/ui/IllustratedPlaceholders';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { successHaptic } from '@/shared/utils/haptics';

const speciesOptions: PetSpecies[] = ['Dog', 'Cat', 'Other'];
const reminderCategories: ReminderCategory[] = ['Vaccine', 'Deworming', 'Tick & Flea', 'Grooming', 'Checkup'];
const emptyForm: PetProfileInput = {
  name: '', species: 'Dog', breed: null, birthDate: null, ageLabel: null, weightKg: null, careNotes: null, photoUri: null,
};
const reminderTitleExamples: Record<ReminderCategory, string> = {
  Vaccine: 'e.g. Rabies Booster',
  Deworming: 'e.g. Deworming',
  'Tick & Flea': 'e.g. Monthly tick treatment',
  Grooming: 'e.g. Bath and trim',
  Checkup: 'e.g. Annual checkup',
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const progressCircumference = 2 * Math.PI * 24;
const progressStyles = StyleSheet.create({
  group: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  label: { position: 'absolute', ...typography.caption, fontFamily: fonts.semibold },
});

function CareProgressRing({ progress, completedCount, dueCount, total }: { progress: number; completedCount: number; dueCount: number; total: number }) {
  const colors = useAppTheme().colors;
  const percentage = Math.round(progress * 100);
  const progressValue = useSharedValue(0);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: progressCircumference * (1 - progressValue.value) }));

  useEffect(() => {
    progressValue.value = withTiming(progress, { duration: 420, reduceMotion: ReduceMotion.System });
  }, [progress, progressValue]);

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Care reminder completion: ${percentage} percent; ${completedCount} of ${total} reminders completed; ${dueCount} due`} accessibilityValue={{ min: 0, max: 100, now: percentage }} style={progressStyles.group}>
      <Svg width={60} height={60} accessible={false} importantForAccessibility="no">
        <Circle cx="30" cy="30" r="24" fill="none" stroke={colors.onPrimary} strokeOpacity={0.24} strokeWidth="5" />
        <AnimatedCircle cx="30" cy="30" r="24" fill="none" stroke={colors.onPrimary} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${progressCircumference}`} rotation="-90" origin="30, 30" animatedProps={animatedProps} />
      </Svg>
      <Text accessible={false} style={[progressStyles.label, { color: colors.onPrimary }]}>{percentage}%</Text>
    </View>
  );
}

function todayDate() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function formatReminderDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function PetsScreen() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { horizontalPadding, bottomNavClearance, isTablet } = useResponsiveLayout();
  const [pets, setPets] = useState<PetProfile[]>([]);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [careReminders, setCareReminders] = useState<CareReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<PetProfile | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PetProfileInput>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderPet, setReminderPet] = useState<PetProfile | null>(null);
  const [editingReminder, setEditingReminder] = useState<CareReminder | null>(null);
  const [reminderForm, setReminderForm] = useState<CareReminderInput>({
    petId: '', title: '', category: 'Vaccine', dueDate: todayDate(), repeatIntervalDays: null,
  });
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [counterPetId, setCounterPetId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [nextPets, nextReminders] = await Promise.all([listPets(), listCareReminders()]);
      setPets(nextPets);
      setCareReminders(nextReminders);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load pet profiles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([listPets(), listCareReminders()])
      .then(([items, reminders]) => {
        if (active) {
          setPets(items);
          setCareReminders(reminders);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load pets and reminders.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    getBackupUser().then((user) => { if (active) setSignedIn(Boolean(user)); }).catch(() => { if (active) setSignedIn(false); });
    return () => { active = false; };
  }, []);

  const openForm = useCallback((pet?: PetProfile) => {
    setEditing(pet ?? null);
    setForm(pet ? {
      name: pet.name, species: pet.species, breed: pet.breed, birthDate: pet.birthDate,
      ageLabel: pet.ageLabel, weightKg: pet.weightKg, careNotes: pet.careNotes,
      photoUri: pet.photoUri,
    } : emptyForm);
    setFormError(null);
    setFormOpen(true);
  }, []);

  async function save() {
    if (!form.name.trim()) {
      setFormError('Enter your pet’s name.');
      return;
    }
    if (form.weightKg !== null && (!Number.isFinite(form.weightKg) || form.weightKg <= 0)) {
      setFormError('Enter a weight greater than zero, or leave it blank.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const clean: PetProfileInput = {
        ...form,
        name: form.name.trim(),
        breed: form.breed?.trim() || null,
        ageLabel: form.ageLabel?.trim() || null,
        weightKg: form.weightKg,
        careNotes: form.careNotes?.trim() || null,
      };
      if (editing) await updatePet(editing.id, clean);
      else await createPet(clean);
      void successHaptic();
      setFormOpen(false);
      await refresh();
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Unable to save this pet. Try again.');
    } finally {
      setSaving(false);
    }
  }

  const openReminderForm = useCallback((pet: PetProfile, reminder?: CareReminder) => {
    setReminderPet(pet);
    setEditingReminder(reminder ?? null);
    setReminderForm(reminder ? {
      petId: pet.id,
      title: reminder.title,
      category: reminder.category,
      dueDate: reminder.dueDate,
      repeatIntervalDays: reminder.repeatIntervalDays,
    } : {
      petId: pet.id,
      title: '',
      category: 'Vaccine',
      dueDate: todayDate(),
      repeatIntervalDays: null,
    });
    setReminderError(null);
    setReminderOpen(true);
  }, []);

  async function saveReminder() {
    if (!reminderPet) return;
    setSaving(true);
    setReminderError(null);
    try {
      const reminder = editingReminder
        ? await updateCareReminder(editingReminder.id, reminderForm)
        : await createCareReminder(reminderForm);
      const previousNotificationId = editingReminder?.notificationId ?? null;
      setReminderOpen(false);
      await refresh();
      void syncReminderNotification(reminder, reminderPet.name, previousNotificationId);
    } catch (cause) {
      setReminderError(cause instanceof Error ? cause.message : 'Unable to save this reminder. Try again.');
    } finally {
      setSaving(false);
    }
  }

  async function syncReminderNotification(reminder: CareReminder, petName: string, previousId: string | null) {
    await cancelCareReminderNotification(previousId);
    const notificationId = await scheduleCareReminder(reminder, petName);
    try {
      await setCareReminderNotificationId(reminder.id, notificationId);
    } catch {
      await cancelCareReminderNotification(notificationId);
    }
  }

  const markReminderDone = useCallback(async (reminder: CareReminder) => {
    try {
      const nextReminder = await completeCareReminder(reminder.id);
      void successHaptic();
      void cancelCareReminderNotification(reminder.notificationId);
      await refresh();
      if (nextReminder) {
        const petName = pets.find((pet) => pet.id === nextReminder.petId)?.name ?? 'Your pet';
        void syncReminderNotification(nextReminder, petName, null);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to complete this reminder.');
    }
  }, [pets, refresh]);

  const clearCareHistory = useCallback(() => Alert.alert('Clear care history?', 'Completed reminders will be removed from this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear history', style: 'destructive', onPress: () => { void clearCompletedCareReminders().then(refresh).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Unable to clear care history.')); } },
  ]), [refresh]);

  const confirmRemove = useCallback((pet: PetProfile) => {
    Alert.alert('Remove pet profile?', `${pet.name}’s profile will be deleted from this device.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => {
        const petReminders = careReminders.filter((reminder) => reminder.petId === pet.id);
        void deletePet(pet.id).then(() => {
          petReminders.forEach((reminder) => void cancelCareReminderNotification(reminder.notificationId));
          return refresh();
        }).catch((cause: unknown) => {
          setError(cause instanceof Error ? cause.message : 'Unable to remove this pet.');
        });
      } },
    ]);
  }, [careReminders, refresh]);

  const renderPet = useCallback(({ item: pet }: ListRenderItemInfo<PetProfile>) => {
    const petReminders = careReminders.filter((reminder) => reminder.petId === pet.id && !reminder.completedAt);
    const completedCount = careReminders.filter((reminder) => reminder.petId === pet.id && reminder.completedAt).length;
    const dueCount = petReminders.filter((reminder) => reminder.dueDate <= todayDate()).length;
    const reminderTotal = completedCount + petReminders.length;
    const progress = reminderTotal ? completedCount / reminderTotal : 0;
    const counterOpen = counterPetId === pet.id;
    return (
      <View style={[styles.cardShadow, isTablet && { flex: 1 }]}>
        <View style={styles.card}>
          <View style={styles.passportBand}>
            <View style={styles.petAvatar}>
              {pet.photoUri ? <Image accessibilityLabel={`${pet.name} photo`} source={{ uri: pet.photoUri }} style={styles.petAvatarImage} /> : <PetPortrait species={pet.species} size={72} />}
            </View>
            <View style={styles.petTitleGroup}>
              <Text accessibilityRole="header" style={styles.petName}>{pet.name}</Text>
              <Text style={styles.passportLabel}>DIGITAL PET ID</Text>
            </View>
            <CareProgressRing progress={progress} completedCount={completedCount} dueCount={dueCount} total={reminderTotal} />
          </View>
          <View style={styles.passportContent}>
            <View style={styles.passportMetaRow}>
              <View style={styles.statusPill}><Ionicons accessible={false} importantForAccessibility="no" name={dueCount ? 'time-outline' : 'checkmark-circle-outline'} size={16} color={colors.textPrimary} /><Text numberOfLines={2} maxFontSizeMultiplier={1.35} style={styles.statusPillText}>{dueCount ? `${dueCount} due` : petReminders.length ? 'Upcoming care' : 'Care on track'}</Text></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${counterOpen ? 'Hide' : 'Show'} ${pet.name} vet counter card`} accessibilityState={{ expanded: counterOpen }} onPress={() => setCounterPetId(counterOpen ? null : pet.id)} style={({ pressed }) => [styles.counterToggle, pressed && styles.pressed]}>
                <Ionicons accessible={false} importantForAccessibility="no" name="medkit-outline" size={16} color={colors.primary} /><Text numberOfLines={2} maxFontSizeMultiplier={1.35} style={styles.counterToggleLabel}>{counterOpen ? 'Hide Vet Card' : 'Vet Counter Card'}</Text>
              </Pressable>
            </View>
            {counterOpen ? <View accessibilityLabel={`${pet.name} veterinary handoff details`} style={styles.counterCard}>
              <Text style={styles.counterKicker}>VETERINARY HANDOFF</Text>
              <Text accessibilityRole="header" style={styles.counterName}>{pet.name}</Text>
              <Text style={styles.counterDetail}>{[pet.species, pet.breed].filter(Boolean).join(' · ')}</Text>
              <View style={styles.counterFacts}>
                {pet.ageLabel ? <Text style={styles.counterFact}>AGE  {pet.ageLabel}</Text> : pet.birthDate ? <Text style={styles.counterFact}>BORN  {pet.birthDate}</Text> : null}
                {pet.weightKg !== null ? <Text style={styles.counterFact}>WEIGHT  {pet.weightKg} kg</Text> : null}
              </View>
              {pet.careNotes ? <Text style={styles.counterNotes}>{pet.careNotes}</Text> : <Text style={styles.counterNotes}>No care notes added.</Text>}
            </View> : null}
            <View style={styles.details}>
              <View style={styles.speciesPill}><Text style={styles.speciesText}>{pet.species}</Text></View>
              {pet.breed ? <View style={styles.speciesPill}><Text style={styles.speciesText}>{pet.breed}</Text></View> : null}
              {pet.ageLabel ? <View style={styles.speciesPill}><Text style={styles.speciesText}>{pet.ageLabel}</Text></View> : pet.birthDate ? <View style={styles.speciesPill}><Text style={styles.speciesText}>Born {pet.birthDate}</Text></View> : null}
              {pet.weightKg !== null ? <View style={styles.speciesPill}><Text style={styles.speciesText}>{pet.weightKg} kg</Text></View> : null}
            </View>
            {pet.careNotes ? <View style={styles.notes}><Text style={styles.notesLabel}>CARE NOTES</Text><Text style={styles.notesText}>{pet.careNotes}</Text></View> : null}
            <View style={styles.reminderSection}>
              <View style={styles.reminderHeader}>
                <Text accessibilityRole="header" style={styles.reminderHeading}>Next Care</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={`Add care reminder for ${pet.name}`} onPress={() => openReminderForm(pet)} style={({ pressed }) => [styles.addReminderButton, pressed && styles.pressed]}>
                  <Text style={styles.addReminderLabel}>+ Add reminder</Text>
                </Pressable>
              </View>
              {petReminders.length ? petReminders.map((reminder) => {
                const overdue = reminder.dueDate < todayDate();
                return (
                  <View key={reminder.id} style={styles.reminderItem}>
                    <View style={styles.reminderInfo}>
                      <View style={styles.reminderTitleRow}>
                        <Text style={styles.reminderTitle}>{reminder.title}</Text>
                        <Badge label={overdue ? 'Overdue' : 'Upcoming'} tone={overdue ? 'warning' : 'success'} />
                      </View>
                      <View style={styles.reminderMeta}><Text style={styles.detailText}>{reminder.category}</Text><Text style={styles.petMetadata}>{formatReminderDate(reminder.dueDate)}</Text></View>
                      <View style={styles.reminderActions}>
                        <Button label="Edit" variant="secondary" onPress={() => openReminderForm(pet, reminder)} style={styles.reminderAction} />
                        <Button label="Mark done" onPress={() => { void markReminderDone(reminder); }} style={styles.reminderAction} />
                      </View>
                    </View>
                  </View>
                );
              }) : <Text style={styles.noReminders}>Nothing due yet. Add a reminder to keep care on track.</Text>}
            </View>
            <View style={styles.actions}>
              <Button label="Edit" variant="secondary" onPress={() => openForm(pet)} style={styles.actionButton} />
              <Button label="Remove" variant="secondary" onPress={() => confirmRemove(pet)} style={[styles.actionButton, styles.removeButton]} />
            </View>
          </View>
        </View>
      </View>
    );
  }, [careReminders, colors, confirmRemove, counterPetId, isTablet, markReminderDone, openForm, openReminderForm, styles]);

  return (
    <Screen contentStyle={{ paddingHorizontal: 0 }}>
      <FlatList
        key={isTablet ? 'pets-grid-2' : 'pets-list-1'}
        numColumns={isTablet ? 2 : 1}
        columnWrapperStyle={isTablet ? { gap: 12 } : undefined}
        data={loading || error ? [] : pets}
        renderItem={renderPet}
        keyExtractor={(pet) => pet.id}
        contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding, paddingBottom: bottomNavClearance }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <>
        <View style={styles.header}>
          <ScreenHeader title="Pets" description="A little home for all their care details." style={styles.headerText} />
          {!loading && pets.length > 0 ? <Button label="+ Add pet" onPress={() => openForm()} style={styles.headerButton} /> : null}
        </View>
        {signedIn === false ? (
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/you')} style={styles.backupPrompt}>
            <Ionicons accessible={false} name="cloud-outline" size={18} color={colors.leaf800} />
            <Text style={styles.backupPromptText}>Your pets stay on this device. Visit You to sign in and back them up.</Text>
            <Text style={styles.backupPromptAction}>Go to You</Text>
          </Pressable>
        ) : null}
        {loading ? <LoadingState message="Loading pet profiles..." /> : null}
        {error ? (
          <ErrorState title="Unable to load pets" description={error} onRetry={() => { void refresh(); }} retryLabel="Try again" />
        ) : null}
        {!loading && !error && pets.length === 0 ? (
          <View style={styles.empty}>
            <EmptyState
              icon="paw-outline"
              title="Every good story starts with a name."
              description="Add your pet’s profile to keep their little details and care notes close by."
              actionLabel="+ Add a pet"
              onAction={() => openForm()}
            />
          </View>
        ) : null}
          </>
        )}
        ListFooterComponent={careReminders.some(({ completedAt }) => completedAt) ? (
          <View style={styles.historySection}>
            <View style={styles.reminderHeader}>
              <Text accessibilityRole="header" style={styles.reminderHeading}>Care History</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Clear completed care history" onPress={clearCareHistory} style={({ pressed }) => [styles.addReminderButton, pressed && styles.pressed]}>
                <Text style={[styles.addReminderLabel, { color: colors.error }]}>Clear history</Text>
              </Pressable>
            </View>
            {careReminders.filter(({ completedAt }) => completedAt).sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')).map((reminder) => (
              <View key={reminder.id} style={styles.historyItem}>
                <View style={styles.reminderInfo}>
                  <Text style={styles.reminderTitle}>{reminder.title}</Text>
                  <Text style={styles.reminderMeta}>{pets.find(({ id }) => id === reminder.petId)?.name ?? 'Pet'} · Completed {formatReminderDate((reminder.completedAt ?? '').slice(0, 10))}</Text>
                </View>
                <Ionicons accessible={false} importantForAccessibility="no" name="checkmark-circle" size={20} color={colors.success} />
              </View>
            ))}
          </View>
        ) : undefined}
      />
      <Modal visible={formOpen} animationType="slide" transparent onRequestClose={() => setFormOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss pet form" onPress={() => setFormOpen(false)} style={StyleSheet.absoluteFill} />
          <KeyboardAvoidingView style={styles.keyboardAvoiding} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.formContent, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]} keyboardShouldPersistTaps="handled" style={styles.sheet}>
            <View style={styles.modalHeader}>
              <Text accessibilityRole="header" style={styles.modalTitle}>{editing ? 'Edit pet' : 'Add a pet'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close pet form" onPress={() => setFormOpen(false)} style={styles.closeButton}>
                <Ionicons accessible={false} importantForAccessibility="no" name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
            <OptionalPhotoControl
              uri={form.photoUri ?? null}
              initials=""
              fallbackIcon="paw"
              species={form.species}
              label="pet photo"
              onChange={(photoUri) => setForm((current) => ({ ...current, photoUri }))}
            />
            <Text style={styles.fieldLabel}>Pet’s name *</Text>
            <TextInput accessibilityLabel="Pet’s name, required" autoCapitalize="words" value={form.name} onChangeText={(name) => setForm((current) => ({ ...current, name }))} placeholder="e.g. Mochi" placeholderTextColor={colors.textTertiary} style={styles.input} returnKeyType="next" />
            <Text style={styles.fieldLabel}>Species *</Text>
            <View style={styles.speciesOptions}>
              {speciesOptions.map((species) => {
                const selected = form.species === species;
                return (
                  <Pressable key={species} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => setForm((current) => ({ ...current, species }))} style={[styles.speciesOption, selected && styles.speciesOptionSelected]}>
                    <Text style={[styles.speciesOptionText, selected && styles.speciesOptionTextSelected]}>{species}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.fieldLabel}>Breed <Text style={styles.optional}>(optional)</Text></Text>
            <TextInput accessibilityLabel="Breed, optional" value={form.breed ?? ''} onChangeText={(breed) => setForm((current) => ({ ...current, breed }))} placeholder="e.g. Aspin" placeholderTextColor={colors.textTertiary} style={styles.input} returnKeyType="next" />
            <Text style={styles.fieldLabel}>Age or birthday <Text style={styles.optional}>(optional)</Text></Text>
            <TextInput accessibilityLabel="Age or birthday, optional" value={form.ageLabel ?? ''} onChangeText={(ageLabel) => setForm((current) => ({ ...current, ageLabel, birthDate: null }))} placeholder="e.g. 2 years old or 2022-05-14" placeholderTextColor={colors.textTertiary} style={styles.input} returnKeyType="next" />
            <Text style={styles.fieldLabel}>Weight in kg <Text style={styles.optional}>(optional)</Text></Text>
            <TextInput accessibilityLabel="Weight in kilograms, optional" keyboardType="decimal-pad" value={form.weightKg?.toString() ?? ''} onChangeText={(value) => setForm((current) => ({ ...current, weightKg: value.trim() ? Number(value) : null }))} placeholder="e.g. 4.5" placeholderTextColor={colors.textTertiary} style={styles.input} />
            <Text style={styles.fieldLabel}>Care notes <Text style={styles.optional}>(optional)</Text></Text>
            <Text style={styles.helper}>Allergies, vet reminders, or anything helpful to remember.</Text>
            <TextInput accessibilityLabel="Care notes, optional" multiline value={form.careNotes ?? ''} onChangeText={(careNotes) => setForm((current) => ({ ...current, careNotes }))} placeholder="Add a note" placeholderTextColor={colors.textTertiary} style={[styles.input, styles.notesInput]} textAlignVertical="top" />
            {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
            <Button label={saving ? 'Saving…' : editing ? 'Save changes' : 'Add pet'} onPress={() => { void save(); }} disabled={saving} />
          </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
      <Modal visible={reminderOpen} animationType="slide" transparent onRequestClose={() => setReminderOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss reminder form" onPress={() => setReminderOpen(false)} style={StyleSheet.absoluteFill} />
          <KeyboardAvoidingView style={styles.keyboardAvoiding} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView accessibilityViewIsModal contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled" style={styles.sheet}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleGroup}>
                <Text accessibilityRole="header" style={styles.modalTitle}>{editingReminder ? 'Edit reminder' : 'Add a reminder'}</Text>
                <Text style={styles.helper}>{reminderPet ? `For ${reminderPet.name}` : 'Pet care'}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Close reminder form" onPress={() => setReminderOpen(false)} style={styles.closeButton}>
                <Ionicons accessible={false} importantForAccessibility="no" name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
            <Text style={styles.fieldLabel}>Care type</Text>
            <View style={styles.reminderCategories}>
              {reminderCategories.map((category) => {
                const selected = reminderForm.category === category;
                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    key={category}
                    onPress={() => setReminderForm((current) => ({ ...current, category }))}
                    style={({ pressed }) => [styles.categoryChip, selected && styles.categoryChipSelected, pressed && styles.pressed]}
                  >
                    <Text style={[styles.categoryChipText, selected && styles.categoryChipTextSelected]}>{category}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.fieldLabel}>Reminder title *</Text>
            <TextInput
              accessibilityLabel="Reminder title, required"
              autoCapitalize="words"
              onChangeText={(title) => setReminderForm((current) => ({ ...current, title }))}
              placeholder={reminderTitleExamples[reminderForm.category]}
              placeholderTextColor={colors.textSecondary}
              returnKeyType="next"
              style={styles.input}
              value={reminderForm.title}
            />
            <Text style={styles.fieldLabel}>Due date *</Text>
            <TextInput
              accessibilityLabel="Due date, required, year month day"
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
              maxLength={10}
              onChangeText={(dueDate) => setReminderForm((current) => ({ ...current, dueDate }))}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              value={reminderForm.dueDate}
            />
            <Text style={styles.helper}>Enter the date as year-month-day.</Text>
            <View style={styles.repeatToggle}>
              <View style={styles.repeatCopy}>
                <Text style={styles.fieldLabel}>Repeat after completion</Text>
                <Text style={styles.helper}>Create the next reminder when you mark this one done.</Text>
              </View>
              <Switch
                accessibilityLabel="Repeat reminder after completion"
                onValueChange={(enabled) => setReminderForm((current) => ({
                  ...current,
                  repeatIntervalDays: enabled ? current.repeatIntervalDays ?? 30 : null,
                }))}
                thumbColor={reminderForm.repeatIntervalDays ? colors.primary : colors.surface}
                trackColor={{ false: colors.border, true: colors.primarySoft }}
                ios_backgroundColor={colors.border}
                value={reminderForm.repeatIntervalDays !== null}
              />
            </View>
            {reminderForm.repeatIntervalDays !== null ? (
              <>
                <Text style={styles.fieldLabel}>Repeat interval (days)</Text>
                <TextInput
                  accessibilityLabel="Repeat interval in days"
                  keyboardType="number-pad"
                  onChangeText={(value) => setReminderForm((current) => ({ ...current, repeatIntervalDays: value ? Number(value) : 0 }))}
                  style={styles.input}
                  value={String(reminderForm.repeatIntervalDays)}
                />
              </>
            ) : null}
            {reminderError ? <Text accessibilityRole="alert" style={styles.formError}>{reminderError}</Text> : null}
            <Button label={saving ? 'Saving…' : editingReminder ? 'Save reminder' : 'Add reminder'} onPress={() => { void saveReminder(); }} disabled={saving} />
          </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </Screen>
  );
}

function createStyles({ colors, shadows, overlays }: AppTheme) {
return StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  headerText: { flex: 1 },
  headerButton: { paddingHorizontal: spacing.md },
  empty: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  cardShadow: { borderRadius: radii.card, borderCurve: 'continuous' },
  card: { overflow: 'hidden', backgroundColor: colors.surface, borderColor: colors.border, borderWidth: borders.width, borderRadius: radii.card, borderCurve: 'continuous' },
  passportBand: { minHeight: 104, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, backgroundColor: colors.primarySoft },
  passportContent: { padding: spacing.md, gap: spacing.md },
  petAvatar: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.clay100 },
  petAvatarImage: { width: '100%', height: '100%' },
  petTitleGroup: { flex: 1, alignItems: 'flex-start' },
  petName: { ...typography.cardTitle, color: colors.textPrimary },
  passportLabel: { ...typography.caption, color: colors.textSecondary, letterSpacing: 0.8 },
  passportMetaRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.xs },
  statusPill: { minHeight: 40, flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, backgroundColor: colors.primarySoft, borderRadius: radii.pill },
  statusPillText: { ...typography.caption, color: colors.textPrimary, fontFamily: fonts.semibold, flexShrink: 1 },
  counterToggle: { minHeight: 48, flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill },
  counterToggleLabel: { ...typography.caption, color: colors.primary, fontFamily: fonts.semibold, flexShrink: 1 },
  counterCard: { gap: spacing.sm, padding: spacing.md, backgroundColor: colors.primarySoft, borderRadius: radii.card },
  counterKicker: { ...typography.caption, color: colors.primary, letterSpacing: 1 },
  counterName: { ...typography.cardTitle, color: colors.textPrimary },
  counterDetail: { ...typography.h3, color: colors.textPrimary },
  counterFacts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  counterFact: { ...typography.body, color: colors.textPrimary, fontFamily: fonts.semibold },
  counterNotes: { ...typography.body, color: colors.textPrimary },
  speciesPill: { minHeight: 32, justifyContent: 'center', backgroundColor: colors.clay100, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  speciesText: { ...typography.caption, color: colors.textPrimary },
  details: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  detailText: { ...typography.bodySmall, color: colors.textSecondary },
  petMetadata: { ...typography.tabular, color: colors.textSecondary },
  reminderMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  backupPrompt: { minHeight: 48, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  backupPromptText: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
  backupPromptAction: { ...typography.caption, color: colors.lagoon800 },
  notes: { gap: spacing.xs },
  notesLabel: { ...typography.caption, color: colors.textSecondary, letterSpacing: 0.5 },
  notesText: { ...typography.bodySmall, color: colors.textPrimary },
  reminderSection: { gap: spacing.md, paddingTop: spacing.md },
  historySection: { gap: spacing.sm, paddingTop: spacing.md },
  historyItem: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.md },
  reminderHeader: { minHeight: 48, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingVertical: spacing.xs },
  reminderHeading: { ...typography.h3, color: colors.textPrimary },
  addReminderButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.md },
  addReminderLabel: { ...typography.bodySmall, color: colors.primary, fontFamily: fonts.semibold },
  reminderItem: { padding: spacing.md, backgroundColor: colors.background, borderRadius: radii.md },
  reminderInfo: { gap: spacing.sm },
  reminderTitleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  reminderTitle: { ...typography.body, color: colors.textPrimary, fontFamily: fonts.semibold, flex: 1 },
  reminderActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  reminderAction: { minHeight: 48, flex: 1 },
  noReminders: { ...typography.bodySmall, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionButton: { minHeight: 48, flex: 1 },
  removeButton: { borderColor: colors.border },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: overlays.scrim },
  keyboardAvoiding: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '92%', backgroundColor: overlays.sheet.backgroundColor, borderColor: overlays.sheet.borderColor, borderTopWidth: overlays.sheet.borderWidth, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl },
  formContent: { gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.xl },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  modalTitle: { ...typography.screenTitle, color: colors.textPrimary },
  modalTitleGroup: { flex: 1, gap: spacing.xs },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { ...typography.bodySmall, fontFamily: fonts.semibold, color: colors.textPrimary, marginTop: spacing.sm },
  optional: { fontFamily: fonts.regular, color: colors.textSecondary },
  helper: { ...typography.caption, color: colors.textSecondary },
  input: { minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: borders.width, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface, color: colors.textPrimary, ...typography.body },
  notesInput: { minHeight: 96 },
  speciesOptions: { flexDirection: 'row', gap: spacing.sm },
  speciesOption: { minHeight: 48, minWidth: 76, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', borderWidth: borders.width, borderColor: colors.border, borderRadius: radii.pill, backgroundColor: colors.surface },
  speciesOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  speciesOptionText: { ...typography.bodySmall, color: colors.textSecondary },
  speciesOptionTextSelected: { color: colors.textPrimary, fontFamily: fonts.semibold },
  reminderCategories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryChip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: borders.width, borderColor: colors.border, borderRadius: radii.pill, backgroundColor: colors.surface },
  categoryChipSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  categoryChipText: { ...typography.bodySmall, color: colors.textSecondary },
  categoryChipTextSelected: { color: colors.textPrimary, fontFamily: fonts.semibold },
  repeatToggle: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  repeatCopy: { flex: 1, gap: spacing.xs },
  pressed: { opacity: 0.78 },
  formError: { ...typography.bodySmall, color: colors.error },
});
}
