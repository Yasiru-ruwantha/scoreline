// DummyJSON authentication calls (https://dummyjson.com/docs/auth).
const BASE_URL = 'https://dummyjson.com';

export type User = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
};

type LoginResponse = User & { accessToken: string };

// Throws an Error with DummyJSON's own message (e.g. "Invalid credentials").
async function parse<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message ?? `Request failed with status ${response.status}`);
  }
  return data as T;
}

export async function loginRequest(
  username: string,
  password: string,
): Promise<{ token: string; user: User }> {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // A long expiry so the saved session survives restarts during marking.
    body: JSON.stringify({ username, password, expiresInMins: 1440 }),
  });
  const { accessToken, ...user } = await parse<LoginResponse>(response);
  return { token: accessToken, user };
}

// Uses the stored token to fetch the current user; fails if the token is invalid.
export async function getCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parse<User>(response);
}

export type RegisterInput = {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
};

// DummyJSON does not really save new users, so registration is SIMULATED:
// the call succeeds but the new account cannot be used to log in.
export async function registerRequest(input: RegisterInput): Promise<void> {
  const response = await fetch(`${BASE_URL}/users/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  await parse<unknown>(response);
}
