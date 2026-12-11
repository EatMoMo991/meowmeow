import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TimerScreen from '../app/(tabs)/index';
import { darkTheme, getTheme, lightTheme } from '../constants/theme';

const testMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('Phase 1 smoke tests', () => {
  it('lightTheme and darkTheme have identical semantic color keys', () => {
    expect(Object.keys(lightTheme.colors).sort()).toEqual(
      Object.keys(darkTheme.colors).sort()
    );

    for (const group of Object.keys(lightTheme.colors) as Array<
      keyof typeof lightTheme.colors
    >) {
      expect(Object.keys(lightTheme.colors[group]).sort()).toEqual(
        Object.keys(darkTheme.colors[group]).sort()
      );
    }
  });

  it('getTheme returns light or dark theme based on color scheme', () => {
    expect(getTheme('light').isDark).toBe(false);
    expect(getTheme('dark').isDark).toBe(true);
    expect(getTheme(null).isDark).toBe(false);
  });

  it('renders Timer placeholder screen', async () => {
    await render(
      <SafeAreaProvider initialMetrics={testMetrics}>
        <TimerScreen />
      </SafeAreaProvider>
    );
    expect(screen.getByText('Timer')).toBeTruthy();
  });
});
