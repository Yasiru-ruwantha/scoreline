import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../../theme';
import FavouriteButton from '../../favourites/FavouriteButton';
import { Team } from '../types';
import type { Colors } from '../../../theme';
import { useThemedStyles } from '../../../theme/useTheme';

type Props = {
  team: Team;
  onPress: (team: Team) => void;
};

// One row in a team list: badge, text, and a favourite heart on the right.
function TeamCard({ team, onPress }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(team)}
      accessibilityRole="button"
      accessibilityLabel={`${team.strTeam}, ${team.strLeague}`}>
      {team.strBadge ? (
        <Image source={{ uri: team.strBadge }} style={styles.badge} />
      ) : (
        // Placeholder keeps the layout steady when a team has no badge.
        <View style={[styles.badge, styles.badgePlaceholder]} />
      )}
      <View style={styles.info}>
        <Text style={styles.name}>{team.strTeam}</Text>
        <Text style={styles.meta}>{team.strLeague}</Text>
        <Text style={styles.meta}>{team.strCountry}</Text>
      </View>
      <FavouriteButton team={team} />
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: 10,
    },
    cardPressed: { opacity: 0.7 },
    badge: { width: 56, height: 56, resizeMode: 'contain' },
    badgePlaceholder: { backgroundColor: colors.placeholder, borderRadius: 28 },
    info: { flex: 1, marginLeft: spacing.md },
    name: { ...typography.heading, fontSize: 17, color: colors.textPrimary },
    meta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  });

export default TeamCard;
