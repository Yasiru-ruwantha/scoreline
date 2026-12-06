# API Integration

[← Back to index](DOCUMENTATION_INDEX.md) · Related: [System Architecture](SYSTEM_ARCHITECTURE.md), [Smart Search](SMART_SEARCH.md)

## The data source

Scoreline uses **TheSportsDB**, a free public sports database. All network code lives in one file: `src/api/sportsApi.ts`. No other file calls `fetch`.

| Item | Value |
|---|---|
| Base URL | `https://www.thesportsdb.com/api/v1/json/123` |
| API key | `123`, TheSportsDB's public test key. It is part of the URL and is not a secret. |
| Auth headers | None |
| Library | The built-in `fetch`, no extra HTTP library |

> **History:** an earlier test key, `3`, is now disabled by the API ("The old '3' Free Sports API key is permanently disabled"). The code uses `123`.

## Endpoints used

| Function | Endpoint | Purpose |
|---|---|---|
| `searchTeams(query)` | `GET /searchteams.php?t={query}` | Find teams whose **name** matches the search text |
| `getLeagueTeams(league)` | `GET /search_all_teams.php?l={league}` | List the teams in one league |
| `getDefaultTeams()` | calls `getLeagueTeams` once per league in `DEFAULT_LEAGUES` | Build the list shown before any search |

All three return `Promise<Team[]>`.

### Default leagues

```ts
export const DEFAULT_LEAGUES = [
  'English Premier League', // Soccer
  'NBA', // Basketball
  'Indian Premier League', // Cricket
  'Super Rugby', // Rugby
];
```

Each league is a different sport so the [filter chips](SMART_SEARCH.md) have something to filter. An NFL league was tried, but the free key returned an error for it, so it was left out.

## The code

### Search by name

```ts
export async function searchTeams(query: string): Promise<Team[]> {
  const url = `${BASE_URL}/searchteams.php?t=${encodeURIComponent(query)}`;

  const response = await fetch(url);

  // fetch only rejects on network failure; HTTP errors (404, 500...) must be checked by hand.
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data: SearchTeamsResponse = await response.json();

  // The API sends { teams: null } for no results, so normalise it to [].
  return data.teams ?? [];
}
```

### Loading all default leagues

```ts
export async function getDefaultTeams(): Promise<Team[]> {
  const lists = await Promise.all(DEFAULT_LEAGUES.map(getLeagueTeams));
  return lists.flat();
}
```

## Design points

**1. `encodeURIComponent`.** It makes user text safe inside a URL, so "Man City" becomes `Man%20City` and cannot break the query string.

**2. `response.ok` check.** `fetch` only fails (rejects) when the network itself fails. An HTTP error such as 500 still "succeeds", so the code throws its own `Error` for non-OK responses. This is what lets the screen show the error state.

**3. `null` becomes `[]`.** When nothing matches, the API sends `{"teams": null}` instead of an empty list. `data.teams ?? []` means callers always receive an array and never need to check for `null`. An empty array is what drives the empty state.

**4. `Promise.all` for the default list.** The four league requests start together, so loading takes roughly as long as the slowest one, not the sum of all four. `lists.flat()` joins the four arrays into one.

## Error handling

Errors are **thrown** by `sportsApi.ts` and **caught** by the screen:

```mermaid
flowchart LR
    F["fetch()"] -- "network failure" --> X["rejects"]
    F -- "HTTP status not OK" --> T["throw new Error(...)"]
    F -- "OK" --> J["response.json()"]
    X --> C["TeamListScreen catch block"]
    T --> C
    C --> E["setError(message)<br/>shows Retry"]
    J --> R["return data.teams ?? []"]
```

`TeamListScreen` shows one fixed message for every failure: *"Could not load teams. Check your connection and try again."* It does not distinguish between no internet, a server error and a bad response.

## Limitations of the API integration

| Limitation | Effect |
|---|---|
| Free key returns at most 10 teams per league | The default list has up to 40 teams |
| `searchteams.php` matches team **name** only | Searching "premier" does not find Premier League teams |
| All-or-nothing default load | If any one of the four league requests fails, `Promise.all` rejects and the whole default list shows the error state |
| Requests are not aborted | When the search text changes, the old request keeps running; its result is ignored (see [Smart Search](SMART_SEARCH.md)) |
| No caching | Every launch and every search makes new requests |
| No automated tests for the API layer | Behaviour was checked by hand against the live API |
| Public key in source | Acceptable for TheSportsDB's public test key, but a private key should never be committed |
