import Ionicons from '@expo/vector-icons/Ionicons';
import { Fragment, type ComponentProps, type ReactNode } from 'react';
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
  shadows,
  spacing,
  typography,
  type StatusTone,
} from '@/shared/theme/tokens';
import { Badge } from '@/shared/ui/Badge';
import { BookmarkButton } from '@/shared/ui/BookmarkButton';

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
  services?: string[];
  image?: ReactNode;
  verified?: boolean;
  availability?: ProviderAvailability;
  areaLabel?: string;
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

export function ProviderRow({
  name,
  serviceLabel,
  services = [],
  image,
  verified = false,
  availability,
  areaLabel,
  distanceLabel,
  rating,
  priceLabel,
  saved = false,
  onToggleSaved,
  onPress,
  style,
}: ProviderRowProps) {
  const metaItems: MetaItem[] = [];
  const locationLabel = [areaLabel, distanceLabel].filter(Boolean).join(' · ');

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
            color={colors.warning}
          />
          <Text style={styles.metaText}>
            {rating.value.toFixed(1)} ({rating.reviewCount})
          </Text>
        </View>
      ),
    });
  }

  if (priceLabel) {
    metaItems.push({
      key: 'price',
      content: <Text style={[styles.metaText, styles.priceText]}>{priceLabel}</Text>,
    });
  }

  const accessibilityLabel = [
    name,
    serviceLabel,
    ...services,
    verified ? 'Verified' : null,
    availability?.label,
    areaLabel,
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
      {image ? <View style={styles.image}>{image}</View> : null}
      <View style={styles.textColumn}>
        <Text style={styles.name}>{name}</Text>
        {serviceLabel ? (
          <View style={styles.categoryPill}>
            <Text style={styles.categoryLabel}>{serviceLabel}</Text>
          </View>
        ) : null}
        {services.length > 0 ? (
          <Text numberOfLines={2} style={styles.services}>
            {services.join(' · ')}
          </Text>
        ) : null}
        {verified || availability ? (
          <View style={styles.badgeRow}>
            {verified ? (
              <Badge label="Verified" tone="primary" icon="checkmark-circle" />
            ) : null}
            {availability ? (
              <Badge
                label={availability.label}
                tone={availability.tone ?? 'neutral'}
                icon={availability.icon}
              />
            ) : null}
          </View>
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
        {locationLabel ? (
          <View style={styles.location}>
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="location-outline"
              size={iconSizes.sm}
              color={colors.textSecondary}
            />
            <Text numberOfLines={1} style={styles.locationText}>{locationLabel}</Text>
          </View>
        ) : null}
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
            android_ripple={{ color: colors.primarySoft }}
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
            color={colors.textTertiary}
          />
        ) : null}
      </View>
    </View>
  );
}

export function ProviderRowSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.cardShadow, style]}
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
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    ...shadows.card,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  mainAction: {
    flex: 1,
  },
  pressed: {
    opacity: 0.86,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  image: {
    width: 72,
    aspectRatio: 1,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  textColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.h2,
    fontFamily: fonts.displayBold,
    color: colors.textPrimary,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  categoryLabel: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.textPrimary,
  },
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
    alignItems: 'center',
    gap: spacing.xs,
  },
  locationText: {
    ...typography.caption,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  priceText: {
    fontFamily: fonts.medium,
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
    borderColor: borders.color,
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
