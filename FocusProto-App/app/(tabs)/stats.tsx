import { StyleSheet, View } from 'react-native';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { ThemedText } from '../../components/ui/ThemedText';

export default function StatsScreen() {
  return (
    <ScreenContainer>
      <View style={styles.center}>
        <ThemedText variant="heading1">Statistics</ThemedText>
        <ThemedText variant="secondary" tone="secondary">
          Daily and weekly statistics placeholder
        </ThemedText>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
