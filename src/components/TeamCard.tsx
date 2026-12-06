import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Team } from '../types';

type Props = {
  team: Team;
  onPress: (team: Team) => void;
};

// One row in the team list: badge on the left, text on the right.
function TeamCard({ team, onPress }: Props) {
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  cardPressed: { opacity: 0.7 },
  badge: { width: 56, height: 56, resizeMode: 'contain' },
  badgePlaceholder: { backgroundColor: '#e5e7eb', borderRadius: 28 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 17, fontWeight: '600', color: '#111827' },
  meta: { fontSize: 13, color: '#6b7280', marginTop: 2 },
});

export default TeamCard;
