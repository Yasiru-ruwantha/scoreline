import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getLeagueTeams, searchTeams } from '../api/sportsApi';
import SearchBar from '../components/SearchBar';
import TeamCard from '../components/TeamCard';
import useDebounce from '../hooks/useDebounce';
import { Team } from '../types';

const DEFAULT_LEAGUE = 'English Premier League';
const DEBOUNCE_MS = 400;

function TeamListScreen() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Bumping this number re-runs the effect, which is how Retry works.
  const [retryCount, setRetryCount] = useState(0);

  // `query` updates on every keystroke (keeps the input responsive);
  // `debouncedQuery` updates only after typing pauses and drives the API call.
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), DEBOUNCE_MS);

  useEffect(() => {
    // Stale-response guard: the cleanup below flips this to true when the
    // query changes, so an old, slow request can't overwrite newer results.
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = debouncedQuery
          ? await searchTeams(debouncedQuery)
          : await getLeagueTeams(DEFAULT_LEAGUE);
        if (!cancelled) {
          setTeams(result);
        }
      } catch {
        if (!cancelled) {
          setError('Could not load teams. Check your connection and try again.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, retryCount]);

  return (
    <View style={styles.container}>
      {/* Always rendered, so the keyboard stays open while results reload. */}
      <SearchBar value={query} onChangeText={setQuery} />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Retry" onPress={() => setRetryCount(c => c + 1)} />
        </View>
      ) : (
        <FlatList
          data={teams}
          keyExtractor={team => team.idTeam}
          renderItem={({ item }) => <TeamCard team={item} />}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { textAlign: 'center', marginBottom: 12, color: '#b91c1c' },
  list: { padding: 16 },
});

export default TeamListScreen;
