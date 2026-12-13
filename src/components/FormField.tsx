import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { MIN_TOUCH, radius, spacing, typography } from '../theme';
import type { Colors } from '../theme';
import { useTheme, useThemedStyles } from '../theme/useTheme';

type Props = TextInputProps & {
  label: string;
  error?: string; // validation message shown under the input
};

// Label + input + error message. Used by the login and register forms.
function FormField({ label, error, ...inputProps }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !!error && styles.inputError]}
        placeholderTextColor={colors.placeholderText}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={label}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    wrapper: { marginBottom: spacing.lg },
    label: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
    input: {
      minHeight: MIN_TOUCH,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      fontSize: 16,
      color: colors.textPrimary,
    },
    inputError: { borderColor: colors.danger },
    error: { ...typography.caption, color: colors.danger, marginTop: spacing.xs },
  });

export default FormField;
