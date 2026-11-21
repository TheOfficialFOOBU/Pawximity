import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/shared/ui/EmptyState';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

export default function SavedScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Saved" />
        <View style={styles.body}>
          <EmptyState
            icon="bookmark-outline"
            title="Nothing saved yet"
            description="Providers you save will appear here once saving is available."
            actionLabel="Go to Discover"
            onAction={() => router.navigate('/')}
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
