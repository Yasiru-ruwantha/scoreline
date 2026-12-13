import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AppButton from '../../../components/AppButton';
import EmptyState from '../../../components/EmptyState';
import { RootStackParamList } from '../../../navigation/types';
import { spacing } from '../../../theme';
import { useGetDefaultTeamsQuery, useSearchTeamsQuery } from '../api/teamsQueryApi';
import FilterChips from '../components/FilterChips';
import SearchBar from '../components/SearchBar';
import TeamCard from '../components/TeamCard';
import { teamsErrorMessage } from '../errorMessage';
import useDebounce from '../hooks/useDebounce';
import type { Colors } from '../../../theme';
import { useThemedStyles } from '../../../theme/useTheme';

const DEBOUNCE_MS = 400;

function TeamListScreen() {
  const styles = useThemedStyles(makeStyles);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // `query` updates on every keystroke (keeps the input responsive);
  // `debouncedQuery` updates only after typing pauses and drives the API call.
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), DEBOUNCE_MS);
  const searching = debouncedQuery.length > 0;

  // null means "All"; otherwise the sport whose chip is selected.
  const [selectedSport, setSelectedSport] = useState<string | null>(null);

  // RTK Query runs ONE of these two requests (the other is skipped).
  // It only ever uses the answer for the latest arguments, which is the
  // stale-response protection, and it caches earlier results.
  const defaultResult = useGetDefaultTeamsQuery(undefined, { skip: searching });
  const searchResult = useSearchTeamsQuery(debouncedQuery, { skip: !searching });
  const active = searching ? searchResult : defaultResult;

  // useMemo keeps the same array between renders, so the memos below stay valid.
  const teams = useMemo(() => active.data ?? [], [active.data]);
  const loading = active.isLoading || active.isFetching;
  const failed = active.isError;

  // Chips are built from the current results: unique sports, no hardcoding.
  const sports = useMemo(() => [...new Set(teams.map(team => team.strSport))], [teams]);

  // If a new search removes the selected sport, fall back to "All"
  // so the list can't be filtered by a chip that no longer exists.
  const activeSport = selectedSport && sports.includes(selectedSport) ? selectedSport : null;

  // Filtering happens on the device: instant, no extra API call.
  const visibleTeams = useMemo(
    () => (activeSport ? teams.filter(t => t.strSport === activeSport) : teams),
    [teams, activeSport],
  );

  // Pick the empty-state text by *why* the list is empty. Uses the debounced
  // query so the message doesn't flicker while the user is still typing.
  let emptyState: React.JSX.Element;
  if (searching) {
    emptyState = (
      <EmptyState
        title={`No teams found for "${debouncedQuery}"`}
        message="Check the spelling or try a different name."
        actionLabel="Clear search"
        onAction={() => setQuery('')}
      />
    );
  } else if (activeSport) {
    emptyState = (
      <EmptyState
        title={`No ${activeSport} teams here`}
        message="Try another sport."
        actionLabel="Show all"
        onAction={() => setSelectedSport(null)}
      />
    );
  } else {
    emptyState = (
      <EmptyState title="No teams available" message="Try searching for a team by name." />
    );
  }

  return (
    <View style={styles.container}>
      {/* Always rendered, so the keyboard stays open while results reload. */}
      <SearchBar value={query} onChangeText={setQuery} />

      {/* Only worth showing when there is something to choose between. */}
      {!loading && !failed && sports.length > 1 && (
        <FilterChips sports={sports} selected={activeSport} onSelect={setSelectedSport} />
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : failed ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{teamsErrorMessage(active.error, 'teams')}</Text>
          <AppButton title="Retry" onPress={() => active.refetch()} />
        </View>
      ) : (
        <FlatList
          data={visibleTeams}
          keyExtractor={team => team.idTeam}
          renderItem={({ item }) => (
            <TeamCard
              team={item}
              onPress={team => navigation.navigate('TeamDetail', { teamId: team.idTeam })}
            />
          )}
          ListEmptyComponent={emptyState}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
    errorText: { textAlign: 'center', marginBottom: spacing.md, color: colors.danger },
    list: { padding: spacing.lg },
  });

export default TeamListScreen;
