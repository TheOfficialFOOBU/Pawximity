import type { CareReminder, PetProfile } from '@/features/pets/store';
import { listCareReminders, listPets, restoreBackupCareReminders, restoreBackupPets } from '@/features/pets/store';
import { listSavedProviders, saveProvider } from '@/features/saved/store';
import type { PublishedProvider } from '@/features/discovery/api/types';
import { supabase } from '@/lib/supabase';
import { openDatabaseAsync } from 'expo-sqlite';
import { getOwnerProfile, saveOwnerProfile, type OwnerProfile } from '@/features/sync/owner-profile';
import { cancelCareReminderNotification } from '@/features/pets/notifications';

const LAST_SYNC_KEY = 'last_synced_at';

export async function getLastSyncedAt(): Promise<string | null> {
  const database = await openDatabaseAsync('pawximity.db');
  await database.execAsync('CREATE TABLE IF NOT EXISTS sync_status (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
  const row = await database.getFirstAsync<{ value: string }>('SELECT value FROM sync_status WHERE key = ?', LAST_SYNC_KEY);
  return row?.value ?? null;
}

export async function saveLastSyncedAt(value: string): Promise<void> {
  const database = await openDatabaseAsync('pawximity.db');
  await database.execAsync('CREATE TABLE IF NOT EXISTS sync_status (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
  await database.runAsync('INSERT INTO sync_status (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', LAST_SYNC_KEY, value);
}

type BackupData = {
  pets: PetProfile[];
  reminders: CareReminder[];
  savedProviderIds: string[];
};

export function mergeBackupData(local: BackupData, cloud: BackupData) {
  const pets = mergeByUpdatedAt(local.pets, cloud.pets);
  const reminders = mergeByUpdatedAt(local.reminders, cloud.reminders);
  const localSaved = new Set(local.savedProviderIds);
  const cloudSaved = new Set(cloud.savedProviderIds);
  return {
    uploadPets: pets.upload,
    restorePets: pets.restore,
    uploadReminders: reminders.upload,
    restoreReminders: reminders.restore,
    uploadSavedProviderIds: [...localSaved].filter((id) => !cloudSaved.has(id)),
    restoreSavedProviderIds: [...cloudSaved].filter((id) => !localSaved.has(id)),
  };
}

// shortcut: Deletes stay device-local, add tombstones before propagating them across devices.

function mergeByUpdatedAt<T extends { id: string; updatedAt: string }>(local: T[], cloud: T[]) {
  const localById = new Map(local.map((item) => [item.id, item]));
  const cloudById = new Map(cloud.map((item) => [item.id, item]));
  const upload: T[] = [];
  const restore: T[] = [];
  for (const id of new Set([...localById.keys(), ...cloudById.keys()])) {
    const localItem = localById.get(id);
    const cloudItem = cloudById.get(id);
    if (!localItem) restore.push(cloudItem!);
    else if (!cloudItem) upload.push(localItem);
    else if (Date.parse(localItem.updatedAt) > Date.parse(cloudItem.updatedAt)) upload.push(localItem);
    else if (Date.parse(cloudItem.updatedAt) > Date.parse(localItem.updatedAt)) restore.push(cloudItem);
  }
  return { upload, restore };
}

export async function getBackupUser() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session?.user ?? null;
}

export async function sendSignInCode(email: string) {
  const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function verifySignInCode(email: string, token: string) {
  const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: token.trim(), type: 'email' });
  if (error) throw error;
}

