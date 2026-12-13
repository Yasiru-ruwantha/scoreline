import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Feather from '@react-native-vector-icons/feather';
import { MIN_TOUCH, radius, spacing } from '../../../theme';
import type { Colors } from '../../../theme';
import { useTheme, useThemedStyles } from '../../../theme/useTheme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

// Text input with a clear (x) button that appears once there is text.
function SearchBar({ value, onChangeText }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <Feather name="search" size={18} color={colors.textSecondary} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Search teams..."
        placeholderTextColor={colors.placeholderText}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search teams"
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          style={styles.clear}
          accessibilityRole="button"
          accessibilityLabel="Clear search">
          <Feather name="x" size={18} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      marginHorizontal: spacing.lg,
      marginTop: spacing.lg,
      paddingLeft: spacing.md,
    },
    input: { flex: 1, minHeight: MIN_TOUCH, fontSize: 16, color: colors.textPrimary, marginLeft: spacing.sm },
    clear: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  });

export default SearchBar;
