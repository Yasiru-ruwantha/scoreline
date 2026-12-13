import { PayloadAction, createSlice } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark';

const initialState: { mode: ThemeMode } = { mode: 'light' };

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
    // Used once at start-up to apply what was saved on the device.
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
});

export const { toggleTheme, setThemeMode } = themeSlice.actions;
export default themeSlice.reducer;
