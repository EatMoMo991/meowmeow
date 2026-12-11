import { ColorSchemeName } from 'react-native';

export interface ThemeColors {
  background: {
    primary: string;
    surface: string;
    secondary: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  border: {
    default: string;
    subtle: string;
  };
  mode: {
    focus: string;
    shortBreak: string;
    longBreak: string;
  };
  status: {
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
}

export const typography = {
  timerDisplay: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '700' as const,
  },
  displayLarge: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700' as const,
  },
  heading1: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600' as const,
  },
  heading2: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  heading3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500' as const,
  },
  secondary: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  full: 9999,
} as const;

export interface AppTheme {
  isDark: boolean;
  colors: ThemeColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
}

const lightColors: ThemeColors = {
  background: {
    primary: '#FAFAFA',
    surface: '#FFFFFF',
    secondary: '#F4F4F5',
  },
  text: {
    primary: '#18181B',
    secondary: '#52525B',
    tertiary: '#71717A',
  },
  border: {
    default: '#D4D4D8',
    subtle: '#E4E4E7',
  },
  mode: {
    focus: '#B9433E',
    shortBreak: '#247579',
    longBreak: '#315F85',
  },
  status: {
    success: '#16803C',
    warning: '#A16207',
    danger: '#B42318',
    info: '#2563EB',
  },
};

const darkColors: ThemeColors = {
  background: {
    primary: '#18181B',
    surface: '#27272A',
    secondary: '#303036',
  },
  text: {
    primary: '#F4F4F5',
    secondary: '#D4D4D8',
    tertiary: '#A1A1AA',
  },
  border: {
    default: '#52525B',
    subtle: '#3F3F46',
  },
  mode: {
    focus: '#F07B73',
    shortBreak: '#65B9B4',
    longBreak: '#79A9D2',
  },
  status: {
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#F87171',
    info: '#60A5FA',
  },
};

export const lightTheme: AppTheme = {
  isDark: false,
  colors: lightColors,
  typography,
  spacing,
  radius,
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: darkColors,
  typography,
  spacing,
  radius,
};

export function getTheme(colorScheme: ColorSchemeName | null | undefined): AppTheme {
  return colorScheme === 'dark' ? darkTheme : lightTheme;
}
