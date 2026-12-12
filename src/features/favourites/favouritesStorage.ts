import AsyncStorage from '@react-native-async-storage/async-storage';
import { Team } from '../teams/types';

const KEY = 'scoreline.favourites';

// Favourites are not secret, so AsyncStorage is fine here
// (tokens are NOT stored here; see features/auth/tokenStorage.ts).
export async function saveFavourites(items: Team[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}

export async function loadFavourites(): Promise<Team[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw) as Team[];
  } catch {
    return []; // corrupted data: start empty instead of crashing
  }
}
