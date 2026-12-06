import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getDefaultTeams, searchTeams } from '../api/sportsApi';
import FilterChips from '../components/FilterChips';
import SearchBar from '../components/SearchBar';
import TeamCard from '../components/TeamCard';
import useDebounce from '../hooks/useDebounce';
import { Team } from '../types';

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

  // null means "All"; otherwise the sport whose chip is selected.
  const [selectedSport, setSelectedSport] = useState<string | null>(null);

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
          : await getDefaultTeams();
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

  // Chips are built from the current results: unique sports, no hardcoding.
  const sports = useMemo(
    () => [...new Set(teams.map(team => team.strSport))],
    [teams],
  );

  // If a new search removes the selected sport, fall back to "All"
  // so the list can't be filtered by a chip that no longer exists.
  const activeSport =
    selectedSport && sports.includes(selectedSport) ? selectedSport : null;

  // Filtering happens on the device: instant, no extra API call.
  const visibleTeams = useMemo(
    () =>
      activeSport ? teams.filter(t => t.strSport === activeSport) : teams,
    [teams, activeSport],
  );

  return (
    <View style={styles.container}>
      {/* Always rendered, so the keyboard stays open while results reload. */}
      <SearchBar value={query} onChangeText={setQuery} />

      {/* Only worth showing when there is something to choose between. */}
      {!loading && !error && sports.length > 1 && (
        <FilterChips
          sports={sports}
          selected={activeSport}
          onSelect={setSelectedSport}
        />
      )}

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
          data={visibleTeams}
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
