import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getServiceCategory } from '@/constants/service-categories';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { getBackupUser } from '@/features/sync/backup';
import { spacing } from '@/shared/theme/tokens';
import { ErrorState } from '@/shared/ui/ErrorState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { ProviderRow } from '@/shared/ui/ProviderRow';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const { providers, loading, error, isSaved, toggle, refresh } = useSavedProviders();

  useEffect(() => {
    let active = true;
    getBackupUser().then((user) => { if (active) setSignedIn(Boolean(user)); }).catch(() => { if (active) setSignedIn(false); });
    return () => { active = false; };
  }, []);

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(136, insets.bottom + 100) }]} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Saved" description="Your trusted places, close at hand." />
        {loading ? <LoadingState message="Loading saved providers..." /> : null}
        {error ? (
          <ErrorState
            title="Unable to load saved providers"
            description={error}
            onRetry={() => { void refresh(); }}
            retryLabel="Try again"
          />
        ) : null}
        {!loading && !error && providers.length > 0 ? providers.map((provider) => {
          const category = getServiceCategory(provider.category_id);
          const area = [provider.barangay, provider.city_municipality]
            .filter((value, index, all) => value && all.indexOf(value) === index)
            .join(', ') || provider.metro_manila_area || undefined;
          return (
            <ProviderRow
              key={provider.id}
              name={provider.name}
              serviceLabel={category?.name}
              categoryIcon={category?.icon}
              verified={provider.verification_status === 'verified'}
              areaLabel={area}
              saved={isSaved(provider.id)}
              onToggleSaved={() => toggle(provider)}
              onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: provider.slug } })}
            />
          );
        }) : null}
        {!loading && !error && providers.length === 0 ? (
          <View style={styles.body}>
            <EmptyState
              icon="bookmark-outline"
              title={signedIn === false ? 'Keep your trusted places close.' : 'Nothing saved yet'}
              description={signedIn === false ? 'Create an account or sign in to keep saved providers backed up across devices.' : 'Save providers while you browse and they’ll be easy to find here.'}
              actionLabel={signedIn === false ? 'Create account or sign in' : 'Explore Discover'}
              onAction={() => router.navigate(signedIn === false ? '/you' : '/')}
            />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 110,
    gap: spacing.md,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
});
