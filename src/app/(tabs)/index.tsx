import Ionicons from '@expo/vector-icons/Ionicons';
import { Camera, GeoJSONSource, Layer, Map, type CameraRef } from '@maplibre/maplibre-react-native';
import { LinearGradient as ExpoGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { FlatList, Keyboard, Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { getServiceCategory, serviceCategories } from '@/constants/service-categories';
import { filterMappedProviders, getNearestMappedProviders, getProviderBounds } from '@/features/discovery/map';
import { listNearbyProviders, listPublishedProviders } from '@/features/discovery/api/providers';
import type { PublishedProvider } from '@/features/discovery/api/types';
import { useSelectedArea } from '@/features/discovery/useSelectedArea';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { borders, brandRadar, fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { BookmarkButton } from '@/shared/ui/BookmarkButton';
import { Screen } from '@/shared/ui/Screen';
import { AnimatedEntry } from '@/shared/ui/AnimatedEntry';
import { SpringPressable } from '@/shared/ui/SpringPressable';
import { getProviderCategoryTint } from '@/shared/ui/ProviderRow';
import { SkeletonPulse } from '@/shared/ui/SkeletonPulse';
import { Button } from '@/shared/ui/Button';
import { PawximityBrand } from '@/shared/ui/PawximityBrand';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { mediumImpact, selectionHaptic } from '@/shared/utils/haptics';
import { formatDistanceKm, getDistanceKm, requestForegroundLocation, type UserCoordinates } from '@/shared/utils/user-location';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function DiscoverScreen() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const scheme = theme.scheme;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isCompact, isTablet, horizontalPadding } = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const sonarProgress = useSharedValue(0);
  const [areaOpen, setAreaOpen] = useState(false);
  const [featured, setFeatured] = useState<PublishedProvider[]>([]);
  const [nearbyClinics, setNearbyClinics] = useState<PublishedProvider[]>([]);
  const [featuredArea, setFeaturedArea] = useState<string | null>(null);
  const [featuredError, setFeaturedError] = useState(false);
  const [featuredRefreshKey, setFeaturedRefreshKey] = useState(0);
  const [userLocation, setUserLocation] = useState<UserCoordinates | null>(null);
  const [locationUnavailable, setLocationUnavailable] = useState(false);
  const [selectedClinicId, setSelectedClinicId] = useState<string | null>(null);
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
      if (!cancelled) { setFeatured(featuredResult.data ?? []); setNearbyClinics(clinicResult.data ?? []); setSelectedClinicId(userLocation ? getNearestMappedProviders(clinicResult.data ?? [], userLocation)[0]?.id ?? null : null); setFeaturedArea(featuredKey); setFeaturedError(false); }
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
  const deckProviders = userLocation ? nearestProviders : featured;
  const radarProviders = useMemo(() => [...mappedFeatured, ...nearestProviders.filter((clinic) => !mappedFeatured.some(({ id }) => id === clinic.id))], [mappedFeatured, nearestProviders]);
  const radarBounds = useMemo(() => getProviderBounds(radarProviders), [radarProviders]);
  const radarCenter = useMemo<[number, number] | null>(() => userLocation
    ? [userLocation.longitude, userLocation.latitude]
    : radarBounds
      ? [(radarBounds[0] + radarBounds[2]) / 2, (radarBounds[1] + radarBounds[3]) / 2]
      : null, [radarBounds, userLocation]);
  const selectedClinic = useMemo(() => radarProviders.find(({ id }) => id === selectedClinicId), [radarProviders, selectedClinicId]);
  const activeRadarCenter = useMemo<[number, number] | null>(() => selectedClinic ? [selectedClinic.longitude, selectedClinic.latitude] : radarCenter, [radarCenter, selectedClinic]);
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
    features: radarProviders.map((provider) => ({
      type: 'Feature',
      id: provider.id,
      geometry: { type: 'Point', coordinates: [provider.longitude, provider.latitude] },
      properties: { categoryId: getServiceCategory(provider.category_id)?.id ?? 'veterinary', selected: provider.id === selectedClinicId },
    })),
  }), [radarProviders, selectedClinicId]);

  useEffect(() => {
    if (activeRadarCenter && (userLocation || !featuredLoading)) radarCamera.current?.flyTo({ center: activeRadarCenter, zoom: 13.5, duration: 500, easing: 'ease' });
  }, [activeRadarCenter, featuredLoading, userLocation]);

  return (
    <Screen edges={['left', 'right']} contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.xs, paddingBottom: insets.bottom + 110 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.brandHeader}>
            <PawximityBrand />
            <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Choose area. Current area: ${userLocation ? `Near me${userLocation.placeLabel ? ` · ${userLocation.placeLabel}` : ''}` : area}`} accessibilityState={{ expanded: areaOpen }} onPress={() => setAreaOpen(true)} style={({ pressed }) => [styles.areaPill, pressed && styles.pressed]}>
              <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={colors.textPrimary} />
              <Text numberOfLines={1} maxFontSizeMultiplier={1.35} style={styles.areaLabel}>{userLocation ? `Near me${userLocation.placeLabel ? ` · ${userLocation.placeLabel}` : ''}` : area}</Text>
              <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={iconSizes.sm} color={colors.textPrimary} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Search pet care providers" onPress={() => openResults({ location: area })} style={({ pressed }) => [styles.searchTrigger, pressed && styles.pressed]}>
              <Ionicons accessible={false} importantForAccessibility="no" name="search" size={iconSizes.md} color={colors.textPrimary} />
            </Pressable>
            </View>
          </View>
        {featuredError || radarMapFailed ? <View style={styles.heroStatus}><Text style={styles.heroStatusText}>Unable to connect. Check your internet connection and try again.</Text><Button label="Try again" onPress={() => { setFeaturedRefreshKey((key) => key + 1); setFailedRadarKey(null); setLoadedRadarKey(null); }} /></View> : null}
        <View style={styles.radarCaption}>
          <Text accessibilityRole="header" style={styles.title}>Find care, closer.</Text>
          <Text style={styles.radarCaptionText}>{mappedFeatured.length ? `${mappedFeatured.length} mapped ${mappedFeatured.length === 1 ? 'provider' : 'providers'} in ${area}` : `Explore care in ${area}`}</Text>
        </View>
        <AnimatedEntry style={{ height: 200, marginHorizontal: spacing.md }}>
          <View style={styles.radarFrame}>
            {mapTilerKey && radarInitialViewState && !radarMapFailed ? (
              <Map
                accessibilityLabel={`Map preview of care providers in ${area}`}
                mapStyle={`https://api.maptiler.com/maps/${theme.scheme === 'dark' ? 'streets-v4-dark' : 'streets-v4'}/style.json?key=${encodeURIComponent(mapTilerKey)}`}
                attributionPosition={{ bottom: 32, right: 10 }}
                logoPosition={{ bottom: 32, left: 10 }}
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
                <Camera ref={radarCamera} center={activeRadarCenter ?? undefined} initialViewState={radarInitialViewState} />
                <GeoJSONSource id="discover-radar-providers" data={radarFeatures}>
                  <Layer type="circle" id="discover-radar-glow" style={{ circleRadius: ['case', ['get', 'selected'], 21, 15], circleColor: ['match', ['get', 'categoryId'], 'grooming', brandRadar.sky, 'boarding-daycare', brandRadar.sky, brandRadar.emerald], circleOpacity: 0.32 }} />
                  <Layer type="circle" id="discover-radar-pins" style={{ circleRadius: ['case', ['get', 'selected'], 10, 7], circleColor: ['match', ['get', 'categoryId'], 'grooming', brandRadar.sky, 'boarding-daycare', brandRadar.sky, brandRadar.emerald], circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
                </GeoJSONSource>
                {userLocation ? <GeoJSONSource id="discover-radar-user" data={{ type: 'Feature', geometry: { type: 'Point', coordinates: [userLocation.longitude, userLocation.latitude] }, properties: {} }}>
                  <Layer type="circle" id="discover-radar-user-halo" style={{ circleRadius: 22, circleColor: '#38BDF8', circleOpacity: 0.24 }} />
                  <Layer type="circle" id="discover-radar-user-dot" style={{ circleRadius: 8, circleColor: '#38BDF8', circleStrokeWidth: 2.5, circleStrokeColor: '#FFFFFF' }} />
                </GeoJSONSource> : null}
              </Map>
            ) : null}
            {!mapTilerKey || !radarInitialViewState || radarMapFailed ? <View style={styles.radarFallback}>
              <Ionicons accessible={false} importantForAccessibility="no" name="map-outline" size={36} color={colors.primary} />
              <Text style={styles.radarFallbackText}>{mapTilerKey ? `No mapped providers in ${area} yet` : 'Map preview is unavailable'}</Text>
            </View> : null}
            {mapTilerKey && radarInitialViewState && !radarMapFailed ? <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.sonarCenter}>
              <View style={styles.sonarTrack} />
              <Animated.View style={[styles.sonarRing, sonarStyle]} />
              <View style={styles.sonarCore} />
            </View> : null}
            <View style={styles.radarControls}>
              <SpringPressable accessibilityRole="button" accessibilityLabel={`Open full map for ${area}`} onPress={() => openResults(userLocation ? { location: area, view: 'map', nearMe: 'true' } : { location: area, view: 'map' })} style={styles.mapOpenHitArea}>
                <View style={styles.mapOpenGlass}><View style={styles.mapOpenButton}><Ionicons accessible={false} importantForAccessibility="no" name="expand-outline" size={iconSizes.sm} color={colors.textPrimary} /><Text numberOfLines={1} maxFontSizeMultiplier={1.35} style={styles.mapOpenLabel}>Open Full Map</Text></View></View>
              </SpringPressable>
            </View>
          </View>
        </AnimatedEntry>
        </View>
        <AreaPicker visible={areaOpen} selectedArea={area} onClose={() => setAreaOpen(false)} onSelect={(nextArea) => { void selectArea(nextArea); setUserLocation(null); setLocationUnavailable(false); setAreaOpen(false); }} onNearMe={() => { void findNearestCare(); }} />

        <View style={styles.featuredSection}>
            {featuredLoading ? <SkeletonPulse style={[styles.nearestSkeleton, { width: width - horizontalPadding * 2 }]}><View style={styles.nearestSkeletonBand} /><View style={styles.nearestSkeletonLine} /><View style={[styles.nearestSkeletonLine, styles.nearestSkeletonShort]} /></SkeletonPulse> : deckProviders.length ? (
              <FlatList
                horizontal
                data={deckProviders}
                keyExtractor={(provider) => provider.id}
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={width}
                snapToAlignment="start"
                contentContainerStyle={{ paddingHorizontal: horizontalPadding }}
                getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
                onMomentumScrollEnd={(event) => {
                  const index = Math.max(0, Math.min(deckProviders.length - 1, Math.round(event.nativeEvent.contentOffset.x / width)));
                  const next = deckProviders[index];
                  if (next && next.id !== selectedClinicId) { setSelectedClinicId(next.id); void selectionHaptic(); }
                }}
                renderItem={({ item: provider, index }) => {
                  const city = provider.city_municipality || provider.metro_manila_area || provider.province_or_region || 'Philippines';
                  const distance = userLocation && provider.latitude !== null && provider.longitude !== null ? formatDistanceKm(getDistanceKm(userLocation, { latitude: provider.latitude, longitude: provider.longitude })) : null;
                  const cardWidth = width - horizontalPadding * 2;
                  const address = [provider.address_line, provider.barangay, provider.city_municipality, provider.province_or_region].filter(Boolean).join(', ');
                  return (
                    <View style={{ width, paddingRight: horizontalPadding }}>
                      <View pointerEvents="none" style={[styles.depthCardBack, { width: cardWidth }]} />
                      <View style={[styles.depthCardMiddle, { width: cardWidth }]} />
                      <View style={[styles.nearestCard, { width: cardWidth }]}>
                        <View style={styles.nearestTop}>
                          {index === 0 ? <View style={styles.closestBadge}><Text style={styles.closestBadgeText}>{userLocation ? 'CLOSEST TO YOU' : `NEARBY IN ${area.toUpperCase()}`}</Text></View> : <View />}
                          <BookmarkButton providerName={provider.name} saved={isSaved(provider.id)} onPress={() => toggle(provider)} />
                        </View>
                        <Pressable accessibilityRole="button" accessibilityLabel={`Center map on ${provider.name}`} onPress={() => { setSelectedClinicId(provider.id); void selectionHaptic(); }} style={styles.nearestInfo}>
                          <Text numberOfLines={2} style={styles.providerName}>{provider.name}</Text>
                          <Text numberOfLines={1} style={styles.providerLocation}>{distance ? `${distance} · ` : ''}{city}</Text>
                        </Pressable>
                        <View style={styles.nearestActions}>
                          <Pressable accessibilityRole="button" accessibilityLabel={`Directions to ${provider.name}`} onPress={() => { void selectionHaptic(); void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || (provider.latitude !== null && provider.longitude !== null ? `${provider.latitude},${provider.longitude}` : city))}`).catch(() => undefined); }} style={({ pressed }) => [styles.goButton, pressed && styles.pressed]}>
                            <ExpoGradient colors={scheme === 'dark' ? brandRadar.darkGradient : brandRadar.gradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.goGradient}>
                              <Text style={styles.goLabel}>Go</Text><Ionicons accessible={false} importantForAccessibility="no" name="arrow-forward" size={16} color={brandRadar.ink} />
                            </ExpoGradient>
                          </Pressable>
                          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${provider.name}`} onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: provider.slug } })} style={({ pressed }) => [styles.openButton, pressed && styles.pressed]}>
                            <Text style={styles.openLabel}>Open</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                }}
              />
            ) : <View style={[styles.nearestCard, { marginHorizontal: horizontalPadding }]}><Text style={styles.providerLocation}>No providers listed in {userLocation ? 'your area' : area} yet.</Text></View>}
        </View>

        <View style={[styles.categoryRail, { gap: isCompact ? spacing.xs : spacing.sm, paddingHorizontal: isCompact ? 14 : isTablet ? 32 : 20 }]}>
          {serviceCategories.map((category) => {
            const tint = getProviderCategoryTint(category.name, colors);
            const iconColor = category.id === 'veterinary' ? colors.brandAccent : tint[1];
            const label = ({ veterinary: 'Vet', grooming: 'Grooming', 'pet-pharmacy': 'Pharmacy', 'boarding-daycare': 'Boarding' } as const)[category.id];
            return (
              <AnimatedEntry key={category.id} style={styles.categoryEntry}>
                <SpringPressable accessibilityRole="button" accessibilityLabel={`${category.name}. Opens category results`} onPress={() => openResults({ category: category.name, location: area })} style={[styles.categoryTile, { backgroundColor: colors.surface }]}>
                  <View style={[styles.categoryIcon, { backgroundColor: tint[0] }]}><Ionicons accessible={false} importantForAccessibility="no" name={category.icon as IconName} size={20} color={iconColor} /></View>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.categoryLabel}>{label}</Text>
                </SpringPressable>
              </AnimatedEntry>
            );
          })}
        </View>

        <View style={styles.actionSplit}>
          <Pressable accessibilityRole="button" accessibilityLabel="Find care near my current location" onPress={() => { void selectionHaptic(); void findNearestCare(); }} style={({ pressed }) => [styles.nearMeButton, pressed && styles.pressed]}>
            <ExpoGradient colors={scheme === 'dark' ? brandRadar.darkGradient : brandRadar.gradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.actionGradient}>
              <Ionicons accessible={false} importantForAccessibility="no" name="navigate" size={18} color={brandRadar.ink} />
              <Text style={styles.nearMeLabel}>Near me</Text>
            </ExpoGradient>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Emergency help. Find urgent veterinary care" onPress={() => { void mediumImpact(); openResults({ pathway: 'Veterinary Emergency', location: area }); }} style={({ pressed }) => [styles.sosButton, pressed && styles.pressed]}>
            <Ionicons accessible={false} importantForAccessibility="no" name="medkit-outline" size={18} color={colors.emergency} />
            <Text style={styles.sosLabel}>Urgent care</Text>
          </Pressable>
        </View>
        {!userLocation && featuredArea === featuredKey && !featuredLoading && !featuredError ? <Text style={styles.locationNotice}>Turn on Near me to see clinics sorted by distance.</Text> : null}
        {locationUnavailable ? <Text style={styles.locationNotice}>Location is unavailable. Choose an area or try again.</Text> : null}

        <View style={styles.rescueSection}>
            <Pressable accessibilityRole="button" accessibilityLabel="Animal Rescue. Rescue and welfare support" onPress={() => { void mediumImpact(); openResults({ pathway: 'Rescue & Welfare', location: area }); }} style={({ pressed }) => [styles.urgentTile, pressed && styles.pressed]}>
              <View style={[styles.urgentBadge, { backgroundColor: colors.primarySoft }]}>
                <Ionicons accessible={false} importantForAccessibility="no" name="shield-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.urgentCopy}><Text style={styles.urgentLabel}>Animal Rescue</Text><Text style={styles.urgentDescription}>Rescue &amp; welfare</Text></View>
              <Ionicons accessible={false} importantForAccessibility="no" name="chevron-forward" size={20} color={colors.primary} />
            </Pressable>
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
  brandHeader: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginHorizontal: spacing.md, marginBottom: -2, paddingHorizontal: spacing.sm, backgroundColor: overlays.floating.backgroundColor, borderColor: overlays.floating.borderColor, borderWidth: 1, borderRadius: radii.pill, ...shadows.card },
  headerActions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.xs, minWidth: 0 },
  radarFrame: { flex: 1, position: 'relative', overflow: 'hidden', borderRadius: radii.xl, borderWidth: borders.width, borderColor: colors.border, backgroundColor: colors.primarySoft },
  radarFallback: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl, backgroundColor: scheme === 'dark' ? colors.background : colors.lagoon950 },
  radarFallbackText: { ...typography.bodySmall, color: scheme === 'dark' ? colors.textSecondary : '#FFFFFF', textAlign: 'center' },
  radarControls: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  mapOpenHitArea: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  mapOpenGlass: { minHeight: 48, overflow: 'hidden', borderRadius: radii.pill, borderWidth: 1, borderColor: colors.textPrimary },
  mapOpenButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 14, backgroundColor: scheme === 'dark' ? 'rgba(19, 26, 25, 0.96)' : 'rgba(255, 255, 255, 0.96)' },
  mapOpenLabel: { ...typography.caption, color: colors.textPrimary, fontFamily: fonts.semibold },
  sonarCenter: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  sonarTrack: { position: 'absolute', width: 132, height: 132, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(14, 165, 233, 0.65)' },
  sonarRing: { position: 'absolute', width: 74, height: 74, borderRadius: 999, borderWidth: 2, borderColor: brandRadar.emerald, shadowColor: brandRadar.sky, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.75, shadowRadius: 10, elevation: 4 },
  sonarCore: { width: 22, height: 22, borderRadius: 999, borderWidth: 2, borderColor: brandRadar.sky, backgroundColor: 'rgba(52, 211, 153, 0.24)' },
  radarCaption: { gap: spacing.xs, marginHorizontal: spacing.md },
  heroStatus: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginHorizontal: spacing.md, borderRadius: radii.card, backgroundColor: colors.surface },
  heroStatusText: { ...typography.bodySmall, color: colors.textPrimary, textAlign: 'center' },
  title: { ...typography.screenTitle, color: colors.textPrimary },
  radarCaptionText: { ...typography.bodySmall, color: colors.textPrimary },
  areaPill: { minHeight: 48, maxWidth: '100%', flex: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill },
  areaLabel: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
  searchTrigger: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  categoryRail: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, paddingHorizontal: spacing.md },
  categoryEntry: { flex: 1, minWidth: 0 },
  categoryTile: { minHeight: 80, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: 2, borderRadius: radii.card },
  categoryIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.lg },
  categoryLabel: { ...typography.caption, color: colors.textPrimary, fontFamily: fonts.semibold, textAlign: 'center' },
  featuredSection: { gap: spacing.sm, marginTop: -24 },
  nearestSkeleton: { height: 168, gap: spacing.md, paddingVertical: spacing.md, borderRadius: radii.card, backgroundColor: colors.surface, ...shadows.card },
  nearestSkeletonBand: { height: 12, marginHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  nearestSkeletonLine: { height: 12, marginHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.border },
  nearestSkeletonShort: { width: '54%' },
  depthCardBack: { position: 'absolute', top: 9, left: 6, height: 168, borderRadius: radii.card, backgroundColor: colors.primarySoft, opacity: 0.48 },
  depthCardMiddle: { position: 'absolute', top: 5, left: 3, height: 168, borderRadius: radii.card, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
  nearestCard: { minHeight: 168, justifyContent: 'space-between', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radii.card, ...shadows.card },
  nearestTop: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  closestBadge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  closestBadgeText: { ...typography.caption, color: colors.primary, fontFamily: fonts.bold },
  nearestInfo: { flex: 1, justifyContent: 'center', gap: spacing.xs },
  nearestActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  goButton: { flex: 1, minHeight: 44, overflow: 'hidden', borderRadius: radii.pill },
  goGradient: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.md },
  goLabel: { ...typography.control, color: brandRadar.ink },
  openButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill },
  openLabel: { ...typography.control, color: colors.textPrimary },
  providerName: { ...typography.cardTitle, color: colors.textPrimary },
  providerLocation: { ...typography.metadata, color: colors.textSecondary },
  providerCategory: { alignSelf: 'flex-start', ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  rescueSection: { marginHorizontal: spacing.md },
  urgentTile: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm, borderRadius: radii.card, backgroundColor: colors.surface, borderWidth: borders.width, borderColor: colors.border },
  urgentBadge: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  urgentCopy: { gap: spacing.xs },
  urgentLabel: { ...typography.h3, color: colors.textPrimary },
  urgentDescription: { ...typography.caption, color: colors.textSecondary },
  actionSplit: { flexDirection: 'row', gap: spacing.sm, marginHorizontal: spacing.md },
  nearMeButton: { flex: 1, minHeight: 48, overflow: 'hidden', borderRadius: radii.pill },
  actionGradient: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  nearMeLabel: { ...typography.control, color: brandRadar.ink },
  sosButton: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.emergency, borderRadius: radii.pill },
  sosLabel: { ...typography.control, color: colors.emergency },
  locationNotice: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginHorizontal: spacing.lg },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
}
