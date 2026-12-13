import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppSelector } from '../../app/hooks';
import EmptyState from '../../components/EmptyState';
import { RootStackParamList } from '../../navigation/types';
import { spacing } from '../../theme';
import TeamCard from '../teams/components/TeamCard';
import type { Colors } from '../../theme';
import { useThemedStyles } from '../../theme/useTheme';

// The Favourites tab: every team the user hearted (restored from storage at start-up).
function FavouritesScreen() {
  const styles = useThemedStyles(makeStyles);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const favourites = useAppSelector(state => state.favourites.items);

  return (
    <View style={styles.container}>
      <FlatList
        data={favourites}
        keyExtractor={team => team.idTeam}
        renderItem={({ item }) => (
          <TeamCard
            team={item}
            onPress={team => navigation.navigate('TeamDetail', { teamId: team.idTeam })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on a team to save it here."
            actionLabel="Browse teams"
            onAction={() => navigation.navigate('Tabs', { screen: 'Home' })}
          />
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    list: { padding: spacing.lg },
  });

export default FavouritesScreen;
