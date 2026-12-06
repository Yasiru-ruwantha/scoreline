import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'TeamDetail'>;

// Full information about one team. The team object is passed from the list,
// so no extra API call (and no loading or error state) is needed here.
function TeamDetailScreen({ route }: Props) {
  const { team } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {team.strBadge ? (
        <Image source={{ uri: team.strBadge }} style={styles.badge} />
      ) : (
        <View style={[styles.badge, styles.badgePlaceholder]} />
      )}

      <Text style={styles.name}>{team.strTeam}</Text>
      <Text style={styles.sub}>
        {team.strSport} · {team.strLeague}
      </Text>

      <View style={styles.row}>
        <Text style={styles.label}>Country</Text>
        <Text style={styles.value}>{team.strCountry}</Text>
      </View>
      {team.strStadium ? (
        <View style={styles.row}>
          <Text style={styles.label}>Stadium</Text>
          <Text style={styles.value}>{team.strStadium}</Text>
        </View>
      ) : null}

      <Text style={styles.heading}>About</Text>
      <Text style={styles.description}>
        {team.strDescriptionEN ?? 'No description available.'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, alignItems: 'center' },
  badge: { width: 140, height: 140, resizeMode: 'contain', marginBottom: 16 },
  badgePlaceholder: { backgroundColor: '#e5e7eb', borderRadius: 70 },
  name: { fontSize: 24, fontWeight: '700', color: '#111827', textAlign: 'center' },
  sub: { fontSize: 15, color: '#6b7280', marginTop: 4, marginBottom: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#d1d5db',
  },
  label: { fontSize: 15, color: '#6b7280' },
  value: { fontSize: 15, color: '#111827', fontWeight: '500', flexShrink: 1, textAlign: 'right' },
  heading: {
    alignSelf: 'flex-start',
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 24,
    marginBottom: 8,
  },
  description: { fontSize: 15, lineHeight: 22, color: '#374151', alignSelf: 'stretch' },
});

export default TeamDetailScreen;
