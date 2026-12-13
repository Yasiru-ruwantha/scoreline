import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/app/store';
import { restoreSession } from './src/features/auth/authSlice';
import { setFavourites } from './src/features/favourites/favouritesSlice';
import { loadFavourites } from './src/features/favourites/favouritesStorage';
import RootNavigator from './src/navigation/RootNavigator';
import { setThemeMode } from './src/theme/themeSlice';
import { loadThemeMode } from './src/theme/themeStorage';

function App() {
  // Once at start-up: restore the saved login (from the Keychain) and the
  // saved favourites and theme (from AsyncStorage).
  useEffect(() => {
    store.dispatch(restoreSession());
    loadFavourites().then(items => store.dispatch(setFavourites(items)));
    loadThemeMode().then(mode => store.dispatch(setThemeMode(mode)));
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
