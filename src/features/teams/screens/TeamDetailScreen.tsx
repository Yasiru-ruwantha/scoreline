import React, { useLayoutEffect } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppButton from '../../../components/AppButton';
import EmptyState from '../../../components/EmptyState';
import { RootStackParamList } from '../../../navigation/types';
import { radius, spacing, typography } from '../../../theme';
import FavouriteButton from '../../favourites/FavouriteButton';
import { useGetTeamQuery } from '../api/teamsQueryApi';
import { teamsErrorMessage } from '../errorMessage';
import type { Colors } from '../../../theme';
import { useThemedStyles } from '../../../theme/useTheme';

type Props = NativeStackScreenProps<RootStackParamList, 'TeamDetail'>;

// Receives only a team ID and loads the team itself (as the brief requires).
function TeamDetailScreen({ route, navigation }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { teamId } = route.params;
  const { data: team, error, isLoading, isFetching, isError, refetch } = useGetTeamQuery(teamId);

  // Put the team's name in the header once it has loaded.
  useLayoutEffect(() => {
    navigation.setOptions({ title: team?.strTeam ?? 'Team' });
  }, [navigation, team]);

  if (isLoading || isFetching) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{teamsErrorMessage(error, 'this team')}</Text>
        <AppButton title="Retry" onPress={refetch} />
      </View>
    );
  }

  if (!team) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Team not found"
        message="This team is no longer available."
        actionLabel="Go back"
        onAction={() => navigation.goBack()}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.favourite}>
        <FavouriteButton team={team} />
      </View>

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

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: { backgroundColor: colors.background },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background },
    errorText: { textAlign: 'center', marginBottom: spacing.md, color: colors.danger },
    content: { padding: spacing.xl, alignItems: 'center' },
    favourite: { alignSelf: 'flex-end' },
    badge: { width: 140, height: 140, resizeMode: 'contain', marginBottom: spacing.lg },
    badgePlaceholder: { backgroundColor: colors.placeholder, borderRadius: 70 },
    name: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
    sub: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.xl },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignSelf: 'stretch',
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    label: { ...typography.body, color: colors.textSecondary },
    value: { ...typography.body, color: colors.textPrimary, fontWeight: '500', flexShrink: 1, textAlign: 'right' },
    heading: {
      ...typography.heading,
      alignSelf: 'flex-start',
      color: colors.textPrimary,
      marginTop: spacing.xl,
      marginBottom: spacing.sm,
    },
    description: { ...typography.body, lineHeight: 22, color: colors.textPrimary, alignSelf: 'stretch', borderRadius: radius.md },
  });

export default TeamDetailScreen;
