import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { serviceCategories } from '@/constants/service-categories';
import { areas } from '@/constants/areas';
import {
  colors,
  iconSizes,
  radii,
  spacing,
  typography,
} from '@/shared/theme/tokens';
import { BrandHeader } from '@/shared/ui/BrandHeader';
import { CategoryRail } from '@/shared/ui/CategoryRail';
import { EmergencyAction } from '@/shared/ui/EmergencyAction';
import { Screen } from '@/shared/ui/Screen';
import { SearchField } from '@/shared/ui/SearchField';
import { SectionHeader } from '@/shared/ui/SectionHeader';

export default function DiscoverScreen() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('Metro Manila');
  const [locationOpen, setLocationOpen] = useState(false);

  function openResults(params: Record<string, string>) {
    Keyboard.dismiss();
    router.push({ pathname: '/results', params });
  }

  return (
    <Screen contentStyle={styles.screenContent}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <BrandHeader
          location={location}
          areas={areas}
          locationOpen={locationOpen}
          onToggleLocation={() => setLocationOpen((open) => !open)}
          onSelectLocation={(area) => {
            setLocation(area);
            setLocationOpen(false);
          }}
        />

        {/* Search */}
        <View style={styles.searchSection}>
          <SearchField
            accessibilityLabel="Search providers, services, or areas"
            onChangeText={setQuery}
            onSubmitEditing={() => openResults({ query: query.trim(), location })}
            placeholder="Providers, services, or areas"
            showSubmitButton
            showLeadingIcon={false}
            elevated
            value={query}
          />
        </View>

        <View style={styles.editorialCard}>
          <View style={styles.editorialCopy}>
            <Text accessibilityRole="header" style={styles.editorialTitle}>Good care, closer to home.</Text>
            <Text style={styles.editorialDescription}>Explore care around {location}, from everyday needs to urgent support.</Text>
            <Pressable accessibilityRole="button" onPress={() => openResults({ location })} style={styles.editorialAction}>
              <Text style={styles.editorialActionLabel}>Browse all</Text>
              <Ionicons accessible={false} importantForAccessibility="no" name="arrow-forward" size={14} color={colors.surface} />
            </Pressable>
          </View>
          <Svg width={132} height={132} viewBox="0 0 132 132" accessible={false} importantForAccessibility="no">
            <Circle cx="74" cy="66" r="48" fill="none" stroke={colors.honeyAccent} strokeWidth="1.5" opacity="0.35" />
            <Circle cx="74" cy="66" r="35" fill="none" stroke={colors.honeyAccent} strokeWidth="1.5" opacity="0.55" />
            <Path d="M74 18a48 48 0 0 1 44 29M26 66a48 48 0 0 1 20-39M74 114a48 48 0 0 1-38-19" fill="none" stroke={colors.honeyAccent} strokeWidth="4" strokeLinecap="round" />
            <Circle cx="74" cy="66" r="4" fill={colors.honeyAccent} />
          </Svg>
        </View>

        {/* Categories */}
        <View style={styles.discoverySection}>
          <SectionHeader title="Categories" actionLabel="See all" onAction={() => openResults({ location })} />
          <CategoryRail
            categories={serviceCategories}
            selectedId={null}
            onPress={(categoryId) => {
              const category = serviceCategories.find((c) => c.id === categoryId);
              if (category) {
                openResults({ category: category.name, location });
              }
            }}
          />
        </View>

        {/* Emergency assistance */}
        <View style={styles.emergencySection}>
          <View style={styles.emergencyHeading}>
            <View style={styles.emergencyCopy}>
              <Text accessibilityRole="header" style={styles.emergencyTitle}>
                Emergency help
              </Text>
              <Text style={styles.emergencyHint}>Choose the help you need</Text>
            </View>
          </View>
          <View style={styles.emergencyActions}>
            <EmergencyAction
              icon="medkit-outline"
              label="Veterinary Emergency"
              onPress={() => openResults({ pathway: 'Veterinary Emergency', location })}
            />
            <EmergencyAction
              icon="heart-outline"
              label="Rescue & Welfare"
              onPress={() => openResults({ pathway: 'Rescue & Welfare', location })}
            />
          </View>
        </View>

        {/* Honest empty state — no fake providers */}
        <View style={styles.emptyProviderBlock}>
          <View style={styles.emptyState}>
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="paw-outline"
              size={iconSizes.lg}
              color={colors.primary}
            />
            <Text style={styles.emptyTitle}>No providers found</Text>
            <Text style={styles.emptyDescription}>
              No providers match your search in your selected area.
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    paddingTop: spacing.lg,
    paddingHorizontal: 0,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 112,
    gap: spacing.lg,
  },
  searchSection: {
    paddingTop: spacing.xs,
  },
  discoverySection: {
    gap: spacing.md,
  },
  editorialCard: {
    minHeight: 176,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.espresso,
    borderRadius: radii.lg,
    gap: spacing.sm,
  },
  editorialCopy: {
    flex: 1,
    gap: spacing.sm,
  },
  editorialTitle: {
    ...typography.h1,
    color: colors.primarySoft,
    maxWidth: 200,
  },
  editorialDescription: {
    ...typography.bodySmall,
    color: colors.surface,
  },
  editorialAction: {
    alignSelf: 'flex-start',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    marginTop: spacing.xs,
  },
  editorialActionLabel: {
    ...typography.caption,
    color: colors.surface,
  },
  emergencySection: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  emergencyHeading: {
    alignItems: 'flex-start',
  },
  emergencyCopy: {
    gap: spacing.xs,
  },
  emergencyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  emergencyHint: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  emergencyActions: {
    gap: spacing.sm,
  },
  emptyProviderBlock: {
    paddingHorizontal: 0,
  },
  emptyState: {
    alignItems: 'center',
    textAlign: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptyDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
