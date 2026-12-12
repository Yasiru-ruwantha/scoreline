import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/app/store';
import { restoreSession } from './src/features/auth/authSlice';
import { setFavourites } from './src/features/favourites/favouritesSlice';
import { loadFavourites } from './src/features/favourites/favouritesStorage';
import RootNavigator from './src/navigation/RootNavigator';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  // Once at start-up: restore the saved login (from the Keychain) and the
  // saved favourites (from AsyncStorage).
  useEffect(() => {
    store.dispatch(restoreSession());
    loadFavourites().then(items => store.dispatch(setFavourites(items)));
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
