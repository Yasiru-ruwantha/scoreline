import { SearchTeamsResponse, Team } from '../types';

// "123" is TheSportsDB's free public test key (the old key "3" was disabled).
const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123';

// TheSportsDB's free key allows only ~30 requests per minute. Going over it
// returns HTTP 429, which the screens show as a specific "wait a moment" message.
export const RATE_LIMITED = 'RATE_LIMITED';

function assertOk(response: Response) {
  if (response.status === 429) {
    throw new Error(RATE_LIMITED);
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
}

// Search teams by name. Always resolves to an array:
// an empty array means "no matches", and errors are thrown to the caller.
export async function searchTeams(query: string): Promise<Team[]> {
  const url = `${BASE_URL}/searchteams.php?t=${encodeURIComponent(query)}`;

  const response = await fetch(url);

  // fetch only rejects on network failure; HTTP errors (404, 500...) must be checked by hand.
  assertOk(response);

  const data: SearchTeamsResponse = await response.json();

  // The API sends { teams: null } for no results, so normalise it to [].
  return data.teams ?? [];
}

// List every team in a league (the free key returns up to 10).
// Used for the default list shown before the user searches.
export async function getLeagueTeams(league: string): Promise<Team[]> {
  const url = `${BASE_URL}/search_all_teams.php?l=${encodeURIComponent(league)}`;

  const response = await fetch(url);
  assertOk(response);

  const data: SearchTeamsResponse = await response.json();
  return data.teams ?? [];
}

// Leagues shown before the user searches. Each belongs to a different sport,
// which gives the filter chips something meaningful to filter on.
// (NFL was tried but the free key returns an error for it.)
export const DEFAULT_LEAGUES = [
  'English Premier League', // Soccer
  'NBA', // Basketball
  'Indian Premier League', // Cricket
  'Super Rugby', // Rugby
];

// Load all default leagues at the same time and join them into one list.
// Promise.all starts every request together, so it takes about as long as one.
// If any single request fails, the whole call rejects.
export async function getDefaultTeams(): Promise<Team[]> {
  const lists = await Promise.all(DEFAULT_LEAGUES.map(getLeagueTeams));
  return lists.flat();
}

// Look up ONE team by its id (used by the Details screen, which only
// receives an id). Returns null when the id does not exist.
export async function getTeamById(id: string): Promise<Team | null> {
  const url = `${BASE_URL}/lookupteam.php?id=${encodeURIComponent(id)}`;

  const response = await fetch(url);
  assertOk(response);

  const data: SearchTeamsResponse = await response.json();
  return data.teams?.[0] ?? null;
}
