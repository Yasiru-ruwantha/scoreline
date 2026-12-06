# State Management

[← Back to index](DOCUMENTATION_INDEX.md) · Related: [Smart Search](SMART_SEARCH.md), [System Architecture](SYSTEM_ARCHITECTURE.md)

## Summary

Scoreline uses **local component state only**, with React's built-in hooks. There is **no Redux, no Context and no other global store**. This is enough because only one screen, `TeamListScreen`, has changing data, and the detail screen receives what it needs through navigation params.

| Approach | Used? |
|---|---|
| `useState` | Yes |
| `useEffect` | Yes |
| `useMemo` | Yes |
| Custom hook (`useDebounce`) | Yes |
| Redux / Redux Toolkit | **No** |
| React Context | **No** |
| Persistent storage (AsyncStorage etc.) | **No** |

## State in `TeamListScreen`

All of it is in `src/screens/TeamListScreen.tsx`.

| Variable | Type | Meaning |
|---|---|---|
| `teams` | `Team[]` | The latest results from the API (before sport filtering) |
| `loading` | `boolean` | A request is in progress. Starts as `true`. |
| `error` | `string \| null` | An error message, or `null` when there is none |
| `retryCount` | `number` | A counter used only to re-run the load effect |
| `query` | `string` | What is in the search box right now (changes on every keystroke) |
| `selectedSport` | `string \| null` | The chosen chip, or `null` for "All" |

```tsx
const [teams, setTeams] = useState<Team[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
// Bumping this number re-runs the effect, which is how Retry works.
const [retryCount, setRetryCount] = useState(0);

const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query.trim(), DEBOUNCE_MS);

// null means "All"; otherwise the sport whose chip is selected.
const [selectedSport, setSelectedSport] = useState<string | null>(null);
```

### Derived values (not stored)

Some values are **calculated** from state on each render instead of being stored. This avoids two copies of the same information getting out of sync.

| Value | Calculated from | Meaning |
|---|---|---|
| `debouncedQuery` | `query` | The search text after a 400 ms pause |
| `sports` | `teams` | Unique sports in the current results (chip options) |
| `activeSport` | `selectedSport`, `sports` | The selected sport, or `null` if it no longer exists in the results |
| `visibleTeams` | `teams`, `activeSport` | The list actually displayed |
| `emptyState` | `debouncedQuery`, `activeSport` | Which "no results" message to show |

```tsx
const sports = useMemo(
  () => [...new Set(teams.map(team => team.strSport))],
  [teams],
);

const activeSport =
  selectedSport && sports.includes(selectedSport) ? selectedSport : null;

const visibleTeams = useMemo(
  () =>
    activeSport ? teams.filter(t => t.strSport === activeSport) : teams,
  [teams, activeSport],
);
```

`useMemo` only recalculates when its dependency list changes. Here it avoids rebuilding the sport list and the filtered list on unrelated re-renders.

## State dependencies

```mermaid
flowchart TD
    query["query<br/>(useState)"] --> deb["debouncedQuery<br/>(useDebounce, 400 ms)"]
    deb --> eff["load effect"]
    retry["retryCount<br/>(useState)"] --> eff
    eff --> teams["teams, loading, error<br/>(useState)"]
    teams --> sports["sports<br/>(useMemo)"]
    sports --> active["activeSport"]
    sel["selectedSport<br/>(useState)"] --> active
    teams --> visible["visibleTeams<br/>(useMemo)"]
    active --> visible
    deb --> empty["emptyState message"]
    active --> empty
```

## The load effect

```tsx
useEffect(() => {
  let cancelled = false;

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const result = debouncedQuery
        ? await searchTeams(debouncedQuery)
        : await getDefaultTeams();
      if (!cancelled) {
        setTeams(result);
      }
    } catch {
      if (!cancelled) {
        setError('Could not load teams. Check your connection and try again.');
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  load();
  return () => {
    cancelled = true;
  };
}, [debouncedQuery, retryCount]);
```

- **Dependencies** `[debouncedQuery, retryCount]`: the effect runs on first render, when the debounced text changes, and when Retry is pressed.
- **`try / catch / finally`**: `finally` turns the spinner off on both success and failure.
- **`cancelled`**: the cleanup function sets it to `true` when the dependencies change, so a late response from an old request is ignored. Details in [Smart Search](SMART_SEARCH.md).

## Retry without a second code path

An earlier version had a separate `loadTeams` function used by both the effect and the Retry button. It was replaced by `retryCount`. Pressing Retry runs `setRetryCount(c => c + 1)`, which changes a dependency and re-runs the **same** effect. This keeps one loading path, and the stale-response guard covers retries automatically.

## Resetting the filter when the sport disappears

`selectedSport` is not cleared when new results arrive. Instead `activeSport` checks whether the chosen sport is still present:

- Select "Basketball", then search "arsenal" (soccer only) → `activeSport` becomes `null` and the list is not wrongly filtered.
- The stored `selectedSport` is still `"Basketball"`. If a later result set contains basketball again, that filter applies again.

This second point is a side effect of the approach. It was not designed as a feature, and it has not been tested by hand yet.

## What is not stored

| Data | Where it lives | Survives app restart? |
|---|---|---|
| Search text, selected chip, results | `useState` in `TeamListScreen` | No |
| The team on the detail screen | Navigation route params | No |
| Favourites | Not implemented | n/a |
| Login or tokens | Not implemented | n/a |

## Why no Redux?

For this app's size it would add files and concepts without removing a problem: one screen owns the changing data, and the other screen gets a plain object through navigation. Redux or Context would become worthwhile if features such as favourites needed to share state across several screens. See [Limitations](DOCUMENTATION_INDEX.md) (planned).
