import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import { Colors, darkColors, lightColors } from '.';

// The colours for the current mode. Components re-render when it changes.
export function useTheme() {
  const isDark = useAppSelector(state => state.theme.mode === 'dark');
  return { isDark, colors: isDark ? darkColors : lightColors };
}

// Builds a component's styles from the current colours, and rebuilds them
// only when the palette changes.
export function useThemedStyles<T>(makeStyles: (colors: Colors) => T): T {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [makeStyles, colors]);
}
