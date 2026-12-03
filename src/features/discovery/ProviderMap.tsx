import { Camera, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getServiceCategory } from '@/constants/service-categories';
import type { MappedProvider } from '@/features/discovery/map';
import { getMapFallbackReason } from '@/features/discovery/map';
import { getProviderLocationLabel } from '@/features/discovery/presentation';
import { colors, fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { lightImpact } from '@/shared/utils/haptics';

type ProviderMapProps = {
  providers: MappedProvider[];
  area: string;
  bottomInset: number;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onOpenProvider: (provider: MappedProvider) => void;
};

export function ProviderMap({ providers, area, bottomInset, hasMore, loadingMore, onLoadMore, onOpenProvider }: ProviderMapProps) {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [selectedProvider, setSelectedProvider] = useState<MappedProvider | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [mapLoadCount, setMapLoadCount] = useState(0);
  const camera = useRef<CameraRef>(null);
  const providerKey = useMemo(() => providers.map(({ id, latitude, longitude }) => `${id}:${latitude}:${longitude}`).join('|'), [providers]);
  // A stable signature avoids camera refits when callers recreate a filtered array during rerenders.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const providerBounds = useMemo(() => getProviderBounds(providers), [providerKey]);
  const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY?.trim();
  const fallbackReason = useMemo(() => getMapFallbackReason(mapTilerKey, providers), [mapTilerKey, providers]);
  const initialViewState = useMemo(() => getInitialViewState(providers), [providers]);

  useEffect(() => {
    if (!mapLoadCount || !providerBounds) return;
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
  }, [area, mapLoadCount, providerBounds]);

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
        {providers.map((provider) => (
          <Marker
            key={provider.id}
            accessibilityLabel={`${provider.name}, map pin`}
            accessibilityRole="button"
            accessible
            id={provider.id}
            lngLat={[provider.longitude, provider.latitude]}
            onPress={() => { void lightImpact(); setSelectedProvider(provider); }}
          >
            <View style={[styles.pin, { backgroundColor: getPinColor(provider.category_id, colors) }, selectedProvider?.id === provider.id && styles.selectedPin]}>
              <Ionicons accessible={false} name={getServiceCategory(provider.category_id)?.icon ?? 'paw-outline'} size={iconSizes.sm} color={getPinForeground(provider.category_id, colors, theme.scheme)} />
            </View>
          </Marker>
        ))}
      </Map>
      {hasMore ? (
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: loadingMore }} disabled={loadingMore} onPress={onLoadMore} style={({ pressed }) => [styles.moreButton, styles.mapMoreButton, pressed && styles.previewPressed]}>
          <Text style={styles.moreButtonLabel}>{loadingMore ? 'Loading…' : 'Load more'}</Text>
        </Pressable>
      ) : null}
      {selectedProvider ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${selectedProvider.name}${selectedArea ? `, ${selectedArea}` : ''}`}
          onPress={() => onOpenProvider(selectedProvider)}
          style={({ pressed }) => [styles.preview, { bottom: bottomInset + 88 }, pressed && styles.previewPressed]}
        >
          <BlurView intensity={40} tint={theme.scheme === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          <View style={styles.previewIcon}>
            <Ionicons accessible={false} name={getServiceCategory(selectedProvider.category_id)?.icon ?? 'paw-outline'} size={24} color={colors.primary} />
          </View>
          <View style={styles.previewCopy}>
            <Text style={styles.previewName}>{selectedProvider.name}</Text>
            <View style={styles.previewBadges}>
              <Text style={styles.previewCategory}>{getServiceCategory(selectedProvider.category_id)?.name || 'Pet care'}</Text>
              <Text style={[styles.previewVerified, selectedProvider.verification_status !== 'verified' && styles.previewCommunity]}>{selectedProvider.verification_status === 'verified' ? 'Verified' : 'Community-listed'}</Text>
            </View>
            <View style={styles.previewMeta}>
              <Ionicons accessible={false} name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.previewMetaText}>{selectedArea}</Text>
            </View>
          </View>
          <Ionicons accessible={false} name="chevron-forward" size={20} color={colors.textSecondary} />
        </Pressable>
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

function getPinColor(categoryId: string, palette = colors) {
  const category = getServiceCategory(categoryId)?.id;
  return category === 'grooming' ? palette.leaf800
    : category === 'pet-pharmacy' ? palette.cobalt800
      : category === 'boarding-daycare' ? palette.clay800
        : palette.lagoon700;
}

function getPinForeground(categoryId: string, palette: AppTheme['colors'], scheme: 'light' | 'dark') {
  if (scheme === 'dark') return palette.background;
  return getServiceCategory(categoryId)?.id === 'boarding-daycare' ? palette.clayInk900 : palette.white;
}

function createStyles({ colors, shadows, overlays }: AppTheme) {
return StyleSheet.create({
  mapFrame: { flex: 1, minHeight: 300, overflow: 'hidden', borderRadius: radii.lg, backgroundColor: colors.primarySoft },
  map: { flex: 1 },
  pin: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, borderWidth: 3, borderColor: colors.surface, ...shadows.card },
  selectedPin: { borderColor: colors.lagoon950 },
  preview: { position: 'absolute', right: spacing.md, bottom: 88, left: spacing.md, minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, overflow: 'hidden', borderRadius: radii.lg, ...overlays.floating, backgroundColor: colors.surface, ...shadows.overlay },
  previewIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.primarySoft },
  previewCopy: { flex: 1, gap: spacing.xs },
  previewName: { ...typography.h3, color: colors.textPrimary },
  previewBadges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  previewCategory: { ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary, overflow: 'hidden', borderRadius: radii.pill, paddingHorizontal: spacing.sm, backgroundColor: colors.primarySoft },
  previewMeta: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  previewMetaText: { ...typography.caption, color: colors.textSecondary, flex: 1, flexShrink: 1 },
  previewVerified: { ...typography.caption, color: colors.success, backgroundColor: colors.surface, overflow: 'hidden', borderRadius: radii.pill, paddingHorizontal: spacing.sm },
  previewCommunity: { color: colors.textSecondary, backgroundColor: colors.background },
  previewPressed: { opacity: 0.78 },
  moreButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  mapMoreButton: { position: 'absolute', top: spacing.md, right: spacing.md },
  moreButtonLabel: { ...typography.bodySmall, color: colors.textPrimary },
  fallback: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl, borderRadius: radii.lg, backgroundColor: colors.primarySoft },
  fallbackIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.surface },
  fallbackTitle: { ...typography.h3, color: colors.textPrimary, textAlign: 'center' },
  fallbackDescription: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center', maxWidth: 300 },
});
}
