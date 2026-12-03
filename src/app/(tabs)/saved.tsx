import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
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
import type { PublishedProvider } from '@/features/discovery/api/types';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const { providers, loading, error, isSaved, toggle, refresh } = useSavedProviders();

  useEffect(() => {
    let active = true;
    getBackupUser().then((user) => { if (active) setSignedIn(Boolean(user)); }).catch(() => { if (active) setSignedIn(false); });
    return () => { active = false; };
  }, []);

  const renderProvider = useCallback(({ item }: { item: PublishedProvider }) => {
    const category = getServiceCategory(item.category_id);
    const area = [item.barangay, item.city_municipality]
      .filter((value, index, all) => value && all.indexOf(value) === index)
      .join(', ') || item.metro_manila_area || undefined;
    return (
      <ProviderRow
        name={item.name}
        serviceLabel={category?.name}
        categoryIcon={category?.icon}
        verified={item.verification_status === 'verified'}
        areaLabel={area}
        saved={isSaved(item.id)}
        onToggleSaved={() => toggle(item)}
        onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: item.slug } })}
      />
    );
  }, [isSaved, toggle]);

  const listEmpty = loading ? <LoadingState message="Loading saved providers..." /> : error ? (
    <ErrorState title="Unable to load saved providers" description={error} onRetry={() => { void refresh(); }} retryLabel="Try again" />
  ) : (
    <View style={styles.body}>
      <EmptyState
        icon="bookmark-outline"
        title={signedIn === false ? 'Keep your trusted places close.' : 'Nothing saved yet'}
        description={signedIn === false ? 'Create an account or sign in to keep saved providers backed up across devices.' : 'Save providers while you browse and they’ll be easy to find here.'}
        actionLabel={signedIn === false ? 'Create account or sign in' : 'Explore Discover'}
        onAction={() => router.navigate(signedIn === false ? '/you' : '/')}
      />
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={error ? [] : providers}
        renderItem={renderProvider}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<ScreenHeader title="Saved" description="Your trusted places, close at hand." />}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(136, insets.bottom + 100) }]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
});
