import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getLeagueTeams } from '../api/sportsApi';
import TeamCard from '../components/TeamCard';
import { Team } from '../types';

const DEFAULT_LEAGUE = 'English Premier League';

function TeamListScreen() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useCallback keeps the same function between renders so useEffect
  // (and the Retry button) can safely reuse it.
  const loadTeams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTeams(await getLeagueTeams(DEFAULT_LEAGUE));
    } catch {
      setError('Could not load teams. Check your connection and try again.');
    } finally {
      setLoading(false); // runs on success AND failure
    }
  }, []);

  // Load once when the screen first appears.
  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <Button title="Retry" onPress={loadTeams} />
      </View>
    );
  }

  return (
    <FlatList
      data={teams}
      keyExtractor={team => team.idTeam}
      renderItem={({ item }) => <TeamCard team={item} />}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { textAlign: 'center', marginBottom: 12, color: '#b91c1c' },
  list: { padding: 16 },
});

export default TeamListScreen;
