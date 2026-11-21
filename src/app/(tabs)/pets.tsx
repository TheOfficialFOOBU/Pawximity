import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/shared/ui/EmptyState';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

export default function PetsScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Pets" />
        <View style={styles.body}>
          <EmptyState
            icon="paw-outline"
            title="No pets yet"
            description="Once pet profiles are available, your pets and their care details will appear here."
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 110,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
});
