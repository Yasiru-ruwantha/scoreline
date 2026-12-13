import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import favouritesReducer, {
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import { saveFavourites } from '../features/favourites/favouritesStorage';
import { Team } from '../features/teams/types';
import { teamsQueryApi } from '../features/teams/api/teamsQueryApi';
import themeReducer, { ThemeMode, toggleTheme } from '../theme/themeSlice';
import { saveThemeMode } from '../theme/themeStorage';

// Listener middleware: runs a side effect after a given action.
// Here: every time a favourite is toggled, save the new list to the device
// so favourites persist across app restarts.
const listener = createListenerMiddleware();
listener.startListening({
  actionCreator: toggleFavourite,
  effect: async (_action, api) => {
    const state = api.getState() as { favourites: { items: Team[] } };
    await saveFavourites(state.favourites.items);
  },
});

// Same idea for the theme: remember the choice after a restart.
listener.startListening({
  actionCreator: toggleTheme,
  effect: async (_action, api) => {
    const state = api.getState() as { theme: { mode: ThemeMode } };
    await saveThemeMode(state.theme.mode);
  },
});

export function makeStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      theme: themeReducer,
      [teamsQueryApi.reducerPath]: teamsQueryApi.reducer,
    },
    middleware: getDefault =>
      getDefault().prepend(listener.middleware).concat(teamsQueryApi.middleware),
  });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
