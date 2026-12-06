# System Architecture

[← Back to index](DOCUMENTATION_INDEX.md) · Previous: [Project Overview](PROJECT_OVERVIEW.md) · Next: [Code Structure](CODE_STRUCTURE.md)

## The big picture

Scoreline is a small, single-purpose app. It has **no backend of its own** and **no global state library**. The phone talks directly to one public API, and each screen keeps its own state with React hooks.

```mermaid
flowchart LR
    User([User]) --> App["App.tsx<br/>NavigationContainer + Stack"]
    App --> List["TeamListScreen"]
    App --> Detail["TeamDetailScreen"]
    List --> API["src/api/sportsApi.ts"]
    API --> SDB[("TheSportsDB<br/>public API")]
    List --> Comps["Components<br/>SearchBar, FilterChips,<br/>TeamCard, EmptyState"]
    List --> Hook["useDebounce hook"]
    List -- "tap a team" --> Detail
```

## Layers

The code is split into layers. Each layer has one job and only talks to the layer beneath it.

| Layer | Folder / file | Job |
|---|---|---|
| Entry point | `index.js` | Registers the app with React Native |
| App shell | `App.tsx` | Sets up navigation and the status bar |
| Screens | `src/screens/` | Own the state and decide what to show |
| Components | `src/components/` | Draw one piece of UI from the props they are given |
| Hooks | `src/hooks/` | Reusable logic (`useDebounce`) |
| API | `src/api/sportsApi.ts` | The only code that calls the network |
| Types | `src/types/`, `src/navigation/types.ts` | TypeScript shapes for data and routes |

**Why this matters:** if the API changes, only `sportsApi.ts` needs to change. If a button needs restyling, only one component changes.

## Runtime flow: loading and searching teams

`TeamListScreen` is where most of the logic lives. This is what happens from first launch to a search.

```mermaid
sequenceDiagram
    participant U as User
    participant S as TeamListScreen
    participant D as useDebounce
    participant A as sportsApi
    participant T as TheSportsDB

    S->>A: getDefaultTeams() (on first render)
    A->>T: 4 league requests in parallel
    T-->>A: team lists
    A-->>S: one combined list
    S->>S: show list and sport chips
    U->>S: types "ars"
    S->>D: query changes on every key
    Note over D: waits 400 ms of silence
    D-->>S: debouncedQuery = "ars"
    S->>A: searchTeams("ars")
    A->>T: searchteams.php?t=ars
    T-->>A: matching teams or null
    A-->>S: array (empty if null)
    S->>S: update list, chips and empty state
```

Key points from the code in `src/screens/TeamListScreen.tsx`:

- `query` changes on every keystroke so the text box stays responsive.
- `debouncedQuery = useDebounce(query.trim(), DEBOUNCE_MS)` (with `DEBOUNCE_MS = 400`) changes only after typing pauses.
- A single `useEffect` runs whenever `debouncedQuery` or `retryCount` changes. If `debouncedQuery` is empty it calls `getDefaultTeams()`, otherwise `searchTeams(debouncedQuery)`.
- Inside that effect, a `cancelled` flag stops an old, slow response from overwriting newer results.

The search behaviour is explained in more detail in [Smart Search](SMART_SEARCH.md).

## Screen states

The list area shows exactly one of four things at a time:

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Results: request succeeded, teams found
    Loading --> Empty: request succeeded, no teams
    Loading --> Error: request failed
    Error --> Loading: Retry pressed
    Results --> Loading: search text changes
    Empty --> Loading: search text changes
    Empty --> Results: filter cleared or search cleared
```

| State | What is shown | Where in code |
|---|---|---|
| Loading | Spinner | `loading` is `true` |
| Error | Message and **Retry** button | `error` is not `null` |
| Results | `FlatList` of `TeamCard` | `visibleTeams` has items |
| Empty | `EmptyState` component | `FlatList` `ListEmptyComponent` |

The search bar is always on screen, even while loading, so the keyboard does not close mid-typing.

## Navigation

Navigation is a two-screen stack defined in `App.tsx`:

```mermaid
flowchart LR
    TL["TeamList<br/>(title: Scoreline)"] -- "navigate('TeamDetail', { team })" --> TD["TeamDetail<br/>(title: team name)"]
    TD -- "back button" --> TL
```

The whole `Team` object is passed to the detail screen as a route parameter, so the detail screen makes **no API request** of its own. The allowed routes and their parameters are typed in `src/navigation/types.ts` as `RootStackParamList`.

## Data flow rules

- **Data flows down** through props: the screen passes `teams`, `sports` and callbacks to components.
- **Events flow up** through callbacks such as `onChangeText`, `onSelect` and `onPress`.
- **State is local.** `TeamListScreen` owns `teams`, `loading`, `error`, `retryCount`, `query` and `selectedSport`. `TeamDetailScreen` has no state of its own.
- **Nothing is persisted.** Closing the app discards the search text and filters. There is no local storage.

## What the architecture does not include

| Not present | Consequence |
|---|---|
| Backend or auth server | No login, no user accounts |
| Redux or Context | State is not shared between screens except through route params |
| Local storage (AsyncStorage, Keychain) | Nothing survives an app restart |
| Caching layer | Every search and every launch makes new network requests |
