import { makeStore } from '../src/app/store';
import { toggleTheme } from '../src/theme/themeSlice';
import { loadThemeMode } from '../src/theme/themeStorage';

describe('theme', () => {
  it('starts in light mode', async () => {
    expect(makeStore().getState().theme.mode).toBe('light');
    expect(await loadThemeMode()).toBe('light');
  });

  it('toggles and saves the choice for the next start', async () => {
    const store = makeStore();

    store.dispatch(toggleTheme());
    expect(store.getState().theme.mode).toBe('dark');
    expect(await loadThemeMode()).toBe('dark');

    store.dispatch(toggleTheme());
    expect(await loadThemeMode()).toBe('light');
  });
});
