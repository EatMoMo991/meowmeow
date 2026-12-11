import { Text, TextProps, useColorScheme } from 'react-native';
import { getTheme, typography } from '../../constants/theme';

export type TextVariant = keyof typeof typography;
export type TextTone = 'primary' | 'secondary' | 'tertiary';

interface ThemedTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
}

export function ThemedText({
  variant = 'body',
  tone = 'primary',
  style,
  ...rest
}: ThemedTextProps) {
  const theme = getTheme(useColorScheme());

  return (
    <Text
      style={[
        theme.typography[variant],
        { color: theme.colors.text[tone] },
        style,
      ]}
      {...rest}
    />
  );
}
