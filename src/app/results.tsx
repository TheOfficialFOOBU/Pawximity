import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getActiveServiceCategory, getServiceCategory } from '@/constants/service-categories';
import { getResultsForMode } from '@/features/discovery/map';
import { ProviderMap } from '@/features/discovery/ProviderMap';
import {
  borders,
  fonts,
  iconSizes,
  radii,
  spacing,
  typography,
} from '@/shared/theme/tokens';
import { ErrorState } from '@/shared/ui/ErrorState';
import { ProviderRow, ProviderRowSkeleton } from '@/shared/ui/ProviderRow';
import { Screen } from '@/shared/ui/Screen';
import { SearchField } from '@/shared/ui/SearchField';
import {
  getProviderServicesForProviders,
  listPublicEmergencyEntries,
  listPublishedProviders,
} from '@/features/discovery/api/providers';
import { matchesProviderSearch } from '@/features/discovery/search';
import { getEmergencyEntriesForArea, getEmergencyUnavailableCopy } from '@/features/discovery/emergency';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { appendUniqueById } from '@/features/discovery/pagination';
import { useSelectedArea } from '@/features/discovery/useSelectedArea';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { lightImpact } from '@/shared/utils/haptics';
import { getSafePhoneUrl } from '@/shared/utils/external-links';
import type { PublishedProvider, PublicEmergencyEntry } from '@/features/discovery/api/types';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { formatDistanceKm, getDistanceKm, requestForegroundLocation, type UserCoordinates } from '@/shared/utils/user-location';
import { CommunityProviderSuggestionSheet } from '@/features/discovery/CommunityProviderSuggestionSheet';
import { Button } from '@/shared/ui/Button';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { getUserFacingErrorMessage } from '@/shared/utils/user-facing-error';

