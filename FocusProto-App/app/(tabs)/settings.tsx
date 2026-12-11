import { StyleSheet, View } from 'react-native';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { ThemedText } from '../../components/ui/ThemedText';

export default function SettingsScreen() {
  return (
    <ScreenContainer>
      <View style={styles.center}>
        <ThemedText variant="heading1">Settings</ThemedText>
        <ThemedText variant="secondary" tone="secondary">
          Timer and app preferences placeholder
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
