import Ionicons from '@expo/vector-icons/Ionicons';
import { Fragment, memo, useMemo, type ComponentProps, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  borders,
  colors,
  fonts,
  iconSizes,
  radii,
  spacing,
  typography,
  type StatusTone,
  type ThemeColors,
} from '@/shared/theme/tokens';
import { BookmarkButton } from '@/shared/ui/BookmarkButton';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { SkeletonPulse } from '@/shared/ui/SkeletonPulse';

type ProviderAvailability = {
  label: string;
  tone?: StatusTone;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

type ProviderRating = {
  value: number;
  reviewCount: number;
};

type ProviderRowProps = {
  name: string;
  serviceLabel?: string;
  categoryIcon?: ComponentProps<typeof Ionicons>['name'];
  services?: string[];
  verified?: boolean;
  availability?: ProviderAvailability;
  areaLabel?: string;
  hasCoordinates?: boolean;
  distanceLabel?: string;
  rating?: ProviderRating;
  priceLabel?: string;
  saved?: boolean;
  onToggleSaved?: () => Promise<void>;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

type MetaItem = {
  key: string;
  content: ReactNode;
};

export function getProviderCategoryTint(serviceLabel?: string, palette: ThemeColors = colors) {
  return serviceLabel === 'Grooming'
    ? [palette.clay100, palette.textPrimary]
    : serviceLabel === 'Pet Pharmacy'
      ? [palette.cobalt100, palette.cobalt800]
      : serviceLabel === 'Boarding & Daycare'
        ? [palette.emergency50, palette.textPrimary]
        : [palette.lagoon100, palette.lagoon700];
}

export const ProviderRow = memo(function ProviderRow({
  name,
  serviceLabel,
  categoryIcon = 'paw-outline',
  services = [],
  verified = false,
  availability,
  areaLabel,
  hasCoordinates = false,
  distanceLabel,
  rating,
  priceLabel,
  saved = false,
  onToggleSaved,
  onPress,
  style,
}: ProviderRowProps) {
  const { colors: themeColors } = useAppTheme();
  const styles = useMemo(() => createStyles(themeColors), [themeColors]);
  const metaItems: MetaItem[] = [];
  const locationLabel = areaLabel || (hasCoordinates ? 'Philippines · Pinned on map' : 'Location unavailable');
  const categoryTint = getProviderCategoryTint(serviceLabel, themeColors);

  if (rating) {
    metaItems.push({
      key: 'rating',
      content: (
        <View style={styles.rating}>
          <Ionicons
            accessible={false}
            importantForAccessibility="no"
            name="star"
            size={iconSizes.sm - 2}
            color={themeColors.warning}
          />
          <Text style={[styles.metaText, styles.tabularText]}>
            {rating.value.toFixed(1)} ({rating.reviewCount})
          </Text>
        </View>
      ),
    });
  }

  if (priceLabel) {
    metaItems.push({
      key: 'price',
      content: <Text style={[styles.metaText, styles.tabularText, styles.priceText]}>{priceLabel}</Text>,
    });
  }

  const accessibilityLabel = [
    name,
    serviceLabel,
    ...services,
    verified ? 'Verified' : 'Community-listed',
    availability?.label,
    locationLabel,
    distanceLabel,
    rating
      ? `Rated ${rating.value.toFixed(1)} from ${rating.reviewCount} reviews`
      : null,
    priceLabel,
  ]
    .filter(Boolean)
    .join(', ');

  const content = (
    <View style={styles.content}>
      <View style={[styles.categoryIcon, { backgroundColor: categoryTint[0] }]}>
        <Ionicons accessible={false} importantForAccessibility="no" name={categoryIcon} size={iconSizes.lg} color={categoryTint[1]} />
      </View>
      <View style={styles.textColumn}>
        <Text numberOfLines={2} style={styles.name}>{name}</Text>
        <View style={styles.badgeRow}>
          {serviceLabel ? <View style={styles.categoryPill}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.categoryLabel}>{serviceLabel}</Text></View> : null}
          <View style={[styles.trustPill, verified && styles.verifiedPill]}>
            <Ionicons accessible={false} importantForAccessibility="no" name={verified ? 'checkmark-circle' : 'people-outline'} size={iconSizes.sm} color={verified ? themeColors.success : themeColors.textSecondary} />
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.trustLabel, verified && styles.verifiedLabel]}>{verified ? 'Verified' : 'Community-listed'}</Text>
          </View>
          {availability ? <View style={styles.categoryPill}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.categoryLabel}>{availability.label}</Text></View> : null}
        </View>
        {services.length > 0 ? (
          <Text numberOfLines={2} style={styles.services}>
            {services.join(' · ')}
          </Text>
        ) : null}
        {metaItems.length > 0 ? (
          <View style={styles.metaRow}>
            {metaItems.map((item, index) => (
              <Fragment key={item.key}>
                {index > 0 ? <Text style={styles.metaSeparator}>·</Text> : null}
                {item.content}
              </Fragment>
            ))}
          </View>
        ) : null}
        <View style={styles.location}>
          <View style={styles.locationAddress}>
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="location-outline"
              size={iconSizes.sm}
              color={themeColors.textSecondary}
            />
            <Text style={styles.locationText}>{locationLabel}</Text>
          </View>
          {distanceLabel ? <Text style={[styles.locationDistance, styles.tabularText]}> · {distanceLabel}</Text> : null}
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.cardShadow, style]}>
      <View style={styles.card}>
        {onPress ? (
          <Pressable
            accessibilityHint="Opens provider details"
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="button"
            android_ripple={{ color: themeColors.primarySoft }}
            onPress={onPress}
            style={({ pressed }) => [styles.mainAction, pressed && styles.pressed]}
          >
            {content}
          </Pressable>
        ) : <View style={styles.mainAction}>{content}</View>}
        {onToggleSaved ? (
          <BookmarkButton providerName={name} saved={saved} onPress={onToggleSaved} />
        ) : onPress ? (
          <Ionicons
            accessible={false}
            importantForAccessibility="no"
            name="chevron-forward"
            size={iconSizes.md}
            color={themeColors.textTertiary}
          />
        ) : null}
      </View>
    </View>
  );
});