export default function ResultsRoute() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const scheme = theme.scheme;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const { isTablet, horizontalPadding, bottomNavClearance } = useResponsiveLayout();
  const { isSaved, toggle } = useSavedProviders();
  const { area: savedArea, selectArea } = useSelectedArea();
  const { query: routeQuery, category, location, pathway, view, nearMe } = useLocalSearchParams<{
    query?: string;
    category?: string;
    location?: string;
    pathway?: string;
    view?: string;
    nearMe?: string;
  }>();
  const [query, setQuery] = useState(routeQuery ?? '');
  const [debouncedQuery, setDebouncedQuery] = useState(routeQuery ?? '');
  const [areaOpen, setAreaOpen] = useState(false);
  const [providers, setProviders] = useState<PublishedProvider[]>([]);
  const [emergencyEntries, setEmergencyEntries] = useState<PublicEmergencyEntry[]>([]);
  const [emergencyStale, setEmergencyStale] = useState(false);
  const [providerServices, setProviderServices] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>(view === 'map' ? 'map' : 'list');
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<UserCoordinates | null>(null);
  const [suggestionOpen, setSuggestionOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const nextPage = useRef(1);
  const pageLoading = useRef(false);
  const requestVersion = useRef(0);
  const nearMeRequested = useRef(false);

  async function requestNearMe() {
    const coordinates = await requestForegroundLocation();
    if (coordinates) {
      setUserLocation(coordinates);
      setViewMode('map');
    }
  }

  useEffect(() => {
    if (nearMe === 'true' && !nearMeRequested.current) {
      nearMeRequested.current = true;
      void requestNearMe();
    }
  }, [nearMe]);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(timeout);
  }, [query]);

  function submitSearch() {
    Keyboard.dismiss();
    router.setParams({ query: query.trim() || undefined });
  }

  function changeArea(area: string) {
    void selectArea(area);
    setUserLocation(null);
    router.setParams({ location: area });
    setAreaOpen(false);
  }

  function retry() {
    setRefreshKey((key) => key + 1);
    setLoading(true);
    setError(null);
  }

  // Map the category display name from the route to the canonical category ID
  // used by the provider_categories lookup table.
  const selectedCategory = getActiveServiceCategory(category);
  const categoryId = selectedCategory?.id;
  const unsupportedCategory = Boolean(category && !selectedCategory);

  useEffect(() => {
    let cancelled = false;
    requestVersion.current += 1;
    pageLoading.current = false;
    nextPage.current = 1;

    async function load() {
      if (unsupportedCategory) {
        setProviders([]);
        setEmergencyEntries([]);
        setEmergencyStale(false);
        setLoading(false);
        setError(null);
        return;
      }
      if (pathway) {
        setProviders([]);
        setEmergencyEntries([]);
        setEmergencyStale(false);
        setLoading(true);
        setError(null);
        const result = await listPublicEmergencyEntries(pathway);
        if (!cancelled) {
          setEmergencyEntries(result.data ?? []);
          setEmergencyStale(Boolean(result.stale));
          setError(result.error ? getUserFacingErrorMessage(result.error) : null);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      setError(null);
      const { data, error: err, hasMore: firstPageHasMore } = await listPublishedProviders({
        categoryId,
        area: location ?? savedArea,
        pathway,
        page: 0,
      });
      if (!cancelled) {
        let providerRows = data ?? [];
        let providerError = err;
        let mapHasMore = Boolean(firstPageHasMore);
        if (viewMode === 'map' && mapHasMore) {
          for (let page = 1; mapHasMore; page += 1) {
            const next = await listPublishedProviders({ categoryId, area: location ?? savedArea, page });
            if (cancelled) return;
            if (next.error) { providerError = next.error; break; }
            const pageRows = next.data ?? [];
            mapHasMore = Boolean(next.hasMore);
            providerRows = appendUniqueById(providerRows, pageRows);
          }
        }
        setProviders(providerRows);
        setHasMore(viewMode === 'map' ? Boolean(providerError) : Boolean(firstPageHasMore));
        const { data: serviceRows, error: serviceError } = await getProviderServicesForProviders(
          providerRows.map((provider) => provider.id),
        );
        if (!cancelled) {
          setProviderServices(
            (serviceRows ?? []).reduce<Record<string, string[]>>((services, service) => {
              (services[service.provider_id] ??= []).push(service.name);
              return services;
            }, {}),
          );
          const loadError = providerError ?? serviceError;
          setError(loadError ? getUserFacingErrorMessage(loadError) : null);
        }
        if (!cancelled) setLoading(false);
      }
    }

    void load().catch((err: unknown) => {
      if (!cancelled) setError(getUserFacingErrorMessage(err instanceof Error ? err.message : 'Could not load results. Check your connection and try again.'));
    }).finally(() => {
      if (!cancelled) { setLoading(false); setLoadingMore(false); }
    });

    return () => {
      cancelled = true;
    };
  }, [categoryId, location, pathway, refreshKey, savedArea, unsupportedCategory, viewMode]);

  async function loadMore() {
    if (pageLoading.current || !hasMore || loading || error || pathway || unsupportedCategory) return;
    pageLoading.current = true;
    setLoadingMore(true);
    const version = requestVersion.current;
    try {
      const page = nextPage.current;
      const { data, error: pageError, hasMore: pageHasMore } = await listPublishedProviders({
        categoryId,
        area: location ?? savedArea,
        page,
      });
      if (version !== requestVersion.current) return;
      if (pageError) {
        setError(getUserFacingErrorMessage(pageError));
        return;
      }
      const rows = data ?? [];
      setProviders((current) => appendUniqueById(current, rows));
      nextPage.current = page + 1;
      setHasMore(Boolean(pageHasMore));
      const { data: services, error: serviceError } = await getProviderServicesForProviders(
        rows.map((provider) => provider.id),
      );
      if (version !== requestVersion.current) return;
      if (serviceError) setError(getUserFacingErrorMessage(serviceError));
      if (services) {
        setProviderServices((current) => ({
          ...current,
          ...services.reduce<Record<string, string[]>>((all, service) => {
            (all[service.provider_id] ??= []).push(service.name);
            return all;
          }, {}),
        }));
      }
    } catch (cause) {
      if (version === requestVersion.current) {
        setError(getUserFacingErrorMessage(cause instanceof Error ? cause.message : 'Could not load more results. Check your connection and try again.'));
      }
    } finally {
      if (version === requestVersion.current) {
        pageLoading.current = false;
        setLoadingMore(false);
      }
    }
  }

  // Client-side text search over the returned provider data.
  const filteredProviders = useMemo(() => providers.filter((provider) => {
    const categoryName = getServiceCategory(provider.category_id)?.name;
    return matchesProviderSearch(
      provider,
      categoryName,
      providerServices[provider.id] ?? [],
      debouncedQuery,
    );
  }), [providers, providerServices, debouncedQuery]);
  const mappedProviders = useMemo(() => sortByDistance(getResultsForMode('map', filteredProviders), userLocation), [filteredProviders, userLocation]);
  const listProviders = useMemo(() => sortByDistance(getResultsForMode('list', filteredProviders), userLocation), [filteredProviders, userLocation]);

  const emergencyRows = pathway ? getEmergencyEntriesForArea(emergencyEntries, location ?? savedArea, userLocation) : [];

  const emergencyUnavailable = pathway ? getEmergencyUnavailableCopy(pathway) : null;
  const emptyTitle = emergencyUnavailable?.title ?? 'No providers found';
  const emptyDescription = emergencyUnavailable?.description ?? 'Try another service or area to continue your search.';

  const renderItem = useCallback(({ item }: { item: PublishedProvider | PublicEmergencyEntry }) => {
    if (!('slug' in item)) return <EmergencyRow item={item} pathway={pathway ?? ''} />;
    const categoryInfo = getServiceCategory(item.category_id);
    return (
      <ProviderRow
        style={isTablet ? { flex: 1 } : undefined}
        key={item.id}
        name={item.name}
        serviceLabel={categoryInfo?.name ?? undefined}
        categoryIcon={categoryInfo?.icon}
        hasCoordinates={item.latitude !== null && item.longitude !== null}
        distanceLabel={userLocation && typeof item.latitude === 'number' && typeof item.longitude === 'number' ? formatDistanceKm(getDistanceKm(userLocation, { latitude: item.latitude, longitude: item.longitude })) : undefined}
        services={providerServices[item.id] ?? []}
        verified={item.verification_status === 'verified'}
        areaLabel={[
          item.address_line,
          item.barangay,
          item.city_municipality,
          item.province_or_region,
        ].filter((area, index, all) => area && all.indexOf(area) === index).join(', ') || item.metro_manila_area || undefined}
        saved={isSaved(item.id)}
        onToggleSaved={() => toggle(item)}
        onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: item.slug } })}
      />
    );
  }, [isSaved, isTablet, pathway, providerServices, toggle, userLocation]);

  const activeArea = userLocation ? `Near me${userLocation.placeLabel ? ` · ${userLocation.placeLabel}` : ''}` : location ?? savedArea;
  const listHeader = (
    <View style={styles.listHeader}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Discover" onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }} style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}>
          <Ionicons accessible={false} name="chevron-back" size={iconSizes.md} color={colors.textPrimary} />
          <Text accessibilityRole="header" style={styles.heading}>Results</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Change area. Current area: ${activeArea}`} accessibilityState={{ expanded: areaOpen }} onPress={() => setAreaOpen(true)} style={({ pressed }) => [styles.areaButton, pressed && styles.pressed]}>
          <Ionicons accessible={false} name="location-outline" size={iconSizes.sm} color={colors.primary} />
          <Text numberOfLines={1} maxFontSizeMultiplier={1.35} style={styles.areaLabel}>{activeArea}</Text>
          <Ionicons accessible={false} name="chevron-down" size={iconSizes.sm} color={colors.primary} />
        </Pressable>
      </View>
      {pathway ? <View style={styles.filterStrip}>
          <View style={[styles.filterPill, styles.emergencyFilter]}>
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="alert-circle-outline"
              size={iconSizes.sm}
              color={colors.emergency}
            />
            <Text style={styles.emergencyFilterLabel}>{pathway}</Text>
          </View>
      </View> : null}
      {emergencyStale ? <Text accessibilityLiveRegion="polite" style={styles.sectionErrorText}>Offline copy: contact details may have changed. Call to confirm.</Text> : null}
      <AreaPicker visible={areaOpen} selectedArea={location ?? savedArea} onClose={() => setAreaOpen(false)} onSelect={changeArea} onNearMe={() => { void requestNearMe(); }} />
      {!pathway ? (
        <>
          <View style={styles.searchControls}>
            <SearchField
              accessibilityLabel="Edit search for providers, services, categories, or areas"
              style={styles.searchInput}
              onChangeText={setQuery}
              onSubmitEditing={submitSearch}
              placeholder="Search..."
              value={query}
            />
            <View style={styles.viewToggle}>
              {(['list', 'map'] as const).map((mode) => (
                <Pressable
                  key={mode}
                  accessibilityRole="button"
                  accessibilityLabel={`${mode === 'list' ? 'List' : 'Map'} view`}
                  accessibilityState={{ selected: viewMode === mode }}
                  onPress={() => {
                    Keyboard.dismiss();
                    if (viewMode !== mode) void lightImpact();
                    setViewMode(mode);
                  }}
                  style={({ pressed }) => [styles.viewToggleButton, viewMode === mode && styles.viewToggleButtonActive, pressed && styles.pressed]}
                >
                  <Text style={[styles.viewToggleLabel, viewMode === mode && { color: colors.onPrimary }]}>{mode === 'list' ? 'List' : 'Map'}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={styles.countRow}>
            {category ? <View style={styles.activeCategory}><Text style={styles.activeCategoryText}>{category}</Text></View> : null}
            <Text accessibilityLiveRegion="polite" style={styles.resultCountNumber}>{filteredProviders.length.toLocaleString()}</Text>
            <Text style={styles.resultCountLabel}>{filteredProviders.length === 1 ? 'place shown' : 'places shown'}</Text>
          </View>
        </>
      ) : null}
    </View>
  );

  const listEmpty = (
    <View
      accessibilityLiveRegion="polite"
      style={styles.emptyState}
    >
      <View style={[
        styles.emptyIcon,
        pathway && styles.veterinaryEmptyIcon,
        pathway === 'Rescue & Welfare' && styles.rescueEmptyIcon,
      ]}>
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name={pathway === 'Rescue & Welfare' ? 'heart-outline' : pathway ? 'medkit-outline' : 'search-outline'}
          size={iconSizes.lg}
          color={pathway === 'Rescue & Welfare' ? colors.primary : pathway ? colors.emergency : colors.primary}
        />
      </View>
      <Text accessibilityRole="header" style={styles.emptyTitle}>{emptyTitle}</Text>
      <Text style={styles.emptyDescription}>{emptyDescription}</Text>
    </View>
  );

  if (loading) {
    return (
      <Screen contentStyle={styles.screenContent}>
        <View style={styles.skeletonList} accessibilityLabel="Loading providers">
          {[0, 1, 2, 3].map((key) => <ProviderRowSkeleton key={key} />)}
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen contentStyle={styles.screenContent}>
        <ErrorState
          title="Offline or unavailable"
          description={error}
          onRetry={retry}
          retryLabel="Try again"
        />
      </Screen>
    );
  }

  if (!pathway && viewMode === 'map') {
    return (
      <Screen edges={[]} fullWidth contentStyle={styles.mapScreenContent}>
        <View style={styles.mapResults}>
          <ProviderMap
            providers={mappedProviders}
            area={location ?? savedArea}
            bottomInset={insets.bottom}
            topInset={insets.top}
            hasMore={hasMore}
            loadingMore={loadingMore}
            onLoadMore={() => { void loadMore(); }}
            userLocation={userLocation}
            onNearMe={() => { void requestNearMe(); }}
            onOpenProvider={(provider) => router.push({ pathname: '/provider/[slug]', params: { slug: provider.slug } })}
          />
          <View pointerEvents="box-none" style={[styles.mapOverlay, { paddingTop: insets.top + spacing.sm }]}>
            <View style={styles.mapTopBar}>
              <Pressable accessibilityRole="button" accessibilityLabel="Back to Discover" onPress={() => {
                if (router.canGoBack()) router.back();
                else router.replace('/');
              }} style={({ pressed }) => [styles.mapBack, pressed && styles.pressed]}>
                <Ionicons accessible={false} name="chevron-back" size={iconSizes.md} color={colors.textPrimary} />
              </Pressable>
              <SearchField accessibilityLabel="Search providers" style={styles.mapSearch} onChangeText={setQuery} onSubmitEditing={submitSearch} placeholder="Search..." value={query} />
              <View style={styles.mapViewToggle}>
                {(['list', 'map'] as const).map((mode) => (
                  <Pressable key={mode} accessibilityRole="button" accessibilityLabel={`${mode === 'list' ? 'List' : 'Map'} view`} accessibilityState={{ selected: viewMode === mode }} onPress={() => {
                    if (mode === 'list') setViewMode('list');
                  }} style={[styles.mapViewToggleButton, mode === 'map' && styles.mapViewToggleActive]}>
                    <Text style={[styles.mapViewToggleLabel, mode === 'map' && { color: colors.onPrimary }]}>{mode === 'list' ? 'List' : 'Map'}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.mapFilterRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mapFilterViewport} contentContainerStyle={styles.mapFilterScroll}>
                {[
                  ['All', undefined], ['Vet', 'Veterinary'], ['Grooming', 'Grooming'], ['Pharmacy', 'Pet Pharmacy'], ['Boarding', 'Boarding & Daycare'],
                ].map(([label, value]) => {
                const selected = (category ?? '') === (value ?? '');
                return <Pressable key={label} accessibilityRole="button" accessibilityLabel={`${label} category`} accessibilityState={{ selected }} onPress={() => router.setParams({ category: value || undefined })} style={[styles.mapCategoryChip, selected && styles.mapCategorySelected]}>
                  <Text maxFontSizeMultiplier={1.35} style={[styles.mapCategoryLabel, selected && styles.mapCategorySelectedLabel]}>{label}</Text>
                </Pressable>;
                })}
                <Pressable accessibilityRole="button" accessibilityLabel={`Change area. Current area: ${activeArea}`} accessibilityState={{ expanded: areaOpen }} onPress={() => setAreaOpen(true)} style={styles.mapAreaButton}>
                  <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={scheme === 'dark' ? '#F4F8F7' : '#0C1F1C'} />
                  <Text numberOfLines={2} style={styles.mapAreaLabel}>{activeArea}</Text>
                  <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={iconSizes.sm} color={scheme === 'dark' ? '#F4F8F7' : '#0C1F1C'} />
                </Pressable>
              </ScrollView>
            </View>
            <AreaPicker visible={areaOpen} selectedArea={activeArea} onClose={() => setAreaOpen(false)} onSelect={changeArea} onNearMe={() => { void requestNearMe(); }} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.screenContent}>
      <FlatList
        key={isTablet && !pathway ? 'provider-grid' : 'provider-list'}
        numColumns={isTablet && !pathway ? 2 : 1}
        columnWrapperStyle={isTablet && !pathway ? styles.providerColumns : undefined}
        data={pathway ? emergencyRows : listProviders}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={!pathway ? <View style={styles.suggestionFooter}><Button label="Suggest a Missing Shop" variant="secondary" onPress={() => setSuggestionOpen(true)} /></View> : undefined}
        contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding, paddingBottom: bottomNavClearance }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
      />
      <CommunityProviderSuggestionSheet
        visible={suggestionOpen}
        onClose={() => setSuggestionOpen(false)}
        onOpenTerms={() => { setSuggestionOpen(false); router.push({ pathname: '/(tabs)/you', params: { legal: 'terms' } }); }}
        onOpenPrivacy={() => { setSuggestionOpen(false); router.push({ pathname: '/(tabs)/you', params: { legal: 'privacy' } }); }}
      />
    </Screen>
  );
}

function sortByDistance<T extends PublishedProvider>(rows: T[], userLocation: UserCoordinates | null) {
  if (!userLocation) return rows;
  return [...rows].sort((a, b) => {
    const distance = (provider: PublishedProvider) => typeof provider.latitude === 'number' && typeof provider.longitude === 'number'
      ? getDistanceKm(userLocation, { latitude: provider.latitude, longitude: provider.longitude }) : Infinity;
    return distance(a) - distance(b);
  });
}

function EmergencyRow({ item, pathway }: { item: PublicEmergencyEntry; pathway: string }) {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const area = [item.barangay, item.city_municipality]
    .filter((value, index, all) => value && all.indexOf(value) === index)
    .join(', ') || item.metro_manila_area;
  const address = [item.address_line, item.barangay, item.city_municipality]
    .filter(Boolean)
    .join(', ');
  const directionsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;
  const phoneUrl = getSafePhoneUrl(item.phone);

  return (
    <View style={styles.emergencyCard}>
      <View style={styles.emergencyCardHeading}>
        <View style={styles.emergencyCardIcon}>
          <Ionicons
            accessible={false}
            importantForAccessibility="no"
            name={pathway === 'Rescue & Welfare' ? 'heart-outline' : 'medkit-outline'}
            size={iconSizes.md}
            color={colors.emergency}
          />
        </View>
        <View style={styles.emergencyCardCopy}>
          <Text accessibilityRole="header" style={styles.emergencyName}>{item.name}</Text>
          {item.is_24_7 ? <Text style={styles.emergencyStatus}>24/7</Text> : null}
        </View>
      </View>
      {item.description ? <Text style={styles.emergencyDescription}>{item.description}</Text> : null}
      {area ? <Text style={styles.emergencyArea}>{area}</Text> : null}
      <View style={styles.emergencyCardActions}>
        {phoneUrl ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Call ${item.name}`}
            onPress={() => { void Linking.openURL(phoneUrl).catch(() => undefined); }}
            style={({ pressed }) => [styles.emergencyButton, styles.callButton, pressed && styles.pressed]}
          >
            <Ionicons accessible={false} importantForAccessibility="no" name="call-outline" size={iconSizes.sm} color={colors.onEmergency} />
            <Text maxFontSizeMultiplier={1.3} style={[styles.callButtonLabel, { color: colors.onEmergency }]}>Call</Text>
          </Pressable>
        ) : null}
        {directionsUrl ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Directions to ${item.name}`}
            onPress={() => { void Linking.openURL(directionsUrl).catch(() => undefined); }}
            style={({ pressed }) => [styles.emergencyButton, styles.directionsButton, pressed && styles.pressed]}
          >
            <Ionicons accessible={false} importantForAccessibility="no" name="navigate-outline" size={iconSizes.sm} color={colors.emergency} />
            <Text maxFontSizeMultiplier={1.3} style={styles.directionsButtonLabel}>Directions</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function createStyles({ colors, shadows, overlays, scheme }: AppTheme) {
return StyleSheet.create({
  screenContent: {
    paddingTop: spacing.md,
    paddingHorizontal: 0,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    gap: spacing.md,
  },
  providerColumns: { gap: spacing.md },
  suggestionFooter: { paddingTop: spacing.md, paddingBottom: spacing.xl },
  skeletonList: { flex: 1, padding: spacing.lg, gap: spacing.md },
  listHeader: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  mapResults: { flex: 1, padding: 0 },
  mapScreenContent: { paddingTop: 0, paddingHorizontal: 0 },
  mapOverlay: { position: 'absolute', top: 0, left: 0, right: 0, gap: spacing.sm, paddingHorizontal: spacing.md },
  mapTopBar: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.xs, overflow: 'hidden', borderRadius: radii.xl, borderWidth: borders.width, borderColor: overlays.floating.borderColor, backgroundColor: overlays.floating.backgroundColor, ...shadows.overlay },
  mapBack: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  mapSearch: { flex: 1, minWidth: 0, minHeight: 48, backgroundColor: 'transparent', borderColor: 'transparent', elevation: 0, shadowOpacity: 0 },
  mapViewToggle: { height: 48, flexDirection: 'row', padding: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  mapViewToggleButton: { minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs, borderRadius: radii.pill },
  mapViewToggleActive: { backgroundColor: colors.primary },
  mapViewToggleLabel: { ...typography.caption, fontFamily: fonts.semibold, color: colors.textSecondary },
  mapFilterRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  mapFilterViewport: { flex: 1 },
  mapFilterScroll: { gap: spacing.sm, paddingRight: spacing.md },
  mapCategoryChip: { minHeight: 48, flexShrink: 1, flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radii.pill, borderWidth: 1, borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)' },
  mapCategorySelected: { borderColor: colors.primary },
  mapCategoryLabel: { ...typography.caption, fontFamily: fonts.semibold, color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', flexShrink: 1 },
  mapCategorySelectedLabel: { color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C' },
  mapAreaButton: { minHeight: 48, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill, borderWidth: 1, borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)' },
  mapAreaLabel: { ...typography.caption, color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', flexShrink: 1 },
  viewToggle: { height: 56, width: 136, flexDirection: 'row', gap: spacing.xs, padding: spacing.xs, borderRadius: radii.md, borderWidth: borders.width, borderColor: colors.border, backgroundColor: colors.surface },
  viewToggleButton: { minHeight: 48, flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radii.sm },
  viewToggleButtonActive: { backgroundColor: colors.accentPrimary },
  viewToggleLabel: { ...typography.bodySmall, fontFamily: fonts.semibold, color: colors.textSecondary },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backLink: { minHeight: 48, maxWidth: '48%', flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  areaButton: { minHeight: 48, maxWidth: '52%', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  areaLabel: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
  heading: {
    ...typography.h2,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  searchControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  searchInput: { flex: 1, minWidth: 0 },
  countRow: { minHeight: 24, flexDirection: 'row', alignItems: 'center' },
  resultCountNumber: { ...typography.tabular, color: colors.textPrimary },
  resultCountLabel: { ...typography.caption, color: colors.textSecondary, marginLeft: spacing.xs },
  activeCategory: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  activeCategoryText: { ...typography.caption, color: colors.textPrimary },
  filterStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  filterPill: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: borders.width,
    borderColor: colors.border,
  },
  activeFilter: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  emergencyFilter: {
    backgroundColor: colors.emergencySoft,
    borderColor: colors.emergency,
  },
  activeFilterLabel: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  emergencyFilterLabel: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: borders.width,
    borderColor: colors.border,
    ...shadows.card,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
  },
  veterinaryEmptyIcon: {
    backgroundColor: colors.emergencySoft,
  },
  rescueEmptyIcon: {
    backgroundColor: colors.primarySoft,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  sectionErrorText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  emergencyCard: {
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: borders.width,
    borderColor: colors.border,
    ...shadows.card,
  },
  emergencyCardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emergencyCardIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.emergencySoft,
    borderRadius: radii.md,
  },
  emergencyCardCopy: { flex: 1, gap: spacing.xs },
  emergencyName: { ...typography.cardTitle, color: colors.textPrimary, flexShrink: 1 },
  emergencyStatus: {
    ...typography.caption,
    color: colors.textPrimary,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.emergencySoft,
    borderRadius: radii.pill,
  },
  emergencyDescription: { ...typography.bodySmall, color: colors.textSecondary },
  emergencyArea: { ...typography.bodySmall, color: colors.textPrimary },
  emergencyCardActions: { flexDirection: 'row', gap: spacing.sm },
  emergencyButton: {
    minHeight: 48,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
  callButton: { backgroundColor: colors.emergency },
  callButtonLabel: { ...typography.bodySmall },
  directionsButton: { backgroundColor: colors.emergencySoft, borderWidth: borders.width, borderColor: colors.emergency },
  directionsButtonLabel: { ...typography.bodySmall, color: colors.textPrimary },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }],
  },
});
}
