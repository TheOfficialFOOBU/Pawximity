import { Camera, GeoJSONSource, Layer, Map, Images, type CameraRef, type GeoJSONSourceRef, type PressEventWithFeatures } from '@maplibre/maplibre-react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { getServiceCategory } from '@/constants/service-categories';
import type { MappedProvider } from '@/features/discovery/map';
import { getMapFallbackReason } from '@/features/discovery/map';
import { getProviderLocationLabel } from '@/features/discovery/presentation';
import { fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { lightImpact } from '@/shared/utils/haptics';
import { formatDistanceKm, getDistanceKm, type UserCoordinates } from '@/shared/utils/user-location';

type ProviderMapProps = {
  providers: MappedProvider[];
  area: string;
  bottomInset: number;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onOpenProvider: (provider: MappedProvider) => void;
  userLocation: UserCoordinates | null;
  onNearMe: () => void;
};

export function ProviderMap({ providers, area, bottomInset, hasMore, loadingMore, onLoadMore, onOpenProvider, userLocation, onNearMe }: ProviderMapProps) {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [selectedProvider, setSelectedProvider] = useState<MappedProvider | null>(null);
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
    const feature = event.nativeEvent.features[0];
    if (!feature) return;
    if (feature.properties?.cluster) {
      const zoom = await source.current?.getClusterExpansionZoom(Number(feature.properties.cluster_id));
      if (zoom !== undefined && feature.geometry.type === 'Point') camera.current?.easeTo({ center: feature.geometry.coordinates as [number, number], zoom, duration: 450, easing: 'ease' });
      return;
    }
    const provider = providers.find(({ id }) => id === feature.properties?.providerId);
    if (provider) { void lightImpact(); setSelectedProvider(provider); }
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
      </View>
    );
  }

  const mapStyle = `https://api.maptiler.com/maps/${theme.scheme === 'dark' ? 'streets-v4-dark' : 'streets-v4'}/style.json?key=${encodeURIComponent(mapTilerKey!)}`;
  const selectedArea = selectedProvider ? getProviderLocationLabel(selectedProvider) : null;

  return (
    <View style={styles.mapFrame}>
      <Map
        accessibilityLabel="Provider locations map"
        mapStyle={mapStyle}
        onDidFinishLoadingMap={() => setMapLoadCount((count) => count + 1)}
        onDidFailLoadingMap={() => setMapFailed(true)}
        logoPosition={{ top: spacing.sm, left: spacing.sm }}
        attributionPosition={{ bottom: spacing.sm, right: spacing.sm }}
        style={styles.map}
        tintColor={colors.primary}
      >
        <Camera ref={camera} initialViewState={initialViewState} />
        <Images images={{ veterinary: require('../../../assets/map/veterinary.png'), grooming: require('../../../assets/map/grooming.png'), pharmacy: require('../../../assets/map/pharmacy.png'), boarding: require('../../../assets/map/boarding.png') }} />
        <GeoJSONSource ref={source} id="providers" data={featureCollection} cluster clusterRadius={44} clusterMaxZoom={14} onPress={(event) => { void onFeaturePress(event); }}>
          <Layer type="circle" id="selected-halo" filter={['all', ['!', ['has', 'point_count']], ['==', ['get', 'selected'], true]]} style={{ circleRadius: 17, circleColor: colors.primary, circleOpacity: 0.25, circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
          <Layer type="circle" id="provider-pins" filter={['!', ['has', 'point_count']]} style={{ circleRadius: 15, circleColor: ['match', ['get', 'categoryId'], 'grooming', '#C27803', 'pet-pharmacy', '#2563EB', 'boarding-daycare', '#0D9488', '#0F766E'], circleStrokeWidth: 2, circleStrokeColor: theme.scheme === 'dark' ? '#0B1715' : '#FFFFFF' }} />
          <Layer type="symbol" id="provider-category-icons" filter={['!', ['has', 'point_count']]} style={{ iconImage: ['match', ['get', 'categoryId'], 'grooming', 'grooming', 'pet-pharmacy', 'pharmacy', 'boarding-daycare', 'boarding', 'veterinary'], iconAllowOverlap: true, iconIgnorePlacement: true, iconSize: 0.42 }} />
          <Layer type="circle" id="provider-clusters" filter={['has', 'point_count']} style={{ circleRadius: ['interpolate', ['linear'], ['get', 'point_count'], 2, 18, 50, 25], circleColor: theme.scheme === 'dark' ? '#2DD4BF' : '#0D6E64', circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
          <Layer type="symbol" id="provider-cluster-count" filter={['has', 'point_count']} style={{ textField: ['get', 'point_count_abbreviated'], textSize: 13, textFont: ['Noto Sans Bold'], textColor: theme.scheme === 'dark' ? '#0B1715' : '#FFFFFF', textAllowOverlap: true }} />
        </GeoJSONSource>
        {locationFeature ? <GeoJSONSource id="user-location" data={locationFeature}><Layer type="circle" id="user-location-dot" style={{ circleRadius: 7, circleColor: '#38BDF8', circleStrokeWidth: 3, circleStrokeColor: colors.surface }} /></GeoJSONSource> : null}
      </Map>
      <Pressable accessibilityRole="button" accessibilityLabel="Use current location (Near me)" onPress={() => { void lightImpact(); onNearMe(); }} style={({ pressed }) => [styles.nearMeButton, pressed && styles.previewPressed]}>
        <Ionicons accessible={false} name="navigate" size={iconSizes.sm} color={colors.primary} />
        <Text style={styles.moreButtonLabel}>Near me</Text>
      </Pressable>
      {hasMore ? (
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: loadingMore }} disabled={loadingMore} onPress={onLoadMore} style={({ pressed }) => [styles.moreButton, styles.mapMoreButton, pressed && styles.previewPressed]}>
          <Text style={styles.moreButtonLabel}>{loadingMore ? 'Loading…' : 'Load more'}</Text>
        </Pressable>
      ) : null}
      {selectedProvider ? (
        <View style={[styles.preview, { bottom: bottomInset + 88 }]}>
          <View style={styles.previewIcon}>
            <Ionicons accessible={false} name={getServiceCategory(selectedProvider.category_id)?.icon ?? 'paw-outline'} size={24} color={colors.primary} />
          </View>
          <View style={styles.previewCopy}>
            <Text numberOfLines={1} style={styles.previewName}>{selectedProvider.name}</Text>
            <View style={styles.previewBadges}>
              <Text style={styles.previewCategory}>{getServiceCategory(selectedProvider.category_id)?.name || 'Pet care'}</Text>
              <Text style={[styles.previewVerified, selectedProvider.verification_status !== 'verified' && styles.previewCommunity]}>{selectedProvider.verification_status === 'verified' ? 'Verified' : 'Community-listed'}</Text>
            </View>
            <View style={styles.previewMeta}>
              <Ionicons accessible={false} name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.previewMetaText}>{selectedArea}</Text>
            </View>
            {userLocation ? <Text style={styles.previewMetaText}>{formatDistanceKm(getDistanceKm(userLocation, selectedProvider))}</Text> : null}
          </View>
          <View style={styles.previewActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={`View ${selectedProvider.name} profile`} onPress={() => onOpenProvider(selectedProvider)} style={styles.profileAction}><Text style={styles.profileActionText}>View Profile</Text></Pressable>
            {selectedProvider.address_line || selectedProvider.city_municipality ? <Pressable accessibilityRole="button" accessibilityLabel={`Directions to ${selectedProvider.name}`} onPress={() => { const address = [selectedProvider.address_line, selectedProvider.barangay, selectedProvider.city_municipality].filter(Boolean).join(', '); void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`).catch(() => undefined); }} style={styles.directionsAction}><Text style={styles.directionsActionText}>Directions</Text></Pressable> : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function getInitialViewState(providers: MappedProvider[]) {
  const [west, south, east, north] = getProviderBounds(providers)!;
  if (west === east && south === north) return { center: [west, south] as [number, number], zoom: 11 };
  return { bounds: [west, south, east, north] as [number, number, number, number], padding: { top: 32, right: 32, bottom: 32, left: 32 } };
}

function getProviderBounds(providers: MappedProvider[]): [number, number, number, number] | null {
  if (!providers.length) return null;
  const longitudes = providers.map(({ longitude }) => longitude);
  const latitudes = providers.map(({ latitude }) => latitude);
  return [Math.min(...longitudes), Math.min(...latitudes), Math.max(...longitudes), Math.max(...latitudes)];
}

function createStyles({ colors, shadows, overlays }: AppTheme) {
return StyleSheet.create({
  mapFrame: { flex: 1, minHeight: 300, overflow: 'hidden', borderRadius: radii.lg, backgroundColor: colors.primarySoft },
  map: { flex: 1 },
  preview: { position: 'absolute', right: spacing.md, bottom: 88, left: spacing.md, minHeight: 132, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, overflow: 'hidden', borderRadius: radii.lg, ...overlays.floating, backgroundColor: colors.surface, ...shadows.overlay },
  previewIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.primarySoft },
  previewCopy: { flex: 1, gap: spacing.xs },
  previewName: { ...typography.h3, color: colors.textPrimary },
  previewBadges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  previewCategory: { ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary, overflow: 'hidden', borderRadius: radii.pill, paddingHorizontal: spacing.sm, backgroundColor: colors.primarySoft },
  previewMeta: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  previewMetaText: { ...typography.caption, color: colors.textSecondary, flex: 1, flexShrink: 1 },
  previewActions: { gap: spacing.xs },
  profileAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radii.md, backgroundColor: colors.primary },
  profileActionText: { ...typography.caption, fontFamily: fonts.semibold, color: colors.onPrimary },
  directionsAction: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  directionsActionText: { ...typography.caption, color: colors.textPrimary },
  previewVerified: { ...typography.caption, color: colors.success, backgroundColor: colors.surface, overflow: 'hidden', borderRadius: radii.pill, paddingHorizontal: spacing.sm },
  previewCommunity: { color: colors.textSecondary, backgroundColor: colors.background },
  previewPressed: { opacity: 0.78 },
  moreButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  mapMoreButton: { position: 'absolute', top: spacing.md + 56, right: spacing.md },
  nearMeButton: { position: 'absolute', top: spacing.md, right: spacing.md, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.surface, ...shadows.overlay },
  moreButtonLabel: { ...typography.bodySmall, color: colors.textPrimary },
  fallback: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl, borderRadius: radii.lg, backgroundColor: colors.primarySoft },
  fallbackIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.surface },
  fallbackTitle: { ...typography.h3, color: colors.textPrimary, textAlign: 'center' },
  fallbackDescription: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center', maxWidth: 300 },
});
}
