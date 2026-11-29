import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { serviceCategories } from '@/constants/service-categories';
import {
  colors,
  fonts,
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
import { useSelectedArea } from '@/features/discovery/useSelectedArea';

export default function DiscoverScreen() {
  const [query, setQuery] = useState('');
  const { area: location, selectArea } = useSelectedArea();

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
          onSelectLocation={(area) => { void selectArea(area); }}
        />

        {/* Search */}
        <View style={styles.searchSection}>
          <SearchField
            accessibilityLabel="Search providers, services, or areas"
            onChangeText={setQuery}
            onSubmitEditing={() => openResults({ query: query.trim(), location })}
            placeholder="Providers, services, or areas"
            showSubmitButton
            showLeadingIcon
            elevated
            value={query}
          />
        </View>

        <View style={styles.editorialCard}>
          <View accessible={false} style={styles.editorialLayer} />
          <View accessible={false} style={styles.editorialOrb} />
          <View style={styles.editorialCopy}>
            <Text style={styles.editorialBadge}>Nationwide Pet Directory</Text>
            <Text accessibilityRole="header" style={styles.editorialTitle}>Good care, closer to home.</Text>
            <Text style={styles.editorialDescription}>
              Find care {location === 'All Philippines' ? 'across the Philippines' : `around ${location}`}, for everyday needs and urgent support.
            </Text>
            <Pressable accessibilityRole="button" onPress={() => openResults({ location })} style={styles.editorialAction}>
              <Text style={styles.editorialActionLabel}>Explore all providers</Text>
              <Ionicons accessible={false} importantForAccessibility="no" name="arrow-forward" size={14} color={colors.lagoon950} />
            </Pressable>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.discoverySection}>
          <SectionHeader title="Categories" />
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
              description="Urgent veterinary care and clinics."
              tone="emergency"
              onPress={() => openResults({ pathway: 'Veterinary Emergency', location })}
            />
            <EmergencyAction
              icon="heart-outline"
              label="Rescue & Welfare"
              description="Help for animals needing rescue or welfare support."
              tone="support"
              onPress={() => openResults({ pathway: 'Rescue & Welfare', location })}
            />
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
    minHeight: 236,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: spacing.lg,
    backgroundColor: colors.lagoon950,
    borderRadius: radii.lg,
  },
  editorialCopy: {
    zIndex: 1,
    gap: spacing.sm,
  },
  editorialLayer: { position: 'absolute', width: 220, height: 220, right: -70, top: -90, borderRadius: 110, backgroundColor: colors.lagoon800 },
  editorialOrb: { position: 'absolute', width: 150, height: 150, right: -36, bottom: -85, borderRadius: 75, backgroundColor: colors.lagoon700 },
  editorialBadge: { alignSelf: 'flex-start', overflow: 'hidden', ...typography.caption, color: colors.clayInk900, fontFamily: fonts.semibold, backgroundColor: colors.clay100, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.pill },
  editorialTitle: {
    ...typography.display,
    color: colors.surface,
    maxWidth: 280,
  },
  editorialDescription: {
    ...typography.bodySmall,
    color: colors.surface,
    maxWidth: 280,
  },
  editorialAction: {
    alignSelf: 'flex-start',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.clay100,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    marginTop: spacing.xs,
  },
  editorialActionLabel: {
    ...typography.caption,
    color: colors.lagoon950,
    fontFamily: fonts.semibold,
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
});
