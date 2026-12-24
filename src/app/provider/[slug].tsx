import Ionicons from '@expo/vector-icons/Ionicons';
import { Camera, GeoJSONSource, Images, Layer, Map } from '@maplibre/maplibre-react-native';
import { Alert, Image, Linking, Modal, PixelRatio, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { getServiceCategory } from '@/constants/service-categories';
import {
  borders,
  fonts,
  iconSizes,
  radii,
  spacing,
  typography,
} from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { IconButton } from '@/shared/ui/IconButton';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { BookmarkButton } from '@/shared/ui/BookmarkButton';
import { getProviderCategoryTint } from '@/shared/ui/ProviderRow';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { useSavedProviders } from '@/features/saved/SavedProvidersContext';
import { getProviderLocationLabel } from '@/features/discovery/presentation';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { getSafeHttpsUrl, getSafePhoneUrl } from '@/shared/utils/external-links';
import { ProviderArtwork } from '@/shared/ui/IllustratedPlaceholders';
import { supabase } from '@/lib/supabase';
import {
  getPublishedProviderBySlug,
  getProviderServices,
  getProviderPhotos,
  getProviderReviews,
} from '@/features/discovery/api/providers';
import type {
  Json,
  PublishedProvider,
  ProviderPhoto,
  ProviderReview,
  ProviderService,
} from '@/features/discovery/api/types';
import { getUserFacingErrorMessage } from '@/shared/utils/user-facing-error';

type ProviderRouteParams = { slug?: string };
const listingReportIssues = [
  ['permanently_closed', 'Permanently closed'],
  ['wrong_address_or_pin', 'Wrong address or pin'],
  ['wrong_phone_number', 'Wrong phone number'],
  ['inappropriate_listing', 'Inappropriate listing'],
] as const;
type ListingReportIssue = typeof listingReportIssues[number][0];

function hasValidOpeningHours(hours: Json | null): boolean {
  if (hours === null || hours === undefined) return false;
  if (typeof hours !== 'object' || Array.isArray(hours)) return false;
  return Object.keys(hours as Record<string, unknown>).length > 0;
}

function buildAddress(provider: PublishedProvider): string {
  const parts = [
    provider.address_line,
    provider.barangay,
    provider.city_municipality,
    provider.postal_code,
  ].filter(Boolean);
  return parts.join(', ');
}

function formatPriceRange(service: ProviderService): string {
  const min = service.price_min ?? null;
  const max = service.price_max ?? null;

  if (min == null && max == null) return 'Price on request';
  if (min != null && max != null && min === max) {
    return `₱${min.toFixed(2)}`;
  }
  if (min != null && max != null) {
    return `₱${min.toFixed(2)} – ₱${max.toFixed(2)}`;
  }
  if (min != null) {
    return `From ₱${min.toFixed(2)}`;
  }
  return `Up to ₱${max!.toFixed(2)}`;
}

export default function ProviderProfileRoute() {
  const theme = useAppTheme();
  const colors = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const { horizontalPadding, bottomNavClearance, isCompact } = useResponsiveLayout();
  const largeText = PixelRatio.getFontScale() > 1.2;
  const scrollY = useSharedValue(0);
  const reduceMotion = useReducedMotion();
  const scrollHandler = useAnimatedScrollHandler((event) => { scrollY.value = event.contentOffset.y; });
  const coverParallaxStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: reduceMotion ? 0 : scrollY.value * 0.18 }],
  }));
  const { isSaved, toggle } = useSavedProviders();
  const { slug } = useLocalSearchParams<ProviderRouteParams>();
  const mapTilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY?.trim();

  // Provider state
  const [provider, setProvider] = useState<PublishedProvider | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [profileMapFailed, setProfileMapFailed] = useState(false);
  const [profileMapLoaded, setProfileMapLoaded] = useState(false);
  const [profileMapRetryKey, setProfileMapRetryKey] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportIssue, setReportIssue] = useState<ListingReportIssue>('permanently_closed');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportMessage, setReportMessage] = useState('');

  // Services state
  const [services, setServices] = useState<ProviderService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [servicesError, setServicesError] = useState<string | null>(null);

  // Photos state
  const [photos, setPhotos] = useState<ProviderPhoto[]>([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [photosError, setPhotosError] = useState<string | null>(null);

  // Reviews state
  const [reviews, setReviews] = useState<ProviderReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !provider || photosLoading || photosError || !mapTilerKey || typeof provider.latitude !== 'number' || typeof provider.longitude !== 'number' || profileMapLoaded || profileMapFailed) return;
    const timeout = setTimeout(() => setProfileMapFailed(true), 15000);
    return () => clearTimeout(timeout);
  }, [loading, mapTilerKey, photosError, photosLoading, profileMapFailed, profileMapLoaded, profileMapRetryKey, provider]);

  // Load provider
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      setProfileMapFailed(false);
      setProfileMapLoaded(false);
      const { data, error: err } = await getPublishedProviderBySlug({ slug });
      if (!cancelled) {
        setProvider(data ?? null);
        setError(err ? getUserFacingErrorMessage(err) : null);
        setLoading(false);
      }
    }

    void load().catch((err: unknown) => {
      if (!cancelled) {
        setError(getUserFacingErrorMessage(err instanceof Error ? err.message : 'Could not load this provider. Check your connection and try again.'));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [slug, refreshKey]);

  // Load related data once provider is known
  useEffect(() => {
    if (!provider) return;
    const providerId: string = provider.id;

    let cancelled = false;

    async function loadRelated() {
      // Services
      setServicesLoading(true);
      setServicesError(null);
      try {
        const { data: svcData, error: svcErr } = await getProviderServices({
          providerId,
        });
        if (!cancelled) {
          setServices(svcData ?? []);
          setServicesError(svcErr ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setServicesError(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (!cancelled) setServicesLoading(false);
      }

      // Photos
      setPhotosLoading(true);
      setPhotosError(null);
      try {
        const { data: photoData, error: photoErr } = await getProviderPhotos({
          providerId,
        });
        if (!cancelled) {
          setPhotos(photoData ?? []);
          setPhotosError(photoErr ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setPhotosError(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (!cancelled) setPhotosLoading(false);
      }

      // Reviews
      setReviewsLoading(true);
      setReviewsError(null);
      try {
        const { data: reviewData, error: reviewErr } = await getProviderReviews({
          providerId,
        });
        if (!cancelled) {
          setReviews(reviewData ?? []);
          setReviewsError(reviewErr ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setReviewsError(err instanceof Error ? err.message : 'Unexpected error');
        }
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    }

    loadRelated();

    return () => {
      cancelled = true;
    };
  }, [provider]);

  function retry() {
    setRefreshKey((key) => key + 1);
    setLoading(true);
    setError(null);
    setProfileMapFailed(false);
    setProfileMapLoaded(false);
  }

  async function submitListingReport() {
    if (!provider || reportBusy || reportMessage.startsWith('Report sent')) return;
    setReportBusy(true);
    setReportMessage('');
    try {
      const { error: reportError } = await supabase.rpc('report_provider_listing', {
        p_provider_id: provider.id,
        p_issue_type: reportIssue,
      });
      if (reportError) throw reportError;
      setReportMessage('Report sent. Thank you for helping keep Pawximity accurate.');
    } catch {
      setReportMessage('Could not send the report. Check your connection and try again.');
    } finally {
      setReportBusy(false);
    }
  }

  if (loading) {
    return (
      <Screen contentStyle={styles.screenContent}>
        <LoadingState message="Loading provider..." />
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

  if (!provider) {
    return (
      <Screen contentStyle={styles.screenContent}>
        <EmptyState
          title="Provider not found"
          description="This provider is no longer available."
          icon="archive-outline"
        />
      </Screen>
    );
  }

  const categoryInfo = getServiceCategory(provider.category_id);
  const coverPhoto = photos.find((photo) => photo.is_cover) ?? photos[0];
  const address = buildAddress(provider);
  const locationLabel = getProviderLocationLabel(provider);
  const latitude = provider.latitude;
  const longitude = provider.longitude;
  const hasValidCoordinates = typeof latitude === 'number' && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
    && typeof longitude === 'number' && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
  const coordinateLabel = hasValidCoordinates ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` : null;
  const mapUrl = hasValidCoordinates ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}` : null;
  const googleMapsUrl = hasValidCoordinates ? getSafeHttpsUrl(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${provider.name} ${address}`)}`) : null;
  const directionsUrl = hasValidCoordinates ? getSafeHttpsUrl(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`) : null;
  const hasValidHours = hasValidOpeningHours(provider.opening_hours);
  const categoryTint = getProviderCategoryTint(categoryInfo?.name, colors);

  type Action = { label: string; onPress: () => void; icon: ComponentProps<typeof Ionicons>['name'] };

  const bookingUrl = getSafeHttpsUrl(provider.external_booking_url);
  const phoneUrl = getSafePhoneUrl(provider.phone);
  const websiteUrl = getSafeHttpsUrl(provider.website, true);
  const openExternal = async (url: string, title: string, detail: string) => {
    try {
      if (!(await Linking.canOpenURL(url))) throw new Error('No handler');
      await Linking.openURL(url);
    } catch {
      Alert.alert(title, detail);
    }
  };
  const showDirectoryDetails = provider.verification_status !== 'verified'
    && !servicesLoading && !servicesError && services.length === 0 && !hasValidHours;

  const actions: Action[] = [];

  if (bookingUrl) {
    actions.push({
      label: 'Book',
      onPress: () => { void Linking.openURL(bookingUrl).catch(() => undefined); },
      icon: 'calendar-outline',
    });
  }
  if (phoneUrl) {
    actions.push({
      label: 'Call',
      onPress: () => { void openExternal(phoneUrl, 'Unable to place call', `Call ${provider.phone} directly.`); },
      icon: 'call-outline',
    });
  }
  if (websiteUrl) {
    actions.push({
      label: 'Website',
      onPress: () => { void Linking.openURL(websiteUrl).catch(() => undefined); },
      icon: 'globe-outline',
    });
  }
  if (hasValidCoordinates) {
    actions.push({
      label: 'Directions',
      onPress: () => {
        const fallback = () => { if (directionsUrl) void openExternal(directionsUrl, 'Directions unavailable', `Copy this address into your maps app:\n${address || coordinateLabel}`); };
        if (Platform.OS === 'android') void Linking.openURL(`google.navigation:q=${latitude},${longitude}`).catch(fallback);
        else fallback();
      },
      icon: 'navigate-outline',
    });
  }
  if (googleMapsUrl) actions.push({ label: 'View Place', onPress: () => { void openExternal(googleMapsUrl, 'Google Maps unavailable', `Copy this address into your maps app:\n${address || coordinateLabel}`); }, icon: 'map-outline' });

  const stickyActions = actions.filter(({ label }) => ['Call', 'Directions', 'View Place'].includes(label));
  const contentActions = actions.filter(({ label }) => !['Call', 'Directions', 'View Place'].includes(label));

  return (
    <Screen contentStyle={styles.screenContent}>
      <Animated.ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding, paddingBottom: Math.max(164, bottomNavClearance + 64) }]}
        keyboardShouldPersistTaps="handled"
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHero}>
          <Animated.View style={[styles.coverFrame, coverPhoto && styles.coverFramePhoto, coverParallaxStyle]}>
            {!photosLoading && !photosError && hasValidCoordinates && mapTilerKey && !profileMapFailed ? (
              <Map
                key={`${provider.id}:${profileMapRetryKey}`}
                accessibilityLabel={`${provider.name} location map`}
                mapStyle={`https://api.maptiler.com/maps/${theme.scheme === 'dark' ? 'streets-v4-dark' : 'streets-v4'}/style.json?key=${encodeURIComponent(mapTilerKey)}`}
                onDidFinishLoadingMap={() => setProfileMapLoaded(true)}
                onDidFailLoadingMap={() => setProfileMapFailed(true)}
                attributionPosition={{ bottom: 8, right: 8 }}
                dragPan={false}
                touchZoom={false}
                doubleTapZoom={false}
                doubleTapHoldZoom={false}
                touchRotate={false}
                touchPitch={false}
                compass={false}
                logoPosition={{ bottom: 8, left: 8 }}
                scaleBar={false}
                style={styles.mapHeader}
              >
                <Camera initialViewState={{ center: [longitude, latitude], zoom: 16, pitch: 0 }} />
                <Images images={{ veterinary: require('../../../assets/map/veterinary.png'), grooming: require('../../../assets/map/grooming.png'), pharmacy: require('../../../assets/map/pharmacy.png'), boarding: require('../../../assets/map/boarding.png') }} />
                <GeoJSONSource id="provider-profile-pin" data={{ type: 'Feature', geometry: { type: 'Point', coordinates: [longitude, latitude] }, properties: { categoryId: categoryInfo?.id ?? 'veterinary' } }}>
                  <Layer type="circle" id="provider-profile-glow" style={{ circleRadius: 24, circleColor: colors.primary, circleOpacity: 0.18 }} />
                  <Layer type="circle" id="provider-profile-circle" style={{ circleRadius: 15, circleColor: categoryInfo?.id === 'grooming' ? '#C27803' : categoryInfo?.id === 'pet-pharmacy' ? '#2563EB' : categoryInfo?.id === 'boarding-daycare' ? '#0D9488' : '#0F766E', circleStrokeWidth: 2, circleStrokeColor: colors.surface }} />
                  <Layer type="symbol" id="provider-profile-category" style={{ iconImage: ['match', ['get', 'categoryId'], 'grooming', 'grooming', 'pet-pharmacy', 'pharmacy', 'boarding-daycare', 'boarding', 'veterinary'], iconAllowOverlap: true, iconIgnorePlacement: true, iconSize: 0.42 }} />
                </GeoJSONSource>
              </Map>
            ) : coverPhoto ? (
              <Image
                alt={`${provider.name} provider photo`}
                source={{ uri: supabase.storage.from('provider-photos').getPublicUrl(coverPhoto.storage_path).data.publicUrl }}
                resizeMode="cover"
                style={styles.coverPhoto}
              />
            ) : (
              <View style={[styles.coverFallback, { backgroundColor: categoryTint[0] }]}>
                <ProviderArtwork color={categoryTint[1]} />
                <View style={styles.coverFallbackIcon}>
                  <Ionicons accessible={false} importantForAccessibility="no" name={categoryInfo?.icon ?? 'paw-outline'} size={iconSizes.lg} color={categoryTint[1]} />
                </View>
                <Text style={[styles.coverFallbackLabel, { color: categoryTint[1] }]}>{categoryInfo?.name ?? 'Pet care'}</Text>
              </View>
            )}
            {profileMapFailed ? <View accessibilityLiveRegion="polite" style={styles.mapOfflineNotice}><Text style={styles.mapOfflineLabel}>Offline: map unavailable. Provider details remain available.</Text><Button label="Try map again" onPress={() => { setProfileMapFailed(false); setProfileMapLoaded(false); setProfileMapRetryKey((key) => key + 1); }} /></View> : null}
            <View style={[styles.mapPills, { top: insets.top + spacing.sm }]}>
              <View style={[styles.mapPill, { backgroundColor: colors.surface }]}>
                <IconButton accessibilityLabel="Back to results" icon="chevron-back" onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/'); }} />
              </View>
              <View style={[styles.mapPill, { backgroundColor: colors.surface }]}>
                <BookmarkButton providerName={provider.name} saved={isSaved(provider.id)} onPress={() => toggle(provider)} />
              </View>
            </View>
          </Animated.View>
          <View style={styles.profileTitleRow}>
            <View style={styles.profileNameColumn}>
              <Text numberOfLines={2} style={styles.name}>{provider.name}</Text>
              {provider.trade_name ? (
                <Text style={styles.tradeName}>{provider.trade_name}</Text>
              ) : null}
            </View>
          </View>
          <View style={styles.heroBadges}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryLabel}>{categoryInfo?.name ?? 'Pet care'}</Text>
            </View>
            <View style={[styles.verifiedBadge, provider.verification_status !== 'verified' && styles.communityBadge]}>
                <Ionicons
                  accessible={false}
                  importantForAccessibility="no"
                  name={provider.verification_status === 'verified' ? 'checkmark-circle' : 'people-outline'}
                  size={iconSizes.sm}
                  color={provider.verification_status === 'verified' ? colors.success : colors.textSecondary}
                />
                <Text style={[styles.verifiedLabel, provider.verification_status !== 'verified' && styles.communityLabel]}>{provider.verification_status === 'verified' ? 'Verified' : 'Community-listed'}</Text>
            </View>
          </View>
          <View style={styles.heroLocation}>
            <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={colors.textSecondary} />
            <Text style={styles.heroLocationText}>{locationLabel}</Text>
          </View>
        </View>

        {contentActions.length > 0 ? (
          <View style={styles.actionsSection}>
            <Text style={styles.actionsLabel}>Contact &amp; Visit</Text>
            {contentActions.map((action, index) => (
              <Button
                key={action.label}
                label={action.label}
                onPress={action.onPress}
                variant={index === 0 ? 'primary' : 'secondary'}
                style={styles.primaryButton}
              />
            ))}
          </View>
        ) : null}

        {/* Description */}
        {provider.description ? (
          <View style={[styles.descriptionSection, styles.sectionCard]}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.descriptionText}>{provider.description}</Text>
          </View>
        ) : null}

        {(address || provider.metro_manila_area || provider.phone || provider.website || hasValidHours) ? (
          <View style={styles.detailsCard}>
            {(address || provider.metro_manila_area) ? (
              <View style={styles.locationRow}>
                <View style={styles.detailIcon}>
                  <Ionicons
                    accessible={false}
                    importantForAccessibility="no"
                    name="location-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.locationLabel}>
                  {address || provider.metro_manila_area}
                </Text>
              </View>
            ) : null}
            {address && provider.metro_manila_area ? (
              <View style={styles.areaRow}>
                <View style={styles.detailIcon}>
                  <Ionicons
                    accessible={false}
                    importantForAccessibility="no"
                    name="map-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.areaLabel}>{provider.metro_manila_area}</Text>
              </View>
            ) : null}
            {provider.phone ? (
              <View style={styles.infoRow}>
                <View style={styles.detailIcon}>
                  <Ionicons
                    accessible={false}
                    importantForAccessibility="no"
                    name="call-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{provider.phone}</Text>
              </View>
            ) : null}
            {provider.website ? (
              <View style={styles.infoRow}>
                <View style={styles.detailIcon}>
                  <Ionicons
                    accessible={false}
                    importantForAccessibility="no"
                    name="globe-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.infoLabel}>Website</Text>
                <Text style={styles.infoValue}>{provider.website}</Text>
              </View>
            ) : null}
            {hasValidHours ? (
              <View style={styles.infoRow}>
                <View style={styles.detailIcon}>
                  <Ionicons
                    accessible={false}
                    importantForAccessibility="no"
                    name="time-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.infoLabel}>Opening hours</Text>
                <Text style={styles.infoValue}>
                  {provider.hours_source ?? 'Hours on file'}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {showDirectoryDetails ? (
          <View style={styles.directoryCard}>
            <Text style={styles.sectionTitle}>Directory Details</Text>
            <Text style={styles.directoryCoordinates}>{coordinateLabel ?? locationLabel}</Text>
            <Text style={styles.directoryNote}>Community listing from OpenStreetMap. Details may be incomplete.</Text>
            {mapUrl ? <Button label="View on map / Get directions" variant="secondary" onPress={() => { void openExternal(mapUrl, 'Map unavailable', `Copy this address into your maps app:\n${address || coordinateLabel}`); }} /> : null}
          </View>
        ) : null}

        {/* Services section */}
        {servicesLoading ? (
          <View style={styles.sectionLoading}>
            <LoadingState message="Loading services..." style={styles.loadingState} />
          </View>
        ) : servicesError ? (
          <View style={styles.sectionError}>
            <Text style={styles.sectionErrorText}>Unable to load services</Text>
          </View>
        ) : services.length > 0 ? (
          <View style={styles.servicesSection}>
            <Text style={styles.sectionTitle}>Services</Text>
            {services.map((service) => (
              <View key={service.id} style={styles.serviceItem}>
                <Text style={styles.serviceName}>{service.name}</Text>
                {service.description ? (
                  <Text style={styles.serviceDescription}>{service.description}</Text>
                ) : null}
                <Text style={styles.servicePrice}>{formatPriceRange(service)}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Photos section */}
        {photosLoading ? (
          <View style={styles.sectionLoading}>
            <LoadingState message="Loading photos..." style={styles.loadingState} />
          </View>
        ) : photosError ? (
          <View style={styles.sectionError}>
            <Text style={styles.sectionErrorText}>Unable to load photos</Text>
          </View>
        ) : photos.length > 0 ? (
          <View style={styles.photosSection}>
            <Text style={styles.sectionTitle}>Photos</Text>
            {photos.map((photo) => (
              <Image
                key={photo.id}
                alt={`${photo.is_cover ? 'Cover photo' : 'Photo'} of ${provider?.name ?? 'provider'}`}
                source={{ uri: supabase.storage.from('provider-photos').getPublicUrl(photo.storage_path).data.publicUrl }}
                resizeMode="cover"
                style={styles.photoItem}
              />
            ))}
          </View>
        ) : null}

        {/* Reviews section */}
        {reviewsLoading ? (
          <View style={styles.sectionLoading}>
            <LoadingState message="Loading reviews..." style={styles.loadingState} />
          </View>
        ) : reviewsError ? (
          <View style={styles.sectionError}>
            <Text style={styles.sectionErrorText}>Unable to load reviews</Text>
          </View>
        ) : reviews.length > 0 ? (
          <View style={styles.reviewsSection}>
            <Text style={styles.sectionTitle}>Reviews</Text>
            {reviews.map((review) => (
              <View key={review.id} style={styles.reviewItem}>
                <Text style={styles.reviewRating}>
                  {review.rating} of 5
                </Text>
                {review.review_text ? (
                  <Text style={styles.reviewText}>{review.review_text}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        <Pressable accessibilityRole="button" accessibilityLabel="Report closed or incorrect information about this listing" onPress={() => { setReportMessage(''); setReportOpen(true); }} style={({ pressed }) => [styles.reportAction, pressed && styles.actionPressed]}>
          <Ionicons accessible={false} importantForAccessibility="no" name="flag-outline" size={iconSizes.sm} color={colors.textSecondary} />
          <Text style={styles.reportActionLabel}>Report closed or incorrect info</Text>
        </Pressable>

      </Animated.ScrollView>
      <Modal visible={reportOpen} animationType="slide" transparent onRequestClose={() => setReportOpen(false)}>
        <View style={[styles.reportBackdrop, { backgroundColor: theme.overlays.scrim }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss listing report" onPress={() => setReportOpen(false)} style={StyleSheet.absoluteFill} />
          <ScrollView accessibilityViewIsModal contentContainerStyle={[styles.reportSheet, { backgroundColor: theme.overlays.sheet.backgroundColor, borderColor: theme.overlays.sheet.borderColor, paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.md) }]}>
            <View style={styles.reportHeader}>
              <Text accessibilityRole="header" style={styles.reportTitle}>Report listing issue</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close listing report" onPress={() => setReportOpen(false)} style={styles.reportClose}>
                <Ionicons accessible={false} importantForAccessibility="no" name="close" size={22} color={colors.textPrimary} />
              </Pressable>
            </View>
            <Text style={styles.reportDescription}>Choose the issue you found with {provider.name}.</Text>
            {listingReportIssues.map(([value, label]) => (
              <Pressable key={value} accessibilityRole="radio" accessibilityState={{ selected: reportIssue === value }} onPress={() => { setReportIssue(value); setReportMessage(''); }} style={[styles.reportChoice, reportIssue === value && styles.reportChoiceSelected]}>
                <Text style={styles.reportChoiceLabel}>{label}</Text>
                {reportIssue === value ? <Ionicons accessible={false} name="checkmark-circle" size={20} color={colors.primary} /> : null}
              </Pressable>
            ))}
            {reportMessage ? <Text accessibilityLiveRegion="polite" style={reportMessage.startsWith('Could not') ? styles.reportError : styles.reportDescription}>{reportMessage}</Text> : null}
            {reportMessage.startsWith('Report sent') ? <Button label="Done" onPress={() => setReportOpen(false)} variant="secondary" /> : <Button label={reportBusy ? 'Sending…' : 'Submit report'} onPress={() => { void submitListingReport(); }} disabled={reportBusy} />}
          </ScrollView>
        </View>
      </Modal>
      {stickyActions.length > 0 ? (
        <View style={[styles.stickyActions, (isCompact || largeText) && styles.stickyActionsWrapped, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
          {stickyActions.map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              accessibilityLabel={`${action.label} ${provider.name}`}
              onPress={action.onPress}
              style={({ pressed }) => [styles.stickyAction, (isCompact || largeText) && styles.stickyActionWrapped, action.label === 'Call' ? styles.stickyPrimary : styles.stickySecondary, pressed && styles.actionPressed]}
            >
              <Ionicons accessible={false} name={action.icon} size={iconSizes.md} color={action.label === 'Call' ? colors.onPrimary : colors.primary} />
              <Text numberOfLines={2} style={action.label === 'Call' ? styles.stickyPrimaryLabel : styles.stickySecondaryLabel}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function createStyles({ colors, shadows, overlays }: AppTheme) {
return StyleSheet.create({
  screenContent: {
    paddingTop: spacing.lg,
    paddingHorizontal: 0,
  },
  content: {
    paddingHorizontal: 0,
    paddingBottom: 164,
    gap: spacing.lg,
  },
  name: {
    ...typography.screenTitle,
    fontSize: 22,
    lineHeight: 28,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
  },
  tradeName: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontFamily: fonts.medium,
  },
  profileHero: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: borders.width,
    borderColor: colors.border,
    ...shadows.card,
  },
  coverFrame: { width: '100%', height: 180, overflow: 'hidden', borderRadius: radii.card, position: 'relative' },
  coverFramePhoto: { backgroundColor: colors.lagoon100 },
  coverPhoto: { width: '100%', height: '100%' },
  mapHeader: { width: '100%', height: 180 },
  mapPills: { position: 'absolute', top: spacing.md, left: spacing.md, right: spacing.md, flexDirection: 'row', justifyContent: 'space-between' },
  mapPill: { overflow: 'hidden', borderRadius: radii.pill, borderWidth: overlays.floating.borderWidth, borderColor: overlays.floating.borderColor },
  coverFallback: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radii.lg },
  coverFallbackIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.surface },
  coverFallbackLabel: { ...typography.h3 },
  mapOfflineNotice: { position: 'absolute', right: spacing.md, bottom: spacing.md, left: spacing.md, alignItems: 'center', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.md, borderWidth: borders.width, borderColor: colors.border },
  mapOfflineLabel: { ...typography.bodySmall, color: colors.textPrimary, textAlign: 'center' },
  profileTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  profileNameColumn: {
    flex: 1,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  verifiedBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  communityBadge: { backgroundColor: colors.background },
  verifiedLabel: {
    ...typography.caption,
    color: colors.success,
    fontFamily: fonts.medium,
  },
  communityLabel: { color: colors.textSecondary },
  heroLocation: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  heroLocationText: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },
  categoryLabel: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.primary,
    flexShrink: 1,
  },
  sectionCard: { paddingVertical: spacing.sm },
  descriptionSection: {
    gap: spacing.sm,
  },
  descriptionText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  detailsCard: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  directoryCard: { gap: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radii.card, borderWidth: borders.width, borderColor: colors.border, ...shadows.card },
  directoryCoordinates: { ...typography.tabular, color: colors.textPrimary },
  directoryNote: { ...typography.bodySmall, color: colors.textSecondary },
  detailIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  locationLabel: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  areaLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    width: 80,
  },
  infoValue: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  sectionLoading: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  sectionError: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  sectionErrorText: {
    ...typography.bodySmall,
    color: colors.error,
    textAlign: 'center',
  },
  loadingState: {
    marginVertical: spacing.md,
  },
  servicesSection: {
    paddingVertical: spacing.sm,
  },
  serviceItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: borders.width,
    borderBottomColor: colors.border,
  },
  serviceName: {
    ...typography.body,
    color: colors.textPrimary,
    fontFamily: fonts.medium,
  },
  serviceDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  servicePrice: {
    ...typography.tabular,
    color: colors.textPrimary,
    fontFamily: fonts.tabularMedium,
    marginTop: spacing.xs,
  },
  photosSection: {
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  photoItem: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
  },
  reviewsSection: {
    paddingVertical: spacing.sm,
  },
  reviewItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: borders.width,
    borderBottomColor: colors.border,
  },
  reviewRating: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    fontFamily: fonts.medium,
  },
  reviewText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  reportAction: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, alignSelf: 'center', paddingHorizontal: spacing.md },
  reportActionLabel: { ...typography.caption, color: colors.textSecondary, textDecorationLine: 'underline' },
  reportBackdrop: { flex: 1, justifyContent: 'flex-end' },
  reportSheet: { maxHeight: '80%', gap: spacing.sm, padding: spacing.lg, borderTopWidth: 1, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl },
  reportHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reportTitle: { ...typography.h2, color: colors.textPrimary, flex: 1 },
  reportClose: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  reportDescription: { ...typography.bodySmall, color: colors.textSecondary },
  reportChoice: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, borderWidth: borders.width, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface },
  reportChoiceSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  reportChoiceLabel: { ...typography.bodySmall, color: colors.textPrimary },
  reportError: { ...typography.bodySmall, color: colors.error },
  sectionTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  actionsSection: {
    gap: spacing.sm,
  },
  actionsLabel: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  primaryButton: {
    marginBottom: spacing.sm,
  },
  stickyActions: { position: 'absolute', right: 0, bottom: 0, left: 0, flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm, backgroundColor: overlays.floating.backgroundColor, borderTopLeftRadius: radii.card, borderTopRightRadius: radii.card, borderColor: overlays.floating.borderColor, borderWidth: overlays.floating.borderWidth },
  stickyActionsWrapped: { flexWrap: 'wrap' },
  stickyAction: { minHeight: 48, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, borderRadius: radii.pill },
  stickyActionWrapped: { flexBasis: '30%', flexShrink: 1 },
  stickyPrimary: { backgroundColor: colors.primary },
  stickySecondary: { backgroundColor: colors.primarySoft },
  stickyPrimaryLabel: { ...typography.caption, fontFamily: fonts.semibold, color: colors.onPrimary },
  stickySecondaryLabel: { ...typography.caption, fontFamily: fonts.semibold, color: colors.primary },
  actionPressed: { opacity: 0.82 },
});
}
