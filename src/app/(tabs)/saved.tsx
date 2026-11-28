import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { serviceCategories } from '@/constants/service-categories';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { spacing } from '@/shared/theme/tokens';
import { ErrorState } from '@/shared/ui/ErrorState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { ProviderRow } from '@/shared/ui/ProviderRow';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

export default function SavedScreen() {
  const { providers, loading, error, isSaved, toggle, refresh } = useSavedProviders();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Saved" />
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
          const category = serviceCategories.find((item) => item.id === provider.category_id);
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
              title="Nothing saved yet"
              description="Save providers while you browse and they’ll be easy to find here."
              actionLabel="Explore Discover"
              onAction={() => router.navigate('/')}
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
