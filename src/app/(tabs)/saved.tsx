import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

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
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';

export default function SavedScreen() {
  const { isTablet, horizontalPadding, bottomNavClearance } = useResponsiveLayout();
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
        style={isTablet ? { flex: 1 } : undefined}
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
  }, [isSaved, isTablet, toggle]);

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
    <Screen contentStyle={{ paddingHorizontal: 0 }}>
      <FlatList
        key={isTablet ? 'saved-grid' : 'saved-list'}
        numColumns={isTablet ? 2 : 1}
        columnWrapperStyle={isTablet ? styles.columns : undefined}
        data={error ? [] : providers}
        renderItem={renderProvider}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<ScreenHeader title="Saved" description="Your trusted places, close at hand." />}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding, paddingBottom: Math.max(136, bottomNavClearance) }]}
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
  columns: { gap: spacing.md },
});
