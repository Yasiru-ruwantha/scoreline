import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Feather from '@react-native-vector-icons/feather';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { MIN_TOUCH } from '../../theme';
import { Team } from '../teams/types';
import { toggleFavourite } from './favouritesSlice';
import { useTheme } from '../../theme/useTheme';

type Props = { team: Team };

// Heart button used on the list cards and on the Details screen.
// It reads and updates Redux itself, so both places behave identically.
function FavouriteButton({ team }: Props) {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state =>
    state.favourites.items.some(t => t.idTeam === team.idTeam),
  );

  return (
    <Pressable
      onPress={() => dispatch(toggleFavourite(team))}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite ? `Remove ${team.strTeam} from favourites` : `Add ${team.strTeam} to favourites`
      }
      accessibilityState={{ selected: isFavourite }}>
      <Feather
        name="heart"
        size={22}
        color={isFavourite ? colors.accent : colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 48x48 keeps the heart above the minimum touch target.
  button: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});

export default FavouriteButton;
