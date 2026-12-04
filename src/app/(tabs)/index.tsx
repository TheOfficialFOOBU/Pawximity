import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Camera, GeoJSONSource, Layer, Map, type CameraRef } from '@maplibre/maplibre-react-native';
import { LinearGradient as ExpoGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { Keyboard, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getServiceCategory, serviceCategories } from '@/constants/service-categories';
import { filterMappedProviders, getNearestMappedProviders, getProviderBounds } from '@/features/discovery/map';
import { listPublishedProviders } from '@/features/discovery/api/providers';
import type { PublishedProvider } from '@/features/discovery/api/types';
import { useSelectedArea } from '@/features/discovery/useSelectedArea';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { AreaPicker } from '@/shared/ui/AreaPicker';
import { BookmarkButton } from '@/shared/ui/BookmarkButton';
import { Screen } from '@/shared/ui/Screen';
import { SearchField } from '@/shared/ui/SearchField';
import { AnimatedEntry } from '@/shared/ui/AnimatedEntry';
import { LuminousSurface } from '@/shared/ui/LuminousSurface';
import { SpringPressable } from '@/shared/ui/SpringPressable';
import { getProviderCategoryTint } from '@/shared/ui/ProviderRow';
import { ProviderArtwork } from '@/shared/ui/IllustratedPlaceholders';
import { SkeletonPulse } from '@/shared/ui/SkeletonPulse';
import { mediumImpact } from '@/shared/utils/haptics';
import { formatDistanceKm, getDistanceKm, requestForegroundLocation, type UserCoordinates } from '@/shared/utils/user-location';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function DiscoverScreen() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [query, setQuery] = useState('');
  const [areaOpen, setAreaOpen] = useState(false);
  const [featured, setFeatured] = useState<PublishedProvider[]>([]);
  const [featuredArea, setFeaturedArea] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<UserCoordinates | null>(null);
  const [locationUnavailable, setLocationUnavailable] = useState(false);
  const [failedRadarKey, setFailedRadarKey] = useState<string | null>(null);
  const radarCamera = useRef<CameraRef>(null);
  const { area, selectArea } = useSelectedArea();
  const featuredLoading = featuredArea !== area;
  const { isSaved, toggle } = useSavedProviders();

  function openResults(params: Record<string, string>) {
    Keyboard.dismiss();
    router.push({ pathname: '/results', params });
  }

  useEffect(() => {
    let cancelled = false;
    void listPublishedProviders({ area, page: 0 }).then(({ data }) => {
      if (!cancelled) { setFeatured(data ?? []); setFeaturedArea(area); }
    }).catch(() => { if (!cancelled) { setFeatured([]); setFeaturedArea(area); } });
    return () => { cancelled = true; };
  }, [area]);

  async function findNearestCare() {
    const coordinates = await requestForegroundLocation();
    setUserLocation(coordinates);
    setLocationUnavailable(!coordinates);
  }

  const mappedFeatured = useMemo(() => filterMappedProviders(featured), [featured]);
  const nearestProviders = useMemo(() => userLocation
    ? getNearestMappedProviders(featured, userLocation).slice(0, 8)
    : [], [featured, userLocation]);
  const radarBounds = getProviderBounds(mappedFeatured);
  const radarInitialViewState = userLocation
    ? { center: [userLocation.longitude, userLocation.latitude] as [number, number], zoom: 14 }
    : radarBounds
      ? radarBounds[0] === radarBounds[2] && radarBounds[1] === radarBounds[3]
        ? { center: [radarBounds[0], radarBounds[1]] as [number, number], zoom: 12 }
        : { bounds: radarBounds, padding: { top: 56, right: 48, bottom: 64, left: 48 } }
      : null;
  const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY?.trim();
  const radarMapKey = `${area}:${userLocation ? `${userLocation.latitude},${userLocation.longitude}` : 'area'}:${theme.scheme}`;
  const radarMapFailed = failedRadarKey === radarMapKey;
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
    if (userLocation) radarCamera.current?.easeTo({ center: [userLocation.longitude, userLocation.latitude], zoom: 14, duration: 450, easing: 'ease' });
  }, [userLocation]);

  return (
    <Screen contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AnimatedEntry>
          <LuminousSurface style={styles.radarFrame}>
            {mapTilerKey && radarInitialViewState && !radarMapFailed ? (
              <Map
                key={radarMapKey}
                accessibilityLabel={`Map preview of care providers in ${area}`}
                mapStyle={`https://api.maptiler.com/maps/${theme.scheme === 'dark' ? 'streets-v4-dark' : 'streets-v4'}/style.json?key=${encodeURIComponent(mapTilerKey)}`}
                attributionPosition={{ top: 4, right: 4 }}
                logoPosition={{ top: 4, left: 4 }}
                onDidFailLoadingMap={() => setFailedRadarKey(radarMapKey)}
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
                  <Layer type="circle" id="discover-radar-glow" style={{ circleRadius: 12, circleColor: colors.primary, circleOpacity: 0.12 }} />
                  <Layer type="circle" id="discover-radar-pins" style={{ circleRadius: 6, circleColor: ['match', ['get', 'categoryId'], 'grooming', '#C27803', 'pet-pharmacy', '#2563EB', 'boarding-daycare', '#0D9488', '#0F766E'], circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
                </GeoJSONSource>
                {userLocation ? <GeoJSONSource id="discover-radar-user" data={{ type: 'Feature', geometry: { type: 'Point', coordinates: [userLocation.longitude, userLocation.latitude] }, properties: {} }}>
                  <Layer type="circle" id="discover-radar-user-dot" style={{ circleRadius: 7, circleColor: '#2563EB', circleStrokeWidth: 3, circleStrokeColor: colors.surface }} />
                </GeoJSONSource> : null}
              </Map>
            ) : (
              <View style={styles.radarFallback}>
                <Ionicons accessible={false} importantForAccessibility="no" name="map-outline" size={36} color={colors.primary} />
                <Text style={styles.radarFallbackText}>{radarMapFailed ? 'Map unavailable. You can open the full map or browse by area.' : mapTilerKey ? `No mapped providers in ${area} yet` : 'Map preview is unavailable'}</Text>
              </View>
            )}
            <ExpoGradient pointerEvents="none" colors={['rgba(11, 23, 21, 0.38)', 'rgba(11, 23, 21, 0.96)']} locations={[0, 1]} style={styles.radarScrim} />
            <View style={styles.radarControls}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Choose area. Current area: ${area}`} accessibilityState={{ expanded: areaOpen }} onPress={() => setAreaOpen(true)} style={({ pressed }) => [styles.areaPill, pressed && styles.pressed]}>
                <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={colors.primary} />
                <Text numberOfLines={1} style={styles.areaLabel}>{area}</Text>
                <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={iconSizes.sm} color={colors.textSecondary} />
              </Pressable>
              <BlurView intensity={46} tint={theme.scheme === 'dark' ? 'dark' : 'light'} style={styles.mapOpenGlass}>
                <SpringPressable accessibilityRole="button" accessibilityLabel={`Open full map for ${area}`} onPress={() => openResults({ location: area, view: 'map' })} style={styles.mapOpenButton}>
                  <Ionicons accessible={false} importantForAccessibility="no" name="map-outline" size={iconSizes.sm} color={colors.primary} />
                  <Text style={styles.mapOpenLabel}>Open Full Map</Text>
                </SpringPressable>
              </BlurView>
            </View>
            <View style={styles.radarCaption}>
              <Text accessibilityRole="header" style={styles.title}>Find care, closer.</Text>
              <Text style={styles.radarCaptionText}>{mappedFeatured.length ? `${mappedFeatured.length} mapped ${mappedFeatured.length === 1 ? 'provider' : 'providers'} in ${area}` : `Explore care in ${area}`}</Text>
            </View>
          </LuminousSurface>
        </AnimatedEntry>
        <AreaPicker visible={areaOpen} selectedArea={area} onClose={() => setAreaOpen(false)} onSelect={(nextArea) => { void selectArea(nextArea); setUserLocation(null); setLocationUnavailable(false); setAreaOpen(false); }} onNearMe={() => openResults({ location: area, view: 'map', nearMe: 'true' })} />

        <View style={styles.searchSection}>
          <BlurView intensity={42} tint={theme.scheme === 'dark' ? 'dark' : 'light'} style={styles.searchGlass}>
            <SearchField style={styles.searchInside} accessibilityLabel="Search vets, grooming, and more" onChangeText={setQuery} onSubmitEditing={() => openResults({ query: query.trim(), location: area })} placeholder="Search vets, grooming, and more" showLeadingIcon elevated value={query} />
          </BlurView>
        </View>

        <View style={styles.categoryGrid}>
          {serviceCategories.map((category, index) => {
            const tint = getProviderCategoryTint(category.name, colors);
            return (
              <AnimatedEntry key={category.id} delay={index * 55} style={styles.categoryEntry}>
                <SpringPressable accessibilityRole="button" accessibilityLabel={`${category.name}. Opens category results`} onPress={() => openResults({ category: category.name, location: area })} style={[styles.categoryTile, { backgroundColor: tint[0] }, index === 1 && styles.categoryTileTall]}>
                  <Ionicons accessible={false} importantForAccessibility="no" name={category.icon as IconName} size={28} color={tint[1]} />
                  <Text style={[styles.categoryLabel, { color: tint[1] }]}>{category.name}</Text>
                  <Ionicons accessibilityElementsHidden importantForAccessibility="no" name={category.icon as IconName} size={92} color={tint[1]} style={styles.categoryWatermark} />
                </SpringPressable>
              </AnimatedEntry>
            );
          })}
        </View>

        <View style={styles.featuredSection}>
          <BlurView intensity={42} tint={theme.scheme === 'dark' ? 'dark' : 'light'} style={styles.nearestRadar}>
            <View style={styles.nearestHeadingCopy}>
              <Ionicons accessible={false} importantForAccessibility="no" name="navigate-circle-outline" size={22} color={colors.primary} />
              <Text accessibilityRole="header" style={styles.nearestTitle}>Nearest Care</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Use my location to find nearby clinics" onPress={() => { void findNearestCare(); }} style={({ pressed }) => [styles.locateButton, pressed && styles.pressed]}>
              <Ionicons accessible={false} importantForAccessibility="no" name="navigate-outline" size={18} color={colors.onPrimary} />
              <Text style={styles.locateLabel}>Near me</Text>
            </Pressable>
          </BlurView>
          {locationUnavailable ? <Text accessibilityLiveRegion="polite" numberOfLines={1} style={styles.nearestHint}>Location unavailable.</Text> : null}
          {nearestProviders.length ? <ScrollView horizontal snapToInterval={284} decelerationRate="fast" contentContainerStyle={styles.featuredRail} showsHorizontalScrollIndicator={false}>
            {nearestProviders.map((provider, index) => {
              const distance = formatDistanceKm(getDistanceKm(userLocation!, provider));
              const address = [provider.address_line, provider.barangay, provider.city_municipality].filter(Boolean).join(', ');
              return <AnimatedEntry key={provider.id} delay={index * 50} style={styles.nearestCard}>
                <LuminousSurface style={styles.nearestSurface}>
                <Text accessibilityLabel={`${distance} to ${provider.name}`} style={styles.distanceCallout}>{distance}</Text>
                <Text numberOfLines={2} style={styles.providerName}>{provider.name}</Text>
                <Text numberOfLines={1} style={styles.providerLocation}>{[provider.barangay, provider.city_municipality].filter(Boolean).join(', ') || 'Location details available'}</Text>
                <View style={styles.nearestActions}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`View ${provider.name}`} onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: provider.slug } })} style={({ pressed }) => [styles.nearestAction, styles.nearestProfile, pressed && styles.pressed]}><Text style={styles.nearestProfileText}>View clinic</Text></Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Directions to ${provider.name}`} onPress={() => { const destination = address || `${provider.latitude},${provider.longitude}`; void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`).catch(() => undefined); }} style={({ pressed }) => [styles.nearestAction, styles.nearestDirections, pressed && styles.pressed]}><Ionicons accessible={false} importantForAccessibility="no" name="navigate-outline" size={18} color={colors.primary} /><Text style={styles.nearestDirectionsText}>Directions</Text></Pressable>
                </View>
                </LuminousSurface>
              </AnimatedEntry>;
            })}
          </ScrollView> : userLocation && !locationUnavailable ? <Text numberOfLines={1} style={[styles.nearestHint, styles.nearestEmpty]}>No mapped providers in {area}.</Text> : null}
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
                  <View key={provider.id} style={styles.featuredCard}>
                    <View style={[styles.featuredBand, { backgroundColor: tint[0] }]}>
                      <ProviderArtwork color={tint[1]} />
                      <View style={styles.featuredIcon}><Ionicons accessible={false} importantForAccessibility="no" name={(category?.icon ?? 'paw-outline') as IconName} size={22} color={tint[1]} /></View>
                      <BookmarkButton providerName={provider.name} saved={isSaved(provider.id)} onPress={() => toggle(provider)} />
                    </View>
                    <View style={styles.featuredBody}>
                      <Pressable accessibilityRole="button" accessibilityLabel={`View ${provider.name}, ${category?.name ?? 'Pet care'}, ${location}`} onPress={() => router.push({ pathname: '/provider/[slug]', params: { slug: provider.slug } })} style={({ pressed }) => [styles.featureInfo, pressed && styles.pressed]}>
                        <View style={styles.featureInfoRow}>
                          <View style={styles.featureInfoCopy}>
                            <Text numberOfLines={1} style={styles.providerName}>{provider.name}</Text>
                            <Text numberOfLines={2} style={styles.providerLocation}>{location}</Text>
                            {category ? <Text style={styles.providerCategory}>{category.name}</Text> : null}
                          </View>
                          <Ionicons accessible={false} importantForAccessibility="no" name="arrow-forward-circle" size={24} color={colors.primary} />
                        </View>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.urgentSection}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Urgent care</Text>
          <View style={styles.urgentRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Veterinary Emergency. Find urgent veterinary care" onPress={() => { void mediumImpact(); openResults({ pathway: 'Veterinary Emergency', location: area }); }} style={({ pressed }) => [styles.urgentTile, styles.vetAction, styles.vetTile, pressed && styles.pressed]}>
              <Ionicons accessible={false} importantForAccessibility="no" name="medkit-outline" size={iconSizes.md} color={colors.surface} />
              <Text style={styles.urgentLabel}>Veterinary Emergency</Text>
              <Text style={styles.urgentDescription}>Urgent veterinary care</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Animal Rescue. Rescue and welfare support" onPress={() => { void mediumImpact(); openResults({ pathway: 'Rescue & Welfare', location: area }); }} style={({ pressed }) => [styles.urgentTile, styles.rescueAction, styles.rescueTile, pressed && styles.pressed]}>
              <Ionicons accessible={false} importantForAccessibility="no" name="heart-outline" size={iconSizes.md} color={colors.surface} />
              <Text style={styles.urgentLabel}>Animal Rescue</Text>
              <Text style={styles.urgentDescription}>Rescue &amp; welfare</Text>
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
  scrollContent: { paddingBottom: 140, gap: spacing.lg },
  radarFrame: { minHeight: 280, marginHorizontal: spacing.lg, position: 'relative' },
  radarFallback: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl, backgroundColor: colors.primarySoft },
  radarFallbackText: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center' },
  radarScrim: { position: 'absolute', right: 0, bottom: 0, left: 0, height: '64%' },
  radarControls: { position: 'absolute', top: spacing.xxl, left: spacing.md, right: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  mapOpenGlass: { overflow: 'hidden', borderRadius: radii.pill, borderWidth: 1, borderColor: overlays.floating.borderColor },
  mapOpenButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: scheme === 'dark' ? 'rgba(19,36,33,0.94)' : 'rgba(255,255,255,0.94)' },
  mapOpenLabel: { ...typography.caption, color: colors.primary, fontFamily: fonts.semibold },
  radarCaption: { position: 'absolute', right: spacing.md, bottom: spacing.md, left: spacing.md, gap: spacing.xs },
  title: { ...typography.display, fontSize: 36, lineHeight: 42, color: '#FFFFFF', letterSpacing: -0.9 },
  radarCaptionText: { ...typography.bodySmall, color: '#FFFFFF' },
  areaPill: { alignSelf: 'flex-start', minHeight: 48, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderRadius: radii.pill, ...shadows.card },
  areaLabel: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
  searchSection: { paddingHorizontal: spacing.lg, gap: spacing.xs },
  searchGlass: { minHeight: 64, overflow: 'hidden', justifyContent: 'center', borderRadius: radii.pill, borderCurve: 'continuous', borderColor: overlays.floating.borderColor, borderWidth: overlays.floating.borderWidth, backgroundColor: overlays.floating.backgroundColor, ...shadows.card },
  searchInside: { backgroundColor: 'transparent', borderColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  categoryGrid: { paddingHorizontal: spacing.lg, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryEntry: { width: '48%' },
  categoryTile: { width: '100%', minHeight: 128, justifyContent: 'space-between', overflow: 'hidden', padding: spacing.md, borderRadius: radii.spatial, borderCurve: 'continuous' },
  categoryTileTall: { minHeight: 144 },
  categoryLabel: { ...typography.h3, textAlign: 'left', maxWidth: '80%' },
  categoryWatermark: { position: 'absolute', right: -16, bottom: -18, opacity: 0.12 },
  featuredSection: { gap: spacing.md },
  nearestRadar: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginHorizontal: spacing.lg, paddingHorizontal: spacing.md, overflow: 'hidden', borderRadius: radii.lg, borderWidth: overlays.floating.borderWidth, borderColor: overlays.floating.borderColor, backgroundColor: overlays.floating.backgroundColor, ...shadows.card },
  nearestHeadingCopy: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  nearestTitle: { ...typography.h3, color: colors.textPrimary },
  nearestHint: { ...typography.bodySmall, color: colors.textSecondary, marginHorizontal: spacing.lg },
  locateButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: colors.primary, borderRadius: radii.pill },
  locateLabel: { ...typography.caption, color: colors.onPrimary, fontFamily: fonts.semibold },
  nearestCard: { width: 268 },
  nearestSurface: { minHeight: 190, justifyContent: 'space-between', padding: spacing.md },
  distanceCallout: { ...typography.h2, color: colors.primary },
  nearestActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  nearestAction: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.md },
  nearestProfile: { flex: 1, backgroundColor: colors.primary },
  nearestProfileText: { ...typography.caption, color: colors.onPrimary, fontFamily: fonts.semibold },
  nearestDirections: { backgroundColor: colors.primarySoft },
  nearestDirectionsText: { ...typography.caption, color: colors.primary, fontFamily: fonts.semibold },
  nearestEmpty: { paddingHorizontal: spacing.lg },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginHorizontal: spacing.lg },
  featuredRail: { paddingHorizontal: spacing.lg, gap: spacing.md },
  featuredCard: { width: 248, minHeight: 204, overflow: 'hidden', backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.card },
  featuredSkeleton: { width: 248, height: 204, gap: spacing.md, paddingBottom: spacing.md, overflow: 'hidden', backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.card },
  featuredSkeletonBand: { height: 72, backgroundColor: colors.primarySoft },
  featuredSkeletonLine: { height: 12, marginHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.border },
  featuredSkeletonShort: { width: '54%' },
  featuredBand: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm },
  featuredBody: { flex: 1, padding: spacing.md, gap: spacing.xs },
  featuredIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
  featureInfo: { flex: 1, minHeight: 48, justifyContent: 'center' },
  featureInfoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  featureInfoCopy: { flex: 1, gap: spacing.xs },
  providerName: { ...typography.h3, color: colors.textPrimary },
  providerLocation: { ...typography.bodySmall, color: colors.textSecondary },
  providerCategory: { alignSelf: 'flex-start', ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, overflow: 'hidden', borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  urgentSection: { gap: spacing.md },
  urgentRow: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm, paddingHorizontal: spacing.lg },
  urgentTile: { minHeight: 160, justifyContent: 'space-between', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: 14, borderRadius: radii.lg },
  vetAction: { flex: 3 },
  rescueAction: { flex: 2 },
  vetTile: { backgroundColor: colors.emergency },
  rescueTile: { backgroundColor: colors.primary },
  urgentLabel: { ...typography.h3, color: colors.surface },
  urgentDescription: { ...typography.caption, color: colors.surface },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
}
