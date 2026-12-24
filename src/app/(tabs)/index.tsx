import Ionicons from '@expo/vector-icons/Ionicons';
import { Camera, GeoJSONSource, Layer, Map, type CameraRef } from '@maplibre/maplibre-react-native';
import { LinearGradient as ExpoGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { Keyboard, Linking, PixelRatio, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { getServiceCategory, serviceCategories } from '@/constants/service-categories';
import { filterMappedProviders, getNearestMappedProviders, getProviderBounds } from '@/features/discovery/map';
import { listNearbyProviders, listPublishedProviders } from '@/features/discovery/api/providers';
import type { PublishedProvider } from '@/features/discovery/api/types';
import { useSelectedArea } from '@/features/discovery/useSelectedArea';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { brandRadar, fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { BookmarkButton } from '@/shared/ui/BookmarkButton';
import { Screen } from '@/shared/ui/Screen';
import { SearchField } from '@/shared/ui/SearchField';
import { AnimatedEntry } from '@/shared/ui/AnimatedEntry';
import { LuminousSurface } from '@/shared/ui/LuminousSurface';
import { SpringPressable } from '@/shared/ui/SpringPressable';
import { getProviderCategoryTint } from '@/shared/ui/ProviderRow';
import { SkeletonPulse } from '@/shared/ui/SkeletonPulse';
import { Button } from '@/shared/ui/Button';
import { PawximityBrand } from '@/shared/ui/PawximityBrand';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { mediumImpact } from '@/shared/utils/haptics';
import { formatDistanceKm, getDistanceKm, requestForegroundLocation, type UserCoordinates } from '@/shared/utils/user-location';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function DiscoverScreen() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const scheme = theme.scheme;
  const insets = useSafeAreaInsets();
  const { isCompact, isTablet, width, bottomNavClearance } = useResponsiveLayout();
  const largeText = PixelRatio.getFontScale() > 1.15;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const sonarProgress = useSharedValue(0);
  const [query, setQuery] = useState('');
  const [areaOpen, setAreaOpen] = useState(false);
  const [featured, setFeatured] = useState<PublishedProvider[]>([]);
  const [nearbyClinics, setNearbyClinics] = useState<PublishedProvider[]>([]);
  const [featuredArea, setFeaturedArea] = useState<string | null>(null);
  const [featuredError, setFeaturedError] = useState(false);
  const [featuredRefreshKey, setFeaturedRefreshKey] = useState(0);
  const [userLocation, setUserLocation] = useState<UserCoordinates | null>(null);
  const [locationUnavailable, setLocationUnavailable] = useState(false);
  const [failedRadarKey, setFailedRadarKey] = useState<string | null>(null);
  const [loadedRadarKey, setLoadedRadarKey] = useState<string | null>(null);
  const radarCamera = useRef<CameraRef>(null);
  const { area, selectArea } = useSelectedArea();
  const featuredKey = userLocation ? `${area}:${userLocation.latitude},${userLocation.longitude}` : area;
  const featuredLoading = featuredArea !== featuredKey;
  const { isSaved, toggle } = useSavedProviders();

  useEffect(() => {
    if (isFocused && !reduceMotion) sonarProgress.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1);
    else cancelAnimation(sonarProgress);
    return () => cancelAnimation(sonarProgress);
  }, [isFocused, reduceMotion, sonarProgress]);
  const sonarStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0.35 : interpolate(sonarProgress.value, [0, 1], [0.55, 0]),
    transform: [{ scale: reduceMotion ? 1 : interpolate(sonarProgress.value, [0, 1], [0.55, 1.4]) }],
  }), [reduceMotion]);

  function openResults(params: Record<string, string>) {
    Keyboard.dismiss();
    router.push({ pathname: '/results', params });
  }

  useEffect(() => {
    let cancelled = false;
    const load = userLocation
      ? Promise.all([listNearbyProviders(userLocation), listNearbyProviders(userLocation, 'veterinary')])
      : Promise.all([listPublishedProviders({ area, page: 0 }), Promise.resolve({ data: [], error: null })]);
    void load.then(([featuredResult, clinicResult]) => {
      if (featuredResult.error || clinicResult.error) throw new Error(featuredResult.error ?? clinicResult.error ?? 'Unable to load nearby providers.');
      if (!cancelled) { setFeatured(featuredResult.data ?? []); setNearbyClinics(clinicResult.data ?? []); setFeaturedArea(featuredKey); setFeaturedError(false); }
    }).catch(() => { if (!cancelled) { setFeatured([]); setNearbyClinics([]); setFeaturedArea(featuredKey); setFeaturedError(true); } });
    return () => { cancelled = true; };
  }, [area, featuredKey, featuredRefreshKey, userLocation]);

  async function findNearestCare() {
    const coordinates = await requestForegroundLocation();
    setUserLocation(coordinates);
    setLocationUnavailable(!coordinates);
  }

  const mappedFeatured = useMemo(() => filterMappedProviders(featured), [featured]);
  const nearestProviders = useMemo(() => userLocation
    ? getNearestMappedProviders(nearbyClinics, userLocation)
    : [], [nearbyClinics, userLocation]);
  const closestProvider = nearestProviders[0];
  const closestDistance = userLocation && closestProvider ? getDistanceKm(userLocation, closestProvider) : null;
  const closestDistanceLabel = closestDistance === null ? null : formatDistanceKm(closestDistance);
  const radarBounds = useMemo(() => getProviderBounds(mappedFeatured), [mappedFeatured]);
  const radarCenter = useMemo<[number, number] | null>(() => userLocation
    ? [userLocation.longitude, userLocation.latitude]
    : radarBounds
      ? [(radarBounds[0] + radarBounds[2]) / 2, (radarBounds[1] + radarBounds[3]) / 2]
      : null, [radarBounds, userLocation]);
  const radarInitialViewState = radarCenter ? { center: radarCenter, zoom: 13.5 } : null;
  const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY?.trim();
  const radarMapKey = `${area}:${userLocation ? `${userLocation.latitude},${userLocation.longitude}` : 'area'}:${theme.scheme}`;
  const radarMapFailed = failedRadarKey === radarMapKey;
  useEffect(() => {
    if (!mapTilerKey || !radarCenter || loadedRadarKey === radarMapKey || radarMapFailed) return;
    const timeout = setTimeout(() => setFailedRadarKey(radarMapKey), 15000);
    return () => clearTimeout(timeout);
  }, [loadedRadarKey, mapTilerKey, radarCenter, radarMapFailed, radarMapKey]);
  const radarFeatures = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(() => ({
    type: 'FeatureCollection',
    features: mappedFeatured.map((provider) => ({
      type: 'Feature',
      id: provider.id,
      geometry: { type: 'Point', coordinates: [provider.longitude, provider.latitude] },
      properties: { categoryId: getServiceCategory(provider.category_id)?.id ?? 'veterinary' },
    })),
  }), [mappedFeatured]);

  useEffect(() => {
    if (radarCenter && (userLocation || !featuredLoading)) radarCamera.current?.flyTo({ center: radarCenter, zoom: 13.5, duration: 700, easing: 'ease' });
  }, [radarCenter, featuredLoading, userLocation]);

  return (
    <Screen edges={['left', 'right']} contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.xs, paddingBottom: bottomNavClearance }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View pointerEvents="none" style={[styles.radarBackground, { top: -insets.top - spacing.xs }]}>
            {mapTilerKey && radarInitialViewState && !radarMapFailed ? (
              <Map
                accessibilityLabel={`Map preview of care providers in ${area}`}
                mapStyle={`https://api.maptiler.com/maps/${theme.scheme === 'dark' ? 'streets-v4-dark' : 'streets-v4'}/style.json?key=${encodeURIComponent(mapTilerKey)}`}
                attributionPosition={{ top: insets.top + 64, right: 8 }}
                logoPosition={{ top: insets.top + 64, left: 8 }}
                onDidFailLoadingMap={() => setFailedRadarKey(radarMapKey)}
                onDidFinishLoadingMap={() => setLoadedRadarKey(radarMapKey)}
                dragPan={false}
                touchZoom={false}
                doubleTapZoom={false}
                doubleTapHoldZoom={false}
                touchRotate={false}
                touchPitch={false}
                compass={false}
                scaleBar={false}
                style={StyleSheet.absoluteFill}
              >
                <Camera ref={radarCamera} initialViewState={radarInitialViewState} />
                <GeoJSONSource id="discover-radar-providers" data={radarFeatures}>
                  <Layer type="circle" id="discover-radar-glow" style={{ circleRadius: 15, circleColor: ['match', ['get', 'categoryId'], 'grooming', brandRadar.sky, 'boarding-daycare', brandRadar.sky, brandRadar.emerald], circleOpacity: 0.32 }} />
                  <Layer type="circle" id="discover-radar-pins" style={{ circleRadius: 7, circleColor: ['match', ['get', 'categoryId'], 'grooming', brandRadar.sky, 'boarding-daycare', brandRadar.sky, brandRadar.emerald], circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
                </GeoJSONSource>
                {userLocation ? <GeoJSONSource id="discover-radar-user" data={{ type: 'Feature', geometry: { type: 'Point', coordinates: [userLocation.longitude, userLocation.latitude] }, properties: {} }}>
                  <Layer type="circle" id="discover-radar-user-halo" style={{ circleRadius: 22, circleColor: '#38BDF8', circleOpacity: 0.24 }} />
                  <Layer type="circle" id="discover-radar-user-dot" style={{ circleRadius: 8, circleColor: '#38BDF8', circleStrokeWidth: 2.5, circleStrokeColor: '#FFFFFF' }} />
                </GeoJSONSource> : null}
              </Map>
            ) : null}
          </View>
        <View style={[styles.brandHeader, { paddingHorizontal: isCompact ? 14 : isTablet ? 32 : 20 }]}>
          <PawximityBrand />
          <Pressable accessibilityRole="button" accessibilityLabel={`Choose area. Current area: ${userLocation ? `Near me${userLocation.placeLabel ? ` · ${userLocation.placeLabel}` : ''}` : area}`} accessibilityState={{ expanded: areaOpen }} onPress={() => setAreaOpen(true)} style={({ pressed }) => [styles.areaPill, pressed && styles.pressed]}>
            <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={scheme === 'dark' ? '#F4F8F7' : '#0C1F1C'} />
            <Text numberOfLines={2} maxFontSizeMultiplier={1.35} style={styles.areaLabel}>{userLocation ? `Near me${userLocation.placeLabel ? ` · ${userLocation.placeLabel}` : ''}` : area}</Text>
            <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={iconSizes.sm} color={scheme === 'dark' ? '#F4F8F7' : '#0C1F1C'} />
          </Pressable>
        </View>
        <View style={styles.radarControls}>
          <SpringPressable accessibilityRole="button" accessibilityLabel={`Open full map for ${area}`} onPress={() => openResults(userLocation ? { location: area, view: 'map', nearMe: 'true' } : { location: area, view: 'map' })} style={styles.mapOpenHitArea}>
            <View style={styles.mapOpenGlass}>
              <View style={styles.mapOpenButton}>
                <Ionicons accessible={false} importantForAccessibility="no" name="expand-outline" size={iconSizes.sm} color={scheme === 'dark' ? '#F4F8F7' : '#0C1F1C'} />
                <Text numberOfLines={1} maxFontSizeMultiplier={1.35} style={styles.mapOpenLabel}>Open Full Map</Text>
                </View>
            </View>
          </SpringPressable>
        </View>
        {featuredError || radarMapFailed ? <View style={styles.heroStatus}><Text style={styles.heroStatusText}>Unable to connect. Check your internet connection and try again.</Text><Button label="Try again" onPress={() => { setFeaturedRefreshKey((key) => key + 1); setFailedRadarKey(null); setLoadedRadarKey(null); }} /></View> : null}
        <View style={styles.radarCaption}>
          <Text accessibilityRole="header" style={styles.title}>Find care, closer.</Text>
          <Text style={styles.radarCaptionText}>{mappedFeatured.length ? `${mappedFeatured.length} mapped ${mappedFeatured.length === 1 ? 'provider' : 'providers'} in ${area}` : `Explore care in ${area}`}</Text>
        </View>
        <AnimatedEntry style={[styles.radarCanvas, { height: isCompact ? 208 : isTablet ? 280 : 238 }]}>
          <View style={styles.radarFrame}>
            {!mapTilerKey || !radarInitialViewState || radarMapFailed ? <View style={styles.radarFallback}>
              <Ionicons accessible={false} importantForAccessibility="no" name="map-outline" size={36} color={colors.primary} />
              <Text style={styles.radarFallbackText}>{mapTilerKey ? `No mapped providers in ${area} yet` : 'Map preview is unavailable'}</Text>
            </View> : null}
            {mapTilerKey && radarInitialViewState && !radarMapFailed ? <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.sonarCenter}>
              <View style={styles.sonarTrack} />
              <Animated.View style={[styles.sonarRing, sonarStyle]} />
              <View style={styles.sonarCore} />
            </View> : null}
            <ExpoGradient pointerEvents="none" colors={scheme === 'light' ? ['rgba(247,246,242,0)', 'rgba(247,246,242,0.92)', colors.background] : ['rgba(11, 23, 21, 0.02)', 'rgba(11, 23, 21, 0.5)', 'rgba(11, 23, 21, 0.94)', colors.background]} locations={scheme === 'light' ? [0, 0.55, 1] : [0, 0.42, 0.72, 1]} style={[styles.radarScrim, { bottom: -1 }]} />
          </View>
        </AnimatedEntry>
        </View>
        <AreaPicker visible={areaOpen} selectedArea={area} onClose={() => setAreaOpen(false)} onSelect={(nextArea) => { void selectArea(nextArea); setUserLocation(null); setLocationUnavailable(false); setAreaOpen(false); }} onNearMe={() => { void findNearestCare(); }} />

        <View style={styles.searchSection}>
          <View style={styles.searchGlass}>
            <SearchField style={styles.searchInside} accessibilityLabel="Search vets, grooming, and more" onChangeText={setQuery} onSubmitEditing={() => openResults({ query: query.trim(), location: area })} placeholder="Search vets, grooming, and more" showLeadingIcon elevated value={query} />
            <Pressable accessibilityRole="button" accessibilityLabel={userLocation ? 'Refresh nearby results' : 'Enable Near me'} onPress={() => { void findNearestCare(); }} style={({ pressed }) => [styles.quickLocate, pressed && styles.pressed]}>
              <Ionicons accessible={false} importantForAccessibility="no" name="navigate-outline" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.categoryRail, { gap: isCompact ? spacing.xs : spacing.sm, paddingHorizontal: isCompact ? 14 : isTablet ? 32 : 20 }]}>
          {serviceCategories.map((category) => {
            const tint = getProviderCategoryTint(category.name, colors);
            const label = ({ veterinary: 'Vet', grooming: 'Grooming', 'pet-pharmacy': 'Pharmacy', 'boarding-daycare': 'Boarding' } as const)[category.id];
            return (
              <AnimatedEntry key={category.id} style={styles.categoryEntry}>
                <SpringPressable accessibilityRole="button" accessibilityLabel={`${category.name}. Opens category results`} onPress={() => openResults({ category: category.name, location: area })} style={[styles.categoryTile, { backgroundColor: colors.surface }]}>
                  <View style={[styles.categoryIcon, { backgroundColor: tint[0] }]}><Ionicons accessible={false} importantForAccessibility="no" name={category.icon as IconName} size={20} color={tint[1]} /></View>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.categoryLabel}>{label}</Text>
                </SpringPressable>
              </AnimatedEntry>
            );
          })}
        </View>

        <View style={styles.proximityStrip}>
          <View style={styles.proximityStatus}>
            <View style={styles.liveDot} />
            <View style={styles.proximityCopy}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.proximityTitle}>{closestProvider && closestDistanceLabel ? 'Closest clinic' : 'Live proximity'}</Text>
              <Text numberOfLines={1} style={styles.proximitySubtitle}>{closestProvider && closestDistanceLabel ? `${closestProvider.name} · ${closestDistanceLabel}` : locationUnavailable ? 'Location unavailable. Try again.' : userLocation ? `No mapped providers in ${area}` : 'Find care around your current location'}</Text>
            </View>
          </View>
          {closestProvider && closestDistanceLabel ? <Pressable accessibilityRole="button" accessibilityLabel={`Directions to ${closestProvider.name}`} onPress={() => { const address = [closestProvider.address_line, closestProvider.barangay, closestProvider.city_municipality].filter(Boolean).join(', '); const destination = address || `${closestProvider.latitude},${closestProvider.longitude}`; void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`).catch(() => undefined); }} style={({ pressed }) => [styles.proximityAction, pressed && styles.pressed]}><Ionicons accessible={false} importantForAccessibility="no" name="navigate-outline" size={18} color={colors.primary} /><Text maxFontSizeMultiplier={1.35} style={styles.proximityActionText}>Directions</Text></Pressable> : !userLocation ? <Pressable accessibilityRole="button" accessibilityLabel="Enable Near me" onPress={() => { void findNearestCare(); }} style={({ pressed }) => [styles.proximityAction, pressed && styles.pressed]}><Text maxFontSizeMultiplier={1.35} style={styles.proximityActionText}>Enable Near me</Text></Pressable> : null}
        </View>

        {featured.length || featuredLoading ? (
          <View style={styles.featuredSection}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Featured nearby</Text>
            <ScrollView horizontal contentContainerStyle={styles.featuredRail} showsHorizontalScrollIndicator={false}>
              {featuredLoading ? [0, 1].map((item) => <View key={item} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SkeletonPulse style={styles.featuredSkeleton}><View style={styles.featuredSkeletonBand} /><View style={styles.featuredSkeletonLine} /><View style={[styles.featuredSkeletonLine, styles.featuredSkeletonShort]} /></SkeletonPulse></View>) : null}
              {featured.map((provider) => {
                const category = getServiceCategory(provider.category_id);
                const tint = getProviderCategoryTint(category?.name, colors);
                const location = [provider.address_line, provider.barangay, provider.city_municipality, provider.province_or_region]
                  .filter((value, index, all) => value && all.indexOf(value) === index).join(', ') || provider.metro_manila_area || 'Philippines';
                return (
                  <Pressable key={provider.id} accessibilityRole="button" accessibilityLabel={`Open ${provider.name}, ${category?.name ?? 'Pet care'}, ${location}`} onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: provider.slug } })} style={({ pressed }) => [pressed && styles.pressed]}>
                  <LuminousSurface style={[styles.featuredCard, { width: isCompact ? Math.min(248, width * 0.72) : isTablet ? 280 : 264 }]}>
                    <View style={styles.featuredTopRow}>
                      <View style={[styles.featuredIcon, { backgroundColor: tint[0] }]}><Ionicons accessible={false} importantForAccessibility="no" name={(category?.icon ?? 'paw-outline') as IconName} size={20} color={tint[1]} /></View>
                      <BookmarkButton providerName={provider.name} saved={isSaved(provider.id)} onPress={() => toggle(provider)} />
                    </View>
                    <View style={styles.featureInfo}>
                      <Text numberOfLines={2} style={styles.providerName}>{provider.name}</Text>
                      <Text numberOfLines={2} style={styles.providerLocation}>{location}</Text>
                      {userLocation && typeof provider.latitude === 'number' && typeof provider.longitude === 'number' ? <Text numberOfLines={1} style={styles.providerLocation}>{formatDistanceKm(getDistanceKm(userLocation, { latitude: provider.latitude, longitude: provider.longitude }))}</Text> : null}
                    </View>
                    <View style={styles.featuredFooter}>
                      {category ? <Text numberOfLines={1} style={[styles.providerCategory, { backgroundColor: tint[0], color: tint[1] }]}>{category.name}</Text> : <View />}
                      <View style={styles.openPill} pointerEvents="none"><Text style={styles.openLabel}>Open</Text><Ionicons accessible={false} importantForAccessibility="no" name="arrow-forward" size={14} color={colors.primary} /></View>
                    </View>
                  </LuminousSurface>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.urgentSection}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Urgent care</Text>
          <View style={[styles.urgentRow, (isCompact || largeText) && styles.urgentRowStacked]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Veterinary Emergency. Find urgent veterinary care" onPress={() => { void mediumImpact(); openResults({ pathway: 'Veterinary Emergency', location: area }); }} style={({ pressed }) => [styles.urgentTile, styles.vetAction, { borderColor: colors.emergency, shadowColor: colors.emergency }, pressed && styles.pressed]}>
              <View style={styles.urgentBadgeRow}>
                <View style={[styles.urgentBadge, { backgroundColor: scheme === 'dark' ? 'rgba(248,113,113,0.16)' : 'rgba(220,38,38,0.10)' }]}><Ionicons accessible={false} importantForAccessibility="no" name="medkit" size={22} color={scheme === 'dark' ? '#F87171' : '#DC2626'} /></View>
                <Ionicons accessible={false} importantForAccessibility="no" name="chevron-forward" size={20} color={scheme === 'dark' ? '#F87171' : '#DC2626'} />
              </View>
              <View style={styles.urgentCopy}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.urgentTag, { color: scheme === 'dark' ? '#F87171' : '#DC2626' }]}>SOS</Text><Text style={styles.urgentLabel}>Veterinary Emergency</Text><Text style={styles.urgentDescription}>Urgent veterinary care</Text></View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Animal Rescue. Rescue and welfare support" onPress={() => { void mediumImpact(); openResults({ pathway: 'Rescue & Welfare', location: area }); }} style={({ pressed }) => [styles.urgentTile, styles.rescueAction, { borderColor: colors.primary, shadowColor: colors.primary }, pressed && styles.pressed]}>
              <View style={styles.urgentBadgeRow}>
                <View style={[styles.urgentBadge, { backgroundColor: scheme === 'dark' ? 'rgba(45,212,191,0.16)' : 'rgba(15,118,110,0.10)' }]}>
                  <Ionicons accessible={false} importantForAccessibility="no" name="shield-outline" size={24} color={scheme === 'dark' ? '#2DD4BF' : '#0F766E'} />
                  <Ionicons accessible={false} importantForAccessibility="no" name="heart" size={10} color={scheme === 'dark' ? '#2DD4BF' : '#0F766E'} style={styles.heartShield} />
                </View>
                <Ionicons accessible={false} importantForAccessibility="no" name="chevron-forward" size={20} color={scheme === 'dark' ? '#2DD4BF' : '#0F766E'} />
              </View>
              <View style={styles.urgentCopy}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.urgentTag, { color: scheme === 'dark' ? '#2DD4BF' : '#0F766E' }]}>Directory</Text><Text style={styles.urgentLabel}>Animal Rescue</Text><Text style={styles.urgentDescription}>Rescue &amp; welfare</Text></View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

function createStyles({ colors, shadows, overlays, scheme }: AppTheme) {
return StyleSheet.create({
  screenContent: { paddingTop: 0, paddingHorizontal: 0 },
  scrollContent: { gap: spacing.smMd },
  hero: { position: 'relative', gap: 10 },
  radarBackground: { position: 'absolute', right: 0, bottom: 0, left: 0 },
  brandHeader: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginBottom: -2, paddingHorizontal: 20 },
  radarCanvas: { height: 238 },
  radarFrame: { flex: 1, position: 'relative', overflow: 'hidden' },
  radarFallback: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl, backgroundColor: scheme === 'dark' ? colors.background : colors.lagoon950 },
  radarFallbackText: { ...typography.bodySmall, color: scheme === 'dark' ? colors.textSecondary : '#FFFFFF', textAlign: 'center' },
  radarScrim: StyleSheet.absoluteFill,
  radarControls: { alignSelf: 'flex-end', marginRight: spacing.lg },
  mapOpenHitArea: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  mapOpenGlass: { minHeight: 48, overflow: 'hidden', borderRadius: radii.pill, borderWidth: 1, borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C' },
  mapOpenButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 14, backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)' },
  mapOpenLabel: { ...typography.caption, color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', fontFamily: fonts.semibold },
  sonarCenter: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  sonarTrack: { position: 'absolute', width: 132, height: 132, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(14, 165, 233, 0.65)' },
  sonarRing: { position: 'absolute', width: 74, height: 74, borderRadius: 999, borderWidth: 2, borderColor: brandRadar.emerald, shadowColor: brandRadar.sky, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.75, shadowRadius: 10, elevation: 4 },
  sonarCore: { width: 22, height: 22, borderRadius: 999, borderWidth: 2, borderColor: brandRadar.sky, backgroundColor: 'rgba(52, 211, 153, 0.24)' },
  radarCaption: { gap: spacing.xs, marginHorizontal: 20 },
  heroStatus: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginHorizontal: spacing.lg, borderRadius: radii.lg, backgroundColor: colors.surface },
  heroStatusText: { ...typography.bodySmall, color: colors.textPrimary, textAlign: 'center' },
  title: { ...typography.display, fontSize: 36, lineHeight: 42, color: colors.textPrimary, letterSpacing: -0.9 },
  radarCaptionText: { ...typography.bodySmall, color: colors.textPrimary },
  areaPill: { minHeight: 48, maxWidth: '62%', flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: scheme === 'dark' ? 'rgba(6, 20, 18, 0.90)' : 'rgba(247, 246, 242, 0.94)', borderColor: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', borderWidth: 1, borderRadius: radii.pill, ...shadows.card },
  areaLabel: { ...typography.caption, color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C', flexShrink: 1 },
  searchSection: { paddingHorizontal: 20, backgroundColor: colors.background, borderTopWidth: 0 },
  searchGlass: { minHeight: 56, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', borderRadius: radii.pill, backgroundColor: overlays.floating.backgroundColor, ...shadows.card },
  searchInside: { flex: 1, backgroundColor: 'transparent', borderColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  quickLocate: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  categoryRail: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, paddingHorizontal: 20 },
  categoryEntry: { flex: 1, minWidth: 0 },
  categoryTile: { minHeight: 84, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: 4, borderRadius: radii.xl, ...shadows.card },
  categoryIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
  categoryLabel: { ...typography.caption, color: colors.textPrimary, fontFamily: fonts.semibold, textAlign: 'center' },
  proximityStrip: { minHeight: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginHorizontal: spacing.lg, paddingHorizontal: spacing.md, borderRadius: radii.lg, backgroundColor: colors.surface, ...shadows.card },
  proximityStatus: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minWidth: 0 },
  liveDot: { width: 9, height: 9, borderRadius: radii.pill, backgroundColor: brandRadar.emerald },
  proximityCopy: { flex: 1, gap: 2 },
  proximityTitle: { ...typography.control, color: colors.textPrimary },
  proximitySubtitle: { ...typography.caption, color: colors.textSecondary },
  proximityAction: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  proximityActionText: { ...typography.caption, color: colors.primary, fontFamily: fonts.semibold },
  featuredSection: { gap: spacing.md },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginHorizontal: spacing.lg },
  featuredRail: { paddingHorizontal: spacing.lg, gap: spacing.md },
  featuredCard: { width: 248, minHeight: 204, justifyContent: 'space-between', padding: spacing.md, ...shadows.card },
  featuredSkeleton: { width: 248, height: 204, gap: spacing.md, paddingBottom: spacing.md, overflow: 'hidden', backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.card },
  featuredSkeletonBand: { height: 48, backgroundColor: colors.primarySoft },
  featuredSkeletonLine: { height: 12, marginHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.border },
  featuredSkeletonShort: { width: '54%' },
  featuredTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featuredIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  featureInfo: { flex: 1, justifyContent: 'center', gap: spacing.xs },
  featuredFooter: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  openPill: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  openLabel: { ...typography.caption, color: colors.primary, fontFamily: fonts.semibold },
  providerName: { ...typography.h3, color: colors.textPrimary },
  providerLocation: { ...typography.bodySmall, color: colors.textSecondary },
  providerCategory: { alignSelf: 'flex-start', ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  urgentSection: { gap: spacing.md },
  urgentRow: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm, paddingHorizontal: spacing.lg },
  urgentRowStacked: { flexDirection: 'column' },
  urgentTile: { minHeight: 164, justifyContent: 'space-between', gap: spacing.sm, padding: spacing.md, borderWidth: 1.5, borderRadius: radii.lg, backgroundColor: colors.surface, shadowOffset: { width: 0, height: 4 }, shadowOpacity: scheme === 'dark' ? 0.22 : 0.12, shadowRadius: 16, elevation: 3 },
  vetAction: { flex: 3 },
  rescueAction: { flex: 2 },
  urgentBadgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  urgentBadge: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  heartShield: { position: 'absolute', top: 14 },
  urgentTag: { ...typography.caption, fontFamily: fonts.bold },
  urgentCopy: { gap: spacing.xs },
  urgentLabel: { ...typography.h3, color: colors.textPrimary },
  urgentDescription: { ...typography.caption, color: colors.textSecondary },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
}
