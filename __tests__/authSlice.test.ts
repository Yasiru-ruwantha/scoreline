import { configureStore } from '@reduxjs/toolkit';
import authReducer, { login, logout, restoreSession } from '../src/features/auth/authSlice';
import * as authApi from '../src/features/auth/authApi';
import { loadToken } from '../src/features/auth/tokenStorage';

jest.mock('../src/features/auth/authApi');
const api = authApi as jest.Mocked<typeof authApi>;

const user = { id: 1, username: 'emilys', email: 'e@x.com', firstName: 'Emily', lastName: 'J', image: '' };
const makeStore = () => configureStore({ reducer: { auth: authReducer } });

describe('auth flow (token in Keychain)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('login stores the token securely and signs the user in', async () => {
    api.loginRequest.mockResolvedValue({ token: 'abc123', user });
    const store = makeStore();

    await store.dispatch(login({ username: 'emilys', password: 'emilyspass' }));

    expect(store.getState().auth.status).toBe('signedIn');
    expect(store.getState().auth.user?.firstName).toBe('Emily');
    expect(await loadToken()).toBe('abc123');
  });

  it('a failed login keeps the user signed out and shows the server message', async () => {
    api.loginRequest.mockRejectedValue(new Error('Invalid credentials'));
    const store = makeStore();

    await store.dispatch(login({ username: 'x', password: 'y' }));

    expect(store.getState().auth.status).not.toBe('signedIn');
    expect(store.getState().auth.error).toBe('Invalid credentials');
  });

  it('logout clears the stored token and the session', async () => {
    api.loginRequest.mockResolvedValue({ token: 'abc123', user });
    const store = makeStore();
    await store.dispatch(login({ username: 'emilys', password: 'emilyspass' }));

    await store.dispatch(logout());

    expect(store.getState().auth.status).toBe('signedOut');
    expect(store.getState().auth.user).toBeNull();
    expect(await loadToken()).toBeNull();
  });

  it('restoreSession signs out when there is no saved token', async () => {
    const store = makeStore();
    await store.dispatch(restoreSession());
    expect(store.getState().auth.status).toBe('signedOut');
  });
});
