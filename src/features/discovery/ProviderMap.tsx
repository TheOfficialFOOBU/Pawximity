import { Camera, GeoJSONSource, Layer, Map, Images, type CameraRef, type GeoJSONSourceRef, type PressEventWithFeatures } from '@maplibre/maplibre-react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, FlatList, Linking, PixelRatio, Pressable, StyleSheet, Text, View } from 'react-native';

import { getServiceCategory } from '@/constants/service-categories';
import type { MappedProvider } from '@/features/discovery/map';
import { getMapFallbackReason, getProviderBounds, getProvidersNearestTo } from '@/features/discovery/map';
import { getProviderLocationLabel } from '@/features/discovery/presentation';
import { fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { lightImpact } from '@/shared/utils/haptics';
import { formatDistanceKm, getDistanceKm, type UserCoordinates } from '@/shared/utils/user-location';

type ProviderMapProps = {
  providers: MappedProvider[];
  area: string;
  bottomInset: number;
  topInset: number;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onOpenProvider: (provider: MappedProvider) => void;
  userLocation: UserCoordinates | null;
  onNearMe: () => void;
};

const deckCardWidth = Dimensions.get('window').width - spacing.xxl - spacing.smMd;
const deckItemInterval = deckCardWidth + spacing.smMd;

export function ProviderMap({ providers, area, bottomInset, topInset, hasMore, loadingMore, onLoadMore, onOpenProvider, userLocation, onNearMe }: ProviderMapProps) {
  const theme = useAppTheme();
  const colors = theme.colors;
  const mapOverlayBackground = theme.scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)';
  const mapOverlayText = theme.scheme === 'dark' ? '#F4F8F7' : '#0C1F1C';
  const largeText = PixelRatio.getFontScale() > 1.2;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const selectedProvider = providers.find(({ id }) => id === selectedProviderId) ?? providers[0] ?? null;
  const deckProviders = useMemo(() => selectedProviderId ? getProvidersNearestTo(providers, selectedProviderId) : providers, [providers, selectedProviderId]);
  const deck = useRef<FlatList<MappedProvider>>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [mapLoadCount, setMapLoadCount] = useState(0);
  const camera = useRef<CameraRef>(null);
  const source = useRef<GeoJSONSourceRef>(null);
  const providerKey = useMemo(() => providers.map(({ id, latitude, longitude }) => `${id}:${latitude}:${longitude}`).join('|'), [providers]);
  // A stable signature avoids camera refits when callers recreate a filtered array during rerenders.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const providerBounds = useMemo(() => getProviderBounds(providers), [providerKey]);
  const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY?.trim();
  const fallbackReason = useMemo(() => getMapFallbackReason(mapTilerKey, providers), [mapTilerKey, providers]);
  const initialViewState = useMemo(() => getInitialViewState(providers), [providers]);
  const featureCollection = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(() => ({
    type: 'FeatureCollection',
    features: providers.map((provider) => ({
      type: 'Feature',
      id: provider.id,
      geometry: { type: 'Point', coordinates: [provider.longitude, provider.latitude] },
      properties: { providerId: provider.id, categoryId: getServiceCategory(provider.category_id)?.id ?? 'veterinary', selected: selectedProvider?.id === provider.id },
    })),
  }), [providers, selectedProvider?.id]);
  const locationFeature = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point> | null>(() => userLocation ? ({
    type: 'FeatureCollection',
    features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [userLocation.longitude, userLocation.latitude] }, properties: {} }],
  }) : null, [userLocation]);

  async function onFeaturePress(event: { nativeEvent: PressEventWithFeatures }) {
    const feature = event.nativeEvent.features.find((candidate) => candidate.properties?.cluster || candidate.properties?.providerId);
    if (!feature) return;
    if (feature.properties?.cluster) {
      const zoom = await source.current?.getClusterExpansionZoom(Number(feature.properties.cluster_id));
      if (zoom !== undefined && feature.geometry.type === 'Point') camera.current?.easeTo({ center: feature.geometry.coordinates as [number, number], zoom, duration: 450, easing: 'ease' });
      return;
    }
    const provider = providers.find(({ id }) => id === feature.properties?.providerId);
    if (provider) {
      void lightImpact();
      setSelectedProviderId(provider.id);
      deck.current?.scrollToOffset({ offset: 0, animated: true });
    }
  }

  useEffect(() => {
    if (!mapLoadCount || !providerBounds || userLocation) return;
    const [west, south, east, north] = providerBounds;
    if (west === east && south === north) {
      camera.current?.easeTo({ center: [west, south], zoom: 11, duration: 700, easing: 'ease' });
    } else {
      camera.current?.fitBounds([west, south, east, north], {
        padding: { top: 32, right: 32, bottom: 32, left: 32 },
        duration: 700,
        easing: 'ease',
      });
    }
  }, [area, mapLoadCount, providerBounds, userLocation]);

  useEffect(() => {
    if (userLocation) camera.current?.easeTo({ center: [userLocation.longitude, userLocation.latitude], zoom: 13, duration: 700, easing: 'ease' });
  }, [userLocation]);

  useEffect(() => {
    if (fallbackReason || mapLoadCount > 0 || mapFailed) return;
    const timeout = setTimeout(() => setMapFailed(true), 15000);
    return () => clearTimeout(timeout);
  }, [fallbackReason, mapFailed, mapLoadCount]);

  useEffect(() => {
    if (selectedProvider) camera.current?.easeTo({ center: [selectedProvider.longitude, selectedProvider.latitude], zoom: 14, duration: 500, easing: 'ease' });
  }, [selectedProvider]);

  if (fallbackReason || mapFailed) {
    const title = mapFailed
      ? 'Map unavailable'
      : fallbackReason === 'missing-key'
        ? 'Map view needs a MapTiler key'
        : hasMore ? 'No mapped providers on this page' : 'No mapped providers in these results';
    const description = mapFailed
      ? 'Check your connection and MapTiler key, or switch back to List.'
      : fallbackReason === 'missing-key'
        ? 'Add EXPO_PUBLIC_MAPTILER_KEY to your local environment to load the map.'
        : hasMore
          ? 'This page has no mapped providers. Load more results to check the rest, or browse the full list.'
          : 'No providers with saved locations match these filters. You can still browse available results in List.';

    return (
      <View accessibilityLiveRegion="polite" style={styles.fallback}>
        <View style={styles.fallbackIcon}>
          <Ionicons accessible={false} name="map-outline" size={24} color={colors.primary} />
        </View>
        <Text accessibilityRole="header" style={styles.fallbackTitle}>{title}</Text>
        <Text style={styles.fallbackDescription}>{description}</Text>
        {fallbackReason === 'no-mapped-providers' && hasMore ? (
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: loadingMore }} disabled={loadingMore} onPress={onLoadMore} style={({ pressed }) => [styles.moreButton, pressed && styles.previewPressed]}>
            <Text style={styles.moreButtonLabel}>{loadingMore ? 'Loading results…' : 'Load more results'}</Text>
          </Pressable>
        ) : null}
        {mapFailed ? <Pressable accessibilityRole="button" onPress={() => { setMapFailed(false); setMapLoadCount(0); }} style={({ pressed }) => [styles.moreButton, pressed && styles.previewPressed]}><Text style={styles.moreButtonLabel}>Try map again</Text></Pressable> : null}
      </View>
    );
  }

  const mapStyle = `https://api.maptiler.com/maps/${theme.scheme === 'dark' ? 'streets-v4-dark' : 'streets-v4'}/style.json?key=${encodeURIComponent(mapTilerKey!)}`;
  return (
    <View style={styles.mapFrame}>
      <Map
        accessibilityLabel="Provider locations map"
        mapStyle={mapStyle}
        onDidFinishLoadingMap={() => { setMapFailed(false); setMapLoadCount((count) => count + 1); }}
        onDidFailLoadingMap={() => setMapFailed(true)}
        logoPosition={{ top: topInset + 136, left: spacing.sm }}
        attributionPosition={{ bottom: bottomInset + spacing.sm, right: spacing.sm }}
        style={styles.map}
        tintColor={colors.primary}
      >
        <Camera ref={camera} initialViewState={initialViewState} />
        <Images images={{ veterinary: require('../../../assets/map/veterinary.png'), grooming: require('../../../assets/map/grooming.png'), pharmacy: require('../../../assets/map/pharmacy.png'), boarding: require('../../../assets/map/boarding.png') }} />
        <GeoJSONSource ref={source} id="providers" data={featureCollection} hitbox={{ top: 22, right: 22, bottom: 22, left: 22 }} cluster clusterRadius={44} clusterMaxZoom={14} onPress={(event) => { void onFeaturePress(event).catch(() => undefined); }}>
          <Layer type="circle" id="selected-halo" filter={['all', ['!', ['has', 'point_count']], ['==', ['get', 'selected'], true]]} style={{ circleRadius: 25, circleColor: colors.primary, circleOpacity: 0.12, circleStrokeWidth: 3, circleStrokeColor: colors.surface }} />
          <Layer type="circle" id="provider-pins" filter={['!', ['has', 'point_count']]} style={{ circleRadius: 16, circleColor: ['match', ['get', 'categoryId'], 'grooming', '#C27803', 'pet-pharmacy', '#2563EB', 'boarding-daycare', '#0D9488', '#0F766E'], circleStrokeWidth: 2, circleStrokeColor: theme.scheme === 'dark' ? '#0B1715' : '#FFFFFF' }} />
          <Layer type="symbol" id="provider-category-icons" filter={['!', ['has', 'point_count']]} style={{ iconImage: ['match', ['get', 'categoryId'], 'grooming', 'grooming', 'pet-pharmacy', 'pharmacy', 'boarding-daycare', 'boarding', 'veterinary'], iconSize: 0.72 }} />
          <Layer type="circle" id="provider-clusters" filter={['has', 'point_count']} style={{ circleRadius: ['interpolate', ['linear'], ['get', 'point_count'], 2, 18, 50, 25], circleColor: theme.scheme === 'dark' ? '#2DD4BF' : '#0D6E64', circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
          <Layer type="symbol" id="provider-cluster-count" filter={['has', 'point_count']} style={{ textField: ['get', 'point_count_abbreviated'], textSize: 13, textFont: ['Noto Sans Bold'], textColor: theme.scheme === 'dark' ? '#0B1715' : '#FFFFFF' }} />
        </GeoJSONSource>
        {locationFeature ? <GeoJSONSource id="user-location" data={locationFeature}>
          <Layer type="circle" id="user-location-halo" style={{ circleRadius: 22, circleColor: '#38BDF8', circleOpacity: 0.24 }} />
          <Layer type="circle" id="user-location-dot" style={{ circleRadius: 8, circleColor: '#38BDF8', circleStrokeWidth: 2.5, circleStrokeColor: '#FFFFFF' }} />
        </GeoJSONSource> : null}
      </Map>
      <Pressable accessibilityRole="button" accessibilityLabel="Use current location (Near me)" onPress={() => { void lightImpact(); onNearMe(); }} style={({ pressed }) => [styles.nearMeButton, { bottom: bottomInset + 88 + (largeText ? 216 : 144) + spacing.smMd }, pressed && styles.previewPressed]}>
        <Ionicons accessible={false} name="navigate" size={iconSizes.md} color={mapOverlayText} />
      </Pressable>
      {hasMore ? (
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: loadingMore }} disabled={loadingMore} onPress={onLoadMore} style={({ pressed }) => [styles.moreButton, styles.mapMoreButton, { top: topInset + 128 }, pressed && styles.previewPressed]}>
          <Text style={styles.moreButtonLabel}>{loadingMore ? 'Loading…' : 'Load more'}</Text>
        </Pressable>
      ) : null}
      {providers.length ? (
        <FlatList
          ref={deck}
          data={deckProviders}
          horizontal
          pagingEnabled
          snapToInterval={deckItemInterval}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.deckContent}
          ItemSeparatorComponent={() => <View style={styles.deckGap} />}
          keyExtractor={(provider) => provider.id}
          style={[styles.deck, { bottom: bottomInset + 88, height: largeText ? 216 : 144 }]}
          onMomentumScrollEnd={(event) => {
            const provider = deckProviders[Math.round(event.nativeEvent.contentOffset.x / deckItemInterval)];
            if (provider) setSelectedProviderId(provider.id);
          }}
          getItemLayout={(_, index) => {
            return { length: deckItemInterval, offset: deckItemInterval * index, index };
          }}
          renderItem={({ item }) => (
            <View style={[styles.deckCard, largeText && { minHeight: 200 }]}>
              <View style={styles.previewDetails}>
                <View style={styles.previewIcon}>
                  <Ionicons accessible={false} name={getServiceCategory(item.category_id)?.icon ?? 'paw-outline'} size={24} color={colors.primary} />
                </View>
                <View style={styles.previewCopy}>
                  <Text numberOfLines={2} style={[styles.previewName, { color: mapOverlayText }]}>{item.name}</Text>
                  <View style={styles.previewBadges}>
                    <Text style={[styles.previewCategory, { color: mapOverlayText, backgroundColor: mapOverlayBackground }]}>{getServiceCategory(item.category_id)?.name || 'Pet care'}</Text>
                    <Text style={[styles.previewVerified, { color: mapOverlayText, backgroundColor: mapOverlayBackground }]}>{item.verification_status === 'verified' ? 'Verified' : 'Community-listed'}</Text>
                  </View>
                  <View style={styles.previewMeta}>
                    <Ionicons accessible={false} name="location-outline" size={14} color={mapOverlayText} />
                    <Text style={[styles.previewMetaText, { color: mapOverlayText }]}>{getProviderLocationLabel(item)}</Text>
                  </View>
                  {userLocation ? <Text style={[styles.previewMetaText, { color: mapOverlayText }]}>{formatDistanceKm(getDistanceKm(userLocation, item))}</Text> : null}
                </View>
              </View>
              <View style={styles.previewActions}>
                <Pressable accessibilityRole="button" accessibilityLabel={`View ${item.name} profile`} onPress={() => onOpenProvider(item)} style={[styles.profileAction, styles.previewAction]}><Text style={styles.profileActionText}>Profile</Text></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`Directions to ${item.name}`} onPress={() => { const address = [item.address_line, item.barangay, item.city_municipality].filter(Boolean).join(', ') || `${item.latitude},${item.longitude}`; void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`).catch(() => undefined); }} style={[styles.directionsAction, styles.previewAction]}><Ionicons accessible={false} importantForAccessibility="no" name="navigate-outline" size={iconSizes.sm} color={colors.primary} /><Text style={styles.directionsActionText}>Directions</Text></Pressable>
              </View>
            </View>
          )}
        />
      ) : null}
    </View>
  );
}

function getInitialViewState(providers: MappedProvider[]) {
  const [west, south, east, north] = getProviderBounds(providers)!;
  if (west === east && south === north) return { center: [west, south] as [number, number], zoom: 11 };
  return { bounds: [west, south, east, north] as [number, number, number, number], padding: { top: 32, right: 32, bottom: 32, left: 32 } };
}

function createStyles({ colors, shadows, overlays, scheme }: AppTheme) {
return StyleSheet.create({
  mapFrame: { flex: 1, minHeight: 300, overflow: 'hidden', backgroundColor: colors.primarySoft },
  map: { flex: 1 },
  deck: { position: 'absolute', left: spacing.lg, right: 0, height: 144 },
  deckContent: { paddingRight: spacing.lg },
  deckGap: { width: spacing.smMd },
  deckCard: { width: deckCardWidth, minHeight: 144, justifyContent: 'space-between', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, overflow: 'hidden', borderRadius: radii.spatial, borderCurve: 'continuous', ...overlays.floating, backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)', borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', borderWidth: 1, ...shadows.overlay },
  previewDetails: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 0 },
  previewIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.primarySoft },
  previewCopy: { flex: 1, gap: spacing.xs },
  previewName: { ...typography.h3, color: colors.textPrimary },
  previewBadges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  previewCategory: { ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary, overflow: 'hidden', borderRadius: radii.pill, paddingHorizontal: spacing.sm, backgroundColor: colors.primarySoft },
  previewMeta: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  previewMetaText: { ...typography.caption, color: colors.textSecondary, flex: 1, flexShrink: 1 },
  previewActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  previewAction: { flex: 1, flexShrink: 1 },
  profileAction: { minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.primary },
  profileActionText: { ...typography.caption, fontFamily: fonts.semibold, color: colors.onPrimary },
  directionsAction: { minHeight: 48, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  directionsActionText: { ...typography.caption, color: colors.primary },
  previewVerified: { ...typography.caption, color: colors.success, backgroundColor: colors.surface, overflow: 'hidden', borderRadius: radii.pill, paddingHorizontal: spacing.sm },
  previewPressed: { opacity: 0.78 },
  moreButton: { minHeight: 48, flexShrink: 1, flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radii.pill, borderWidth: 1, borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)', ...shadows.overlay },
  mapMoreButton: { position: 'absolute', right: spacing.md },
  nearMeButton: { position: 'absolute', right: spacing.md, width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)', borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', borderWidth: 1, ...shadows.overlay },
  moreButtonLabel: { ...typography.bodySmall, color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', flexShrink: 1 },
  fallback: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl, borderRadius: radii.lg, backgroundColor: colors.primarySoft },
  fallbackIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.surface },
  fallbackTitle: { ...typography.h3, color: colors.textPrimary, textAlign: 'center' },
  fallbackDescription: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center', maxWidth: 300 },
});
}
