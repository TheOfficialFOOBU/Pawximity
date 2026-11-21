import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import type { PublishedProvider } from '@/features/discovery/api/types';
import { listSavedProviders, removeSavedProvider, saveProvider } from './store';

type SavedProvidersValue = {
  providers: PublishedProvider[];
  loading: boolean;
  error: string | null;
  isSaved: (providerId: string) => boolean;
  toggle: (provider: PublishedProvider) => Promise<void>;
  refresh: () => Promise<void>;
};

const SavedProvidersContext = createContext<SavedProvidersValue | null>(null);

export function SavedProvidersProvider({ children }: PropsWithChildren) {
  const [providers, setProviders] = useState<PublishedProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(new Set<string>());

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProviders(await listSavedProviders());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load saved providers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listSavedProviders()
      .then((items) => { if (active) setProviders(items); })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load saved providers.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const toggle = useCallback(async (provider: PublishedProvider) => {
    if (pending.current.has(provider.id)) return;
    pending.current.add(provider.id);
    const saved = providers.some((item) => item.id === provider.id);
    try {
      if (saved) {
        await removeSavedProvider(provider.id);
        setProviders((current) => current.filter((item) => item.id !== provider.id));
      } else {
        await saveProvider(provider);
        setProviders((current) => current.some((item) => item.id === provider.id)
          ? current
          : [provider, ...current]);
      }
    } finally {
      pending.current.delete(provider.id);
    }
  }, [providers]);

  const value = useMemo<SavedProvidersValue>(() => ({
    providers,
    loading,
    error,
    isSaved: (providerId) => providers.some((provider) => provider.id === providerId),
    toggle,
    refresh,
  }), [providers, loading, error, toggle, refresh]);

  return <SavedProvidersContext.Provider value={value}>{children}</SavedProvidersContext.Provider>;
}

export function useSavedProviders() {
  const value = useContext(SavedProvidersContext);
  if (!value) throw new Error('useSavedProviders must be used within SavedProvidersProvider.');
  return value;
}
