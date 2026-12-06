import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

type Props = {
  sports: string[]; // the sports to show as chips
  selected: string | null; // null means "All"
  onSelect: (sport: string | null) => void;
};

// Horizontal row of chips: "All" first, then one chip per sport.
function FilterChips({ sports, selected, onSelect }: Props) {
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
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // flexGrow: 0 stops the ScrollView stretching to fill the screen height.
  scroll: { flexGrow: 0 },
  row: { paddingHorizontal: 16, paddingVertical: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#111827' },
  chipText: { fontSize: 14, color: '#374151' },
  chipTextActive: { color: '#ffffff' },
});

export default FilterChips;
