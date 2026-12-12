import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { MIN_TOUCH, colors, radius, spacing, typography } from '../theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  disabled?: boolean;
};

// Shared button. minHeight keeps it at least 48 dp tall (touch-target rule).
function AppButton({ title, onPress, variant = 'primary', loading, disabled }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.secondary,
        (pressed || disabled) && styles.dim,
      ]}>
      {loading ? (
        <ActivityIndicator color={primary ? colors.textOnDark : colors.primary} />
      ) : (
        <Text style={[styles.text, primary ? styles.textPrimary : styles.textSecondary]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  dim: { opacity: 0.6 },
  text: { ...typography.body, fontWeight: '600' },
  textPrimary: { color: colors.textOnDark },
  textSecondary: { color: colors.textPrimary },
});

export default AppButton;
