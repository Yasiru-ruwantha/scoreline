import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from '@react-native-vector-icons/feather';
import { spacing, typography } from '../theme';
import AppButton from './AppButton';
import type { Colors } from '../theme';
import { useTheme, useThemedStyles } from '../theme/useTheme';

type Props = {
  title: string;
  message: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  actionLabel?: string; // button text; the button is hidden when omitted
  onAction?: () => void;
};

// Shown when a search, filter or list has nothing to show. Purely
// presentational: the parent decides the text and the action.
function EmptyState({ title, message, icon = 'search', actionLabel, onAction }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <Feather name={icon} size={40} color={colors.textSecondary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <AppButton title={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
    title: { ...typography.heading, color: colors.textPrimary, textAlign: 'center', marginTop: spacing.md },
    message: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.lg,
    },
  });

export default EmptyState;
