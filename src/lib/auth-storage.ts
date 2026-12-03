import * as SecureStore from 'expo-secure-store';
import { openDatabaseAsync } from 'expo-sqlite';

export const authStorage = {
  async getItem(key: string) {
    const secureValue = await SecureStore.getItemAsync(key);
    const database = await openDatabaseAsync('pawximity.db');
    await database.execAsync('PRAGMA secure_delete = ON; CREATE TABLE IF NOT EXISTS auth_storage (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
    const legacy = await database.getFirstAsync<{ value: string }>('SELECT value FROM auth_storage WHERE key = ?', key);

    if (secureValue !== null) {
      if (legacy) await database.runAsync('DELETE FROM auth_storage WHERE key = ?', key);
      return secureValue;
    }
    if (!legacy) return null;

    await SecureStore.setItemAsync(key, legacy.value);
    await database.runAsync('DELETE FROM auth_storage WHERE key = ?', key);
    return legacy.value;
  },
  setItem(key: string, value: string) {
    return SecureStore.setItemAsync(key, value);
  },
  async removeItem(key: string) {
    await SecureStore.deleteItemAsync(key);
    const database = await openDatabaseAsync('pawximity.db');
    await database.execAsync('PRAGMA secure_delete = ON; CREATE TABLE IF NOT EXISTS auth_storage (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)');
    await database.runAsync('DELETE FROM auth_storage WHERE key = ?', key);
  },
};
