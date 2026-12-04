import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { router } from 'expo-router';
import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getServiceCategory, serviceCategories } from '@/constants/service-categories';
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
import { getProviderCategoryTint } from '@/shared/ui/ProviderRow';
import { ProviderArtwork } from '@/shared/ui/IllustratedPlaceholders';
import { SkeletonPulse } from '@/shared/ui/SkeletonPulse';
import { lightImpact, mediumImpact } from '@/shared/utils/haptics';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function DiscoverScreen() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [query, setQuery] = useState('');
  const [areaOpen, setAreaOpen] = useState(false);
  const [featured, setFeatured] = useState<PublishedProvider[]>([]);
  const [featuredArea, setFeaturedArea] = useState<string | null>(null);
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

  return (
    <Screen contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.headerWash}>
          <Svg accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} viewBox="0 0 420 190" preserveAspectRatio="none">
            <Defs><LinearGradient id="sunwash" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.clay100} stopOpacity="0.72" /><Stop offset="1" stopColor={colors.background} stopOpacity="0" /></LinearGradient></Defs>
            <Path d="M0 0H420V190H0Z" fill="url(#sunwash)" />
            <Path d="M-30 86C45 20 103 148 181 78S326 26 450 78M-35 111C42 48 105 170 189 105S329 54 450 103M-30 140C45 78 111 197 198 132S334 82 450 129" fill="none" stroke={colors.clay800} strokeOpacity="0.1" strokeWidth="1.4" />
          </Svg>
          <View style={styles.headerRow}>
            <View style={styles.headerCopy}>
              <Text accessibilityRole="header" style={styles.title}>Find care</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Choose area. Current area: ${area}`} accessibilityState={{ expanded: areaOpen }} onPress={() => setAreaOpen(true)} style={({ pressed }) => [styles.areaPill, pressed && styles.pressed]}>
                <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={colors.primary} />
                <Text style={styles.areaLabel}>{area}</Text>
                <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={iconSizes.sm} color={colors.textSecondary} />
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Open Live Map" onPress={() => openResults({ location: area, view: 'map' })} style={({ pressed }) => [styles.mapAction, pressed && styles.pressed]}>
              <View style={styles.mapBeacon}><Ionicons accessible={false} importantForAccessibility="no" name="map-outline" size={24} color={colors.surface} /></View>
              <Text style={styles.mapLabel}>Live Map</Text>
            </Pressable>
          </View>
        </View>
        <AreaPicker visible={areaOpen} selectedArea={area} onClose={() => setAreaOpen(false)} onSelect={(nextArea) => { void selectArea(nextArea); setAreaOpen(false); }} onNearMe={() => openResults({ location: area, view: 'map', nearMe: 'true' })} />

        <View style={styles.searchSection}>
          <SearchField accessibilityLabel="Search vets, grooming, and more" onChangeText={setQuery} onSubmitEditing={() => openResults({ query: query.trim(), location: area })} placeholder="Search vets, grooming, and more" showLeadingIcon elevated value={query} />
        </View>

        <ScrollView horizontal contentContainerStyle={styles.categoryDock} showsHorizontalScrollIndicator={false}>
          {serviceCategories.map((category) => {
            const tint = getProviderCategoryTint(category.name, colors);
            return (
              <Pressable key={category.id} accessibilityRole="button" accessibilityLabel={`${category.name}. Opens category results`} onPress={() => { void lightImpact(); openResults({ category: category.name, location: area }); }} style={({ pressed }) => [styles.categoryItem, pressed && styles.pressed]}>
                <View style={[styles.categoryCircle, { backgroundColor: tint[0] }]}>
                  <Ionicons accessible={false} importantForAccessibility="no" name={category.icon as IconName} size={25} color={tint[1]} />
                </View>
                <Text style={styles.categoryLabel}>{category.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {featured.length || featuredLoading ? (
          <View style={styles.featuredSection}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Featured nearby</Text>
            <ScrollView horizontal contentContainerStyle={styles.featuredRail} showsHorizontalScrollIndicator={false}>
              {featuredLoading ? [0, 1].map((item) => <View key={item} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SkeletonPulse style={styles.featuredSkeleton}><View style={styles.featuredSkeletonBand} /><View style={styles.featuredSkeletonLine} /><View style={[styles.featuredSkeletonLine, styles.featuredSkeletonShort]} /></SkeletonPulse></View>) : null}
              {featured.map((provider) => {
                const category = getServiceCategory(provider.category_id);
                const tint = getProviderCategoryTint(category?.name, colors);
                const location = [provider.barangay, provider.city_municipality, provider.province_or_region]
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
                        <Text style={styles.providerName}>{provider.name}</Text>
                        <Text style={styles.providerLocation}>{location}</Text>
                        {category ? <Text style={styles.providerCategory}>{category.name}</Text> : null}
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

function createStyles({ colors, shadows }: AppTheme) {
return StyleSheet.create({
  screenContent: { paddingTop: 0, paddingHorizontal: 0 },
  scrollContent: { paddingBottom: 140, gap: spacing.lg },
  headerWash: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs, overflow: 'hidden' },
  headerRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  headerCopy: { flex: 1, gap: spacing.xs },
  title: { ...typography.display, color: colors.textPrimary, letterSpacing: -0.7 },
  areaPill: { alignSelf: 'flex-start', minHeight: 48, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderRadius: radii.pill, ...shadows.card },
  areaLabel: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
  mapAction: { minWidth: 64, alignItems: 'center', gap: spacing.xs },
  mapBeacon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: radii.pill },
  mapLabel: { ...typography.caption, fontFamily: fonts.semibold, color: colors.textPrimary },
  searchSection: { paddingHorizontal: spacing.lg, gap: spacing.xs },
  categoryDock: { paddingHorizontal: spacing.lg, gap: spacing.md },
  categoryItem: { width: 96, alignItems: 'center', gap: spacing.xs },
  categoryCircle: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
  categoryLabel: { ...typography.caption, color: colors.textPrimary, textAlign: 'center' },
  featuredSection: { gap: spacing.md },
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
  providerName: { ...typography.h3, color: colors.textPrimary },
  providerLocation: { ...typography.bodySmall, color: colors.textSecondary },
  providerCategory: { ...typography.caption, color: colors.textPrimary },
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
