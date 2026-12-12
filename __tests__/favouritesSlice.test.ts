import reducer, { setFavourites, toggleFavourite } from '../src/features/favourites/favouritesSlice';
import { Team } from '../src/features/teams/types';

const team = (id: string): Team => ({
  idTeam: id,
  strTeam: `Team ${id}`,
  strSport: 'Soccer',
  strLeague: 'League',
  strCountry: 'Country',
  strStadium: null,
  strBadge: null,
  strDescriptionEN: null,
});

describe('favouritesSlice reducer', () => {
  it('starts empty', () => {
    expect(reducer(undefined, { type: 'unknown' }).items).toEqual([]);
  });

  it('adds a team when toggled the first time', () => {
    const state = reducer(undefined, toggleFavourite(team('1')));
    expect(state.items.map(t => t.idTeam)).toEqual(['1']);
  });

  it('removes the team when toggled again', () => {
    let state = reducer(undefined, toggleFavourite(team('1')));
    state = reducer(state, toggleFavourite(team('1')));
    expect(state.items).toEqual([]);
  });

  it('only removes the toggled team', () => {
    let state = reducer(undefined, toggleFavourite(team('1')));
    state = reducer(state, toggleFavourite(team('2')));
    state = reducer(state, toggleFavourite(team('1')));
    expect(state.items.map(t => t.idTeam)).toEqual(['2']);
  });

  it('replaces the list when restored from storage', () => {
    const state = reducer(undefined, setFavourites([team('7'), team('8')]));
    expect(state.items).toHaveLength(2);
  });
});
