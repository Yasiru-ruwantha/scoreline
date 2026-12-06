# Smart Search

[← Back to index](DOCUMENTATION_INDEX.md) · Related: [State Management](STATE_MANAGEMENT.md), [API Integration](API_INTEGRATION.md), [UI Components](UI_COMPONENTS.md)

Smart Search is the assignment twist for index number 234164 (second-last digit **6**). It has three parts, all **implemented**:

| Part | Status | Main files |
|---|---|---|
| Debounced search | Implemented | `src/hooks/useDebounce.ts`, `src/screens/TeamListScreen.tsx` |
| Filter chips | Implemented | `src/components/FilterChips.tsx`, `src/screens/TeamListScreen.tsx` |
| Clear empty state | Implemented | `src/components/EmptyState.tsx`, `src/screens/TeamListScreen.tsx` |

```mermaid
flowchart LR
    A["User types"] --> B["query<br/>(every keystroke)"]
    B --> C["useDebounce<br/>wait 400 ms"]
    C --> D["debouncedQuery"]
    D --> E{"empty?"}
    E -- "yes" --> F["getDefaultTeams()"]
    E -- "no" --> G["searchTeams(debouncedQuery)"]
    F --> H["teams"]
    G --> H
    H --> I["sports → chips"]
    H --> J["filter by chip → visibleTeams"]
    J --> K{"any teams?"}
    K -- "yes" --> L["FlatList of TeamCard"]
    K -- "no" --> M["EmptyState"]
```

## 1. Debounced search

### The problem

Calling the API on every keystroke would send seven requests for "arsenal" and flicker the list. Slow replies could also arrive out of order.

### The solution

**Debouncing** waits until the user stops typing before acting. Each keystroke starts a 400 ms timer and cancels the previous one, so only the final pause lets a timer finish.

```ts
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    // Cleanup runs before the next effect: it cancels the previous timer,
    // so only the last keystroke's timer ever finishes.
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
```

### Two values: responsive input, quiet API

```tsx
const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query.trim(), DEBOUNCE_MS);
```

| Value | Changes | Used for |
|---|---|---|
| `query` | On every keystroke | The text box, so typing feels instant |
| `debouncedQuery` | 400 ms after typing stops | Triggering the API call and choosing the empty-state text |

`DEBOUNCE_MS` is `400`. `query.trim()` means spaces-only text counts as empty, which loads the default list.

### Behaviour over time

```mermaid
sequenceDiagram
    participant U as User
    participant H as useDebounce
    participant S as TeamListScreen
    U->>H: "a"
    Note over H: timer 1 starts
    U->>H: "ar" (before 400 ms)
    Note over H: timer 1 cancelled, timer 2 starts
    U->>H: "ars" (before 400 ms)
    Note over H: timer 2 cancelled, timer 3 starts
    Note over H: 400 ms of silence
    H->>S: debouncedQuery = "ars"
    S->>S: one API request
```

## 2. Stale-response guard

Debouncing reduces requests but does not stop two from overlapping. A request for "ars" might still be in flight when the user pauses on "arsenal". If the slow "ars" reply arrived last, it would overwrite the correct results.

The load effect guards against this:

```tsx
useEffect(() => {
  // Stale-response guard: the cleanup below flips this to true when the
  // query changes, so an old, slow request can't overwrite newer results.
  let cancelled = false;
  ...
  return () => {
    cancelled = true;
  };
}, [debouncedQuery, retryCount]);
```

When `debouncedQuery` changes, React runs the old effect's cleanup first, which sets that run's own `cancelled` to `true`. When the old request finishes, `if (!cancelled)` stops it from calling `setTeams`, `setError` or `setLoading`.

> **Note:** this *ignores* the old response; it does **not** cancel the network request itself. The old request still runs to completion. The code does not use `AbortController`.

## 3. Filter chips

### Chip options come from the data

```tsx
const sports = useMemo(
  () => [...new Set(teams.map(team => team.strSport))],
  [teams],
);
```

`Set` removes duplicates, so the chips show exactly the sports present in the current results. Nothing is hardcoded. After a search for "arsenal" there is only one sport, so there are no chips.

### Chips are shown only when useful

```tsx
{!loading && !error && sports.length > 1 && (
  <FilterChips
    sports={sports}
    selected={activeSport}
    onSelect={setSelectedSport}
  />
)}
```

The chips are hidden while loading, on error, and when there is only one sport to choose from.

### Filtering happens on the device

```tsx
const visibleTeams = useMemo(
  () =>
    activeSport ? teams.filter(t => t.strSport === activeSport) : teams,
  [teams, activeSport],
);
```

Choosing a chip does **not** call the API. It filters the `teams` already in memory, so it is instant and works together with the search text.

### A chip that no longer exists

```tsx
const activeSport =
  selectedSport && sports.includes(selectedSport) ? selectedSport : null;
```

If a new search removes the selected sport from the results, `activeSport` falls back to `null` ("All"). Otherwise the list would be filtered by a chip the user cannot see.

### Chip UI

`FilterChips` renders an **All** chip plus one chip per sport in a horizontal `ScrollView`. The active chip is dark with white text (`#111827`); the others are white. Each chip is a `Pressable` with `accessibilityRole="button"` and `accessibilityState={{ selected: active }}`.

## 4. Empty state

When there is nothing to show, the message depends on **why**:

| Situation | Title | Button | Action |
|---|---|---|---|
| `debouncedQuery` is not empty | `No teams found for "<text>"` | Clear search | `setQuery('')` |
| No search text, a sport chip is active | `No <sport> teams here` | Show all | `setSelectedSport(null)` |
| Neither | `No teams available` | none | none |

Search takes priority because clearing it is the first thing worth trying. The message uses `debouncedQuery`, not `query`, so the text does not flicker while the user is still typing.

The `EmptyState` is passed to the list through `FlatList`'s built-in `ListEmptyComponent` prop, which only renders when the data is empty. The search bar and chips stay on screen.

```tsx
<FlatList
  data={visibleTeams}
  ...
  ListEmptyComponent={emptyState}
/>
```

## Loading and error interaction

- The search bar is always rendered, so the keyboard stays open while results reload.
- Every new search sets `loading` to `true`, which replaces the list (and hides the chips) with a spinner until the response arrives.
- A failed request shows an error message and a **Retry** button instead of the list.

## Verification status

| Behaviour | Verified how |
|---|---|
| Code compiles and passes lint | `npx tsc --noEmit` and `npx eslint` ran clean during development |
| API returns `{"teams": null}` for no match | Checked against the live API with `curl` |
| Debounce timing, chips, empty-state buttons on a device | **Needs manual confirmation on the emulator.** No automated tests cover these features. |

The one existing automated test only checks that `<App />` renders. See `TESTING.md` (planned, batch 3).

## Known limitations

- `searchteams.php` matches **team names** only. Searching a league or country returns nothing.
- Searching never combines with the default league list. Any non-empty search replaces it.
- A selected chip survives a search that removes it (see [State Management](STATE_MANAGEMENT.md)); it reapplies if the sport returns.
- While loading, the list is replaced by a spinner, so results briefly disappear on every search.
- No search history, suggestions or "recent searches".