export function ProviderRowSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <SkeletonPulse style={[styles.cardShadow, style]}>
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.cardShadow}
    >
      <View style={styles.card}>
        <View style={styles.content}>
          <View style={styles.imageSkeleton} />
          <View style={styles.textColumn}>
            <View style={[styles.skeletonLine, styles.skeletonName]} />
            <View style={[styles.skeletonLine, styles.skeletonService]} />
            <View style={styles.skeletonBadgeRow}>
              <View style={styles.skeletonBadge} />
              <View style={styles.skeletonBadge} />
            </View>
            <View style={[styles.skeletonLine, styles.skeletonMeta]} />
          </View>
        </View>
      </View>
    </View>
    </SkeletonPulse>
  );
}

function createStyles(colors: ThemeColors) {
return StyleSheet.create({
  cardShadow: {
    borderRadius: radii.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    overflow: 'hidden',
  },
  mainAction: {
    flex: 1,
    minHeight: 48,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  categoryIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.primarySoft },
  textColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    minWidth: 0,
    flexShrink: 1,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  categoryLabel: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  trustPill: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.background },
  trustLabel: { ...typography.caption, fontFamily: fonts.medium, color: colors.textSecondary },
  verifiedPill: { backgroundColor: colors.surface },
  verifiedLabel: { color: colors.success },
  services: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  locationAddress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  locationText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  locationDistance: {
    ...typography.tabular,
    color: colors.textSecondary,
  },
  tabularText: {
    fontFamily: fonts.tabularMedium,
    fontVariant: ['tabular-nums'],
  },
  priceText: {
    color: colors.textPrimary,
  },
  metaSeparator: {
    ...typography.bodySmall,
    color: colors.textTertiary,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  imageSkeleton: {
    width: 64,
    aspectRatio: 1,
    borderRadius: radii.sm,
    backgroundColor: colors.background,
    borderWidth: borders.width,
    borderColor: colors.border,
  },
  skeletonLine: {
    height: 12,
    borderRadius: radii.xs,
    backgroundColor: colors.border,
  },
  skeletonName: {
    width: '58%',
  },
  skeletonService: {
    width: '42%',
  },
  skeletonBadgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  skeletonBadge: {
    width: 64,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
  skeletonMeta: {
    width: '72%',
  },
});
}