export async function signOutBackup() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function deleteBackupAccount() {
  if (!await getBackupUser()) throw new Error('Sign in before deleting your account.');
  const { error } = await supabase.rpc('delete_own_account');
  if (error) throw error;

  let localCleanupError: unknown;
  try {
    const reminders = await listCareReminders();
    await Promise.all(reminders.map(({ notificationId }) => cancelCareReminderNotification(notificationId)));
    const database = await openDatabaseAsync('pawximity.db');
    await database.execAsync('CREATE TABLE IF NOT EXISTS saved_providers (id TEXT PRIMARY KEY NOT NULL, provider_json TEXT NOT NULL); CREATE TABLE IF NOT EXISTS owner_profile (id INTEGER PRIMARY KEY CHECK (id = 1), display_name TEXT NOT NULL, home_area TEXT NOT NULL, photo_uri TEXT, updated_at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sync_status (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
    await database.withExclusiveTransactionAsync(async (transaction) => {
      await transaction.runAsync('DELETE FROM care_reminders');
      await transaction.runAsync('DELETE FROM pets');
      await transaction.runAsync('DELETE FROM saved_providers');
      await transaction.runAsync('DELETE FROM owner_profile');
      await transaction.runAsync('DELETE FROM sync_status');
    });
  } catch (cause) {
    localCleanupError = cause;
  }

  const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
  if (localCleanupError) throw new Error('Your cloud account was deleted, but local data could not be fully removed from this device. Contact the developer using the contact details on the Pawximity Google Play listing.');
  if (signOutError) throw signOutError;
}

export async function syncBackup(): Promise<'signed-out' | 'synced'> {
  const user = await getBackupUser();
  if (!user) return 'signed-out';

  await syncOwnerProfileMetadata(user.user_metadata ?? {});

  const [localPets, localReminders, localSaved, petsResult, remindersResult, savedResult] = await Promise.all([
    listPets(), listCareReminders(), listSavedProviders(),
    supabase.from('user_pets').select('*'),
    supabase.from('user_pet_reminders').select('*'),
    supabase.from('user_saved_providers').select('provider_id'),
  ]);
  for (const result of [petsResult, remindersResult, savedResult]) if (result.error) throw result.error;

  const cloudPets: PetProfile[] = (petsResult.data ?? []).map((pet: any) => ({
    id: pet.id, name: pet.name, species: pet.species, breed: pet.breed, birthDate: pet.birth_date,
    ageLabel: pet.age_label, weightKg: pet.weight_kg, careNotes: pet.care_notes, photoUri: null, updatedAt: pet.updated_at,
  }));
  const cloudReminders: CareReminder[] = (remindersResult.data ?? []).map((reminder: any) => ({
    id: reminder.id, petId: reminder.pet_id, title: reminder.title, category: reminder.category,
    dueDate: reminder.due_date, repeatIntervalDays: reminder.repeat_interval_days,
    completedAt: reminder.completed_at, notificationId: null, updatedAt: reminder.updated_at,
  }));
  const merged = mergeBackupData(
    { pets: localPets, reminders: localReminders, savedProviderIds: localSaved.map(({ id }) => id) },
    { pets: cloudPets, reminders: cloudReminders, savedProviderIds: (savedResult.data ?? []).map((row: any) => row.provider_id) },
  );

  if (merged.uploadPets.length) {
    const { error } = await supabase.from('user_pets').upsert(merged.uploadPets.map((pet) => ({
      id: pet.id, name: pet.name, species: pet.species, breed: pet.breed, birth_date: pet.birthDate,
      age_label: pet.ageLabel, weight_kg: pet.weightKg, care_notes: pet.careNotes, updated_at: pet.updatedAt,
    })), { onConflict: 'id' });
    if (error) throw error;
  }
  if (merged.uploadReminders.length) {
    const { error } = await supabase.from('user_pet_reminders').upsert(merged.uploadReminders.map((reminder) => ({
      id: reminder.id, pet_id: reminder.petId, title: reminder.title, category: reminder.category,
      due_date: reminder.dueDate, repeat_interval_days: reminder.repeatIntervalDays,
      completed_at: reminder.completedAt, updated_at: reminder.updatedAt,
    })), { onConflict: 'id' });
    if (error) throw error;
  }
  if (merged.uploadSavedProviderIds.length) {
    const { error } = await supabase.from('user_saved_providers').upsert(
      merged.uploadSavedProviderIds.map((provider_id) => ({ provider_id })),
      { onConflict: 'user_id,provider_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  await restoreBackupPets(merged.restorePets);
  await restoreBackupCareReminders(merged.restoreReminders);
  if (merged.restoreSavedProviderIds.length) {
    const { data, error } = await supabase.from('public_providers').select('*').in('id', merged.restoreSavedProviderIds);
    if (error) throw error;
    for (const provider of (data ?? []) as PublishedProvider[]) await saveProvider(provider);
  }
  return 'synced';
}

async function syncOwnerProfileMetadata(metadata: Record<string, unknown>) {
  const local = await getOwnerProfile();
  const cloud = metadata.pawximity_profile as Partial<OwnerProfile> | undefined;
  const cloudUpdatedAt = typeof cloud?.updatedAt === 'string' && Number.isFinite(Date.parse(cloud.updatedAt)) ? cloud.updatedAt : null;
  const useCloud = Boolean(cloudUpdatedAt && (!local.updatedAt || Date.parse(cloudUpdatedAt) > Date.parse(local.updatedAt)));
  const profile = useCloud && cloud
    ? await saveOwnerProfile({
      displayName: typeof cloud.displayName === 'string' ? cloud.displayName : '',
      homeArea: typeof cloud.homeArea === 'string' ? cloud.homeArea : 'All Philippines',
      photoUri: local.photoUri,
    }, cloudUpdatedAt!)
    : local;
  const needsUpload = !cloudUpdatedAt
    || Date.parse(profile.updatedAt ?? '') > Date.parse(cloudUpdatedAt)
    || profile.displayName !== cloud?.displayName
    || profile.homeArea !== cloud?.homeArea;

  if (needsUpload && profile.updatedAt) {
    const { error } = await supabase.auth.updateUser({ data: {
      pawximity_profile: {
        displayName: profile.displayName,
        homeArea: profile.homeArea,
        updatedAt: profile.updatedAt,
      },
    } });
    if (error) throw error;
  }
}
