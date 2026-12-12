import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  RegisterInput,
  User,
  getCurrentUser,
  loginRequest,
  registerRequest,
} from './authApi';
import { clearToken, loadToken, saveToken } from './tokenStorage';

// 'loading' = still checking for a saved session at start-up.
type AuthState = {
  status: 'loading' | 'signedOut' | 'signedIn';
  user: User | null;
  error: string | null;
};

const initialState: AuthState = { status: 'loading', user: null, error: null };

const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

// App start: if a token is in the Keychain, ask the server who it belongs to.
export const restoreSession = createAsyncThunk('auth/restore', async () => {
  const token = await loadToken();
  if (!token) {
    return null;
  }
  try {
    return await getCurrentUser(token);
  } catch {
    await clearToken(); // expired or invalid token: drop it
    return null;
  }
});

export const login = createAsyncThunk(
  'auth/login',
  async (args: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const { token, user } = await loginRequest(args.username, args.password);
      await saveToken(token);
      return user;
    } catch (e) {
      return rejectWithValue(messageOf(e));
    }
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (input: RegisterInput, { rejectWithValue }) => {
    try {
      await registerRequest(input);
    } catch (e) {
      return rejectWithValue(messageOf(e));
    }
  },
);

// Logout clears the stored token and the session in Redux.
export const logout = createAsyncThunk('auth/logout', async () => {
  await clearToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'signedIn' : 'signedOut';
      })
      .addCase(restoreSession.rejected, state => {
        state.status = 'signedOut';
      })
      .addCase(login.pending, state => {
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'signedIn';
      })
      .addCase(login.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Login failed';
      })
      .addCase(register.pending, state => {
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Registration failed';
      })
      .addCase(logout.fulfilled, state => {
        state.user = null;
        state.status = 'signedOut';
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
