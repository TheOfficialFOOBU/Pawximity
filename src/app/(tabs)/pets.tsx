import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { createPet, deletePet, listPets, updatePet, type PetProfile, type PetProfileInput, type PetSpecies } from '@/features/pets/store';
import { borders, colors, fonts, radii, shadows, spacing, typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

const speciesOptions: PetSpecies[] = ['Dog', 'Cat', 'Other'];
const emptyForm: PetProfileInput = {
  name: '', species: 'Dog', breed: null, birthDate: null, ageLabel: null, weightKg: null, careNotes: null,
};

export default function PetsScreen() {
  const [pets, setPets] = useState<PetProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<PetProfile | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PetProfileInput>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const nextPets = await listPets();
      setPets(nextPets);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load pet profiles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listPets()
      .then((items) => {
        if (active) {
          setPets(items);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load pet profiles.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function openForm(pet?: PetProfile) {
    setEditing(pet ?? null);
    setForm(pet ? {
      name: pet.name, species: pet.species, breed: pet.breed, birthDate: pet.birthDate,
      ageLabel: pet.ageLabel, weightKg: pet.weightKg, careNotes: pet.careNotes,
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

  function confirmRemove(pet: PetProfile) {
    Alert.alert('Remove pet profile?', `${pet.name}’s profile will be deleted from this device.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => {
        void deletePet(pet.id).then(refresh).catch((cause: unknown) => {
          setError(cause instanceof Error ? cause.message : 'Unable to remove this pet.');
        });
      } },
    ]);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ScreenHeader title="Pets" description="A little home for all their care details." style={styles.headerText} />
          {!loading && pets.length > 0 ? <Button label="+ Add pet" onPress={() => openForm()} style={styles.headerButton} /> : null}
        </View>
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
        {!loading && !error ? pets.map((pet) => (
          <View key={pet.id} style={styles.card}>
            <View style={styles.petHeading}>
              <View style={styles.petTitleGroup}>
                <Text accessibilityRole="header" style={styles.petName}>{pet.name}</Text>
                <View style={styles.speciesPill}>
                  <Text style={styles.speciesText}>{[pet.species, pet.breed].filter(Boolean).join(' · ')}</Text>
                </View>
              </View>
              <Ionicons accessible={false} importantForAccessibility="no" name="paw" size={24} color={colors.honeyAccent} />
            </View>
            {pet.ageLabel || pet.birthDate || pet.weightKg !== null ? (
              <View style={styles.details}>
                {pet.ageLabel || pet.birthDate ? <Text style={styles.detailText}>{pet.ageLabel || `Born ${pet.birthDate}`}</Text> : null}
                {pet.weightKg !== null ? <Text style={styles.detailText}>{pet.weightKg} kg</Text> : null}
              </View>
            ) : null}
            {pet.careNotes ? (
              <View style={styles.notes}>
                <Text style={styles.notesLabel}>CARE NOTES</Text>
                <Text style={styles.notesText}>{pet.careNotes}</Text>
              </View>
            ) : null}
            <View style={styles.actions}>
              <Button label="Edit" variant="secondary" onPress={() => openForm(pet)} style={styles.actionButton} />
              <Button label="Remove" variant="secondary" onPress={() => confirmRemove(pet)} style={[styles.actionButton, styles.removeButton]} />
            </View>
          </View>
        )) : null}
      </ScrollView>
      <Modal visible={formOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setFormOpen(false)}>
        <KeyboardAvoidingView style={styles.modal} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeader}>
              <Text accessibilityRole="header" style={styles.modalTitle}>{editing ? 'Edit profile' : 'Add a pet'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close pet form" onPress={() => setFormOpen(false)} style={styles.closeButton}>
                <Ionicons accessible={false} importantForAccessibility="no" name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.md, paddingBottom: 120 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  headerText: { flex: 1 },
  headerButton: { paddingHorizontal: spacing.md },
  empty: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  card: { padding: spacing.md, gap: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.card },
  petHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  petTitleGroup: { flex: 1, alignItems: 'flex-start', gap: spacing.sm },
  petName: { ...typography.h1, color: colors.textPrimary },
  speciesPill: { backgroundColor: colors.primarySoft, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  speciesText: { ...typography.caption, color: colors.textPrimary },
  details: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  detailText: { ...typography.bodySmall, color: colors.textSecondary },
  notes: { gap: spacing.xs },
  notesLabel: { ...typography.caption, color: colors.textSecondary, letterSpacing: 0.5 },
  notesText: { ...typography.bodySmall, color: colors.textPrimary },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionButton: { minHeight: 48, flex: 1 },
  removeButton: { borderColor: colors.border },
  modal: { flex: 1, backgroundColor: colors.background },
  formContent: { gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.xl },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  modalTitle: { ...typography.h1, color: colors.textPrimary },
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
  formError: { ...typography.bodySmall, color: colors.error },
});
