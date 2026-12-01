import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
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

import { completeCareReminder, createCareReminder, createPet, deletePet, listCareReminders, listPets, setCareReminderNotificationId, updateCareReminder, updatePet, type CareReminder, type CareReminderInput, type PetProfile, type PetProfileInput, type PetSpecies, type ReminderCategory } from '@/features/pets/store';
import { cancelCareReminderNotification, scheduleCareReminder } from '@/features/pets/notifications';
import { getOwnerProfile, type OwnerProfile } from '@/features/sync/owner-profile';
import { getBackupUser } from '@/features/sync/backup';
import { borders, colors, fonts, radii, shadows, spacing, typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { OptionalPhotoControl } from '@/shared/ui/OptionalPhotoControl';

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

function todayDate() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function formatReminderDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function PetsScreen() {
  const insets = useSafeAreaInsets();
  const [pets, setPets] = useState<PetProfile[]>([]);
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile>({ displayName: '', homeArea: 'All Philippines', photoUri: null, updatedAt: null });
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

  const refresh = useCallback(async () => {
    try {
      const [nextPets, nextReminders, nextOwnerProfile] = await Promise.all([listPets(), listCareReminders(), getOwnerProfile()]);
      setPets(nextPets);
      setCareReminders(nextReminders);
      setOwnerProfile(nextOwnerProfile);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load pet profiles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([listPets(), listCareReminders(), getOwnerProfile()])
      .then(([items, reminders, ownerProfile]) => {
        if (active) {
          setPets(items);
          setCareReminders(reminders);
          setOwnerProfile(ownerProfile);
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

  function openForm(pet?: PetProfile) {
    setEditing(pet ?? null);
    setForm(pet ? {
      name: pet.name, species: pet.species, breed: pet.breed, birthDate: pet.birthDate,
      ageLabel: pet.ageLabel, weightKg: pet.weightKg, careNotes: pet.careNotes,
      photoUri: pet.photoUri,
    } : emptyForm);
    setFormError(null);
    setFormOpen(true);
  }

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
      setFormOpen(false);
      await refresh();
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Unable to save this pet. Try again.');
    } finally {
      setSaving(false);
    }
  }

  function openReminderForm(pet: PetProfile, reminder?: CareReminder) {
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
  }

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

  async function markReminderDone(reminder: CareReminder) {
    try {
      const nextReminder = await completeCareReminder(reminder.id);
      void cancelCareReminderNotification(reminder.notificationId);
      await refresh();
      if (nextReminder) {
        const petName = pets.find((pet) => pet.id === nextReminder.petId)?.name ?? 'Your pet';
        void syncReminderNotification(nextReminder, petName, null);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to complete this reminder.');
    }
  }

  function confirmRemove(pet: PetProfile) {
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
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(136, insets.bottom + 100) }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ScreenHeader title="Pets" description="A little home for all their care details." style={styles.headerText} />
          {!loading && pets.length > 0 ? <Button label="+ Add pet" onPress={() => openForm()} style={styles.headerButton} /> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit owner profile" onPress={() => router.navigate('/you')} style={styles.ownerCard}>
          <View style={styles.ownerAvatar}>
            {ownerProfile.photoUri ? <Image accessibilityLabel="Owner profile photo" source={{ uri: ownerProfile.photoUri }} style={styles.petAvatarImage} /> : ownerProfile.displayName.trim() ? <Text style={styles.petAvatarFallback}>{ownerProfile.displayName.trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</Text> : <Ionicons accessible={false} name="person-outline" size={28} color={colors.leaf800} />}
          </View>
          <View style={styles.ownerCopy}>
            <Text style={styles.ownerName}>{ownerProfile.displayName || 'Add your name'}</Text>
            <Text style={styles.detailText}>{ownerProfile.homeArea}</Text>
          </View>
          <Ionicons accessible={false} name="chevron-forward" size={20} color={colors.textSecondary} />
        </Pressable>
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
        {!loading && !error ? pets.map((pet) => {
          const petReminders = careReminders.filter((reminder) => reminder.petId === pet.id && !reminder.completedAt);
          return (
          <View key={pet.id} style={styles.card}>
            <View style={styles.petHeading}>
              <View style={styles.petAvatar}>
                {pet.photoUri ? <Image accessibilityLabel={`${pet.name} photo`} source={{ uri: pet.photoUri }} style={styles.petAvatarImage} /> : <Text accessibilityLabel={`Species: ${pet.species}`} style={styles.petAvatarFallback}>{pet.species}</Text>}
              </View>
              <View style={styles.petTitleGroup}>
                <Text accessibilityRole="header" style={styles.petName}>{pet.name}</Text>
                <View style={styles.speciesPill}>
                  <Text style={styles.speciesText}>{[pet.species, pet.breed].filter(Boolean).join(' · ')}</Text>
                </View>
              </View>
            </View>
            {pet.ageLabel || pet.birthDate || pet.weightKg !== null ? (
              <View style={styles.details}>
                {pet.ageLabel || pet.birthDate ? <Text style={styles.petMetadata}>{pet.ageLabel || `Born ${pet.birthDate}`}</Text> : null}
                {pet.weightKg !== null ? <Text style={styles.petMetadata}>{pet.weightKg} kg</Text> : null}
              </View>
            ) : null}
            {pet.careNotes ? (
              <View style={styles.notes}>
                <Text style={styles.notesLabel}>CARE NOTES</Text>
                <Text style={styles.notesText}>{pet.careNotes}</Text>
              </View>
            ) : null}
            <View style={styles.reminderSection}>
              <View style={styles.reminderHeader}>
                <Text accessibilityRole="header" style={styles.reminderHeading}>Upcoming care</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Add care reminder for ${pet.name}`}
                  onPress={() => openReminderForm(pet)}
                  style={({ pressed }) => [styles.addReminderButton, pressed && styles.pressed]}
                >
                  <Ionicons accessible={false} importantForAccessibility="no" name="add" size={20} color={colors.primary} />
                  <Text style={styles.addReminderLabel}>Add reminder</Text>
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
        ); }) : null}
      </ScrollView>
      <Modal visible={formOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setFormOpen(false)}>
        <KeyboardAvoidingView style={styles.modal} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <Text accessibilityRole="header" style={styles.modalTitle}>{editing ? 'Edit pet' : 'Add a pet'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close pet form" onPress={() => setFormOpen(false)} style={styles.closeButton}>
                <Ionicons accessible={false} importantForAccessibility="no" name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
            <OptionalPhotoControl
              uri={form.photoUri ?? null}
              initials={form.name}
              fallbackIcon="paw"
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
      </Modal>
      <Modal visible={reminderOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setReminderOpen(false)}>
        <KeyboardAvoidingView style={styles.modal} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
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
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.md, paddingBottom: 136 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  headerText: { flex: 1 },
  headerButton: { paddingHorizontal: spacing.md },
  empty: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  card: { padding: spacing.md, gap: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.card },
  petHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  petAvatar: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.lagoon100 },
  petAvatarImage: { width: '100%', height: '100%' },
  petAvatarFallback: { ...typography.h2, color: colors.leaf800, fontFamily: fonts.semibold },
  petTitleGroup: { flex: 1, alignItems: 'flex-start', gap: spacing.sm },
  petName: { ...typography.h1, color: colors.textPrimary },
  speciesPill: { backgroundColor: colors.primarySoft, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  speciesText: { ...typography.caption, color: colors.textPrimary },
  details: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  detailText: { ...typography.bodySmall, color: colors.textSecondary },
  petMetadata: { ...typography.tabular, color: colors.textSecondary },
  reminderMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  backupPrompt: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm },
  backupPromptText: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
  backupPromptAction: { ...typography.caption, color: colors.lagoon800 },
  ownerCard: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: borders.width, borderColor: colors.border },
  ownerAvatar: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.lagoon100 },
  ownerCopy: { flex: 1, gap: spacing.xs },
  ownerName: { ...typography.h3, color: colors.textPrimary },
  notes: { gap: spacing.xs },
  notesLabel: { ...typography.caption, color: colors.textSecondary, letterSpacing: 0.5 },
  notesText: { ...typography.bodySmall, color: colors.textPrimary },
  reminderSection: { gap: spacing.md, paddingTop: spacing.md, borderTopWidth: borders.width, borderTopColor: borders.color },
  reminderHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  reminderHeading: { ...typography.h3, color: colors.textPrimary },
  addReminderButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.md },
  addReminderLabel: { ...typography.bodySmall, color: colors.primary, fontFamily: fonts.semibold },
  reminderItem: { paddingTop: spacing.sm, borderTopWidth: borders.width, borderTopColor: colors.border },
  reminderInfo: { gap: spacing.xs },
  reminderTitleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  reminderTitle: { ...typography.body, color: colors.textPrimary, fontFamily: fonts.semibold, flex: 1 },
  reminderActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  reminderAction: { minHeight: 48, flex: 1 },
  noReminders: { ...typography.bodySmall, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionButton: { minHeight: 48, flex: 1 },
  removeButton: { borderColor: colors.border },
  modal: { flex: 1, backgroundColor: colors.background },
  formContent: { gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.xl },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  modalTitle: { ...typography.h1, color: colors.textPrimary },
  modalTitleGroup: { flex: 1, gap: spacing.xs },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { ...typography.bodySmall, fontFamily: fonts.semibold, color: colors.textPrimary, marginTop: spacing.sm },
  optional: { fontFamily: fonts.regular, color: colors.textSecondary },
  helper: { ...typography.caption, color: colors.textSecondary },
  input: { minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: borders.width, borderColor: borders.color, borderRadius: radii.md, backgroundColor: colors.surface, color: colors.textPrimary, ...typography.body },
  notesInput: { minHeight: 96 },
  speciesOptions: { flexDirection: 'row', gap: spacing.sm },
  speciesOption: { minHeight: 48, minWidth: 76, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', borderWidth: borders.width, borderColor: borders.color, borderRadius: radii.pill, backgroundColor: colors.surface },
  speciesOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  speciesOptionText: { ...typography.bodySmall, color: colors.textSecondary },
  speciesOptionTextSelected: { color: colors.textPrimary, fontFamily: fonts.semibold },
  reminderCategories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryChip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: borders.width, borderColor: borders.color, borderRadius: radii.pill, backgroundColor: colors.surface },
  categoryChipSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  categoryChipText: { ...typography.bodySmall, color: colors.textSecondary },
  categoryChipTextSelected: { color: colors.textPrimary, fontFamily: fonts.semibold },
  repeatToggle: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  repeatCopy: { flex: 1, gap: spacing.xs },
  pressed: { opacity: 0.78 },
  formError: { ...typography.bodySmall, color: colors.error },
});
