import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { Team } from '../teams/types';

type FavouritesState = {
  items: Team[];
};

const initialState: FavouritesState = { items: [] };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    // Add the team if it is not a favourite yet, otherwise remove it.
    toggleFavourite(state, action: PayloadAction<Team>) {
      const index = state.items.findIndex(t => t.idTeam === action.payload.idTeam);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.push(action.payload);
      }
    },
    // Used once at start-up to load what was saved on the device.
    setFavourites(state, action: PayloadAction<Team[]>) {
      state.items = action.payload;
    },
  },
});

export const { toggleFavourite, setFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;
