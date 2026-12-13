import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { MIN_TOUCH, radius, spacing, typography } from '../../../theme';
import type { Colors } from '../../../theme';
import { useThemedStyles } from '../../../theme/useTheme';

type Props = {
  sports: string[]; // the sports to show as chips
  selected: string | null; // null means "All"
  onSelect: (sport: string | null) => void;
};

// Horizontal row of chips: "All" first, then one chip per sport.
function FilterChips({ sports, selected, onSelect }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}
      keyboardShouldPersistTaps="handled">
      <Chip label="All" active={selected === null} onPress={() => onSelect(null)} />
      {sports.map(sport => (
        <Chip
          key={sport}
          label={sport}
          active={selected === sport}
          onPress={() => onSelect(sport)}
        />
      ))}
    </ScrollView>
  );
}

type ChipProps = { label: string; active: boolean; onPress: () => void };

function Chip({ label, active, onPress }: ChipProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    // flexGrow: 0 stops the ScrollView stretching to fill the screen height.
    scroll: { flexGrow: 0 },
    row: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
    chip: {
      minHeight: MIN_TOUCH,
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
      marginRight: spacing.sm,
    },
    chipActive: { backgroundColor: colors.primary },
    chipText: { ...typography.body, color: colors.textPrimary },
    chipTextActive: { color: colors.textOnPrimary },
  });

export default FilterChips;
