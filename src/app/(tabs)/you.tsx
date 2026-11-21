import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/shared/ui/EmptyState';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';

export default function YouScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="You" />
        <View style={styles.body}>
          <EmptyState
            icon="person-outline"
            title="Your account"
            description="Account, personal information, and privacy controls will be available in a later release."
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
