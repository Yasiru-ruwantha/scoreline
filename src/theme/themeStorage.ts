import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from './themeSlice';

const KEY = 'scoreline.theme';

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(KEY, mode);
}

// Anything other than 'dark' (including nothing saved yet) means light.
export async function loadThemeMode(): Promise<ThemeMode> {
  return (await AsyncStorage.getItem(KEY)) === 'dark' ? 'dark' : 'light';
}
