import { createClient } from '@supabase/supabase-js';
import { openDatabaseAsync } from 'expo-sqlite';
import { AppState, Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Supabase is not configured. Copy .env.example to .env and set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
  );
}

const authStorage = {
  async getItem(key: string) {
    const database = await openDatabaseAsync('pawximity.db');
    await database.execAsync('CREATE TABLE IF NOT EXISTS auth_storage (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
    const row = await database.getFirstAsync<{ value: string }>('SELECT value FROM auth_storage WHERE key = ?', key);
    return row?.value ?? null;
  },
  async setItem(key: string, value: string) {
    const database = await openDatabaseAsync('pawximity.db');
    await database.runAsync('INSERT INTO auth_storage (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
  },
  async removeItem(key: string) {
    const database = await openDatabaseAsync('pawximity.db');
    await database.runAsync('DELETE FROM auth_storage WHERE key = ?', key);
  },
};

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storage: authStorage,
  },
});

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
