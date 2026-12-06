# UI Components

[← Back to index](DOCUMENTATION_INDEX.md) · Related: [Code Structure](CODE_STRUCTURE.md), [Smart Search](SMART_SEARCH.md), [Navigation Flow](NAVIGATION_FLOW.md)

## Overview

The UI is built from four reusable components and two screens. Components are **presentational**: they draw what their props tell them and hold no business logic. The screens own state and decide what to show.

```mermaid
flowchart TD
    TLS["TeamListScreen"] --> SB["SearchBar"]
    TLS --> FC["FilterChips"]
    TLS --> FL["FlatList"]
    FL --> TC["TeamCard (one per team)"]
    FL --> ES["EmptyState (when list is empty)"]
    TDS["TeamDetailScreen"]
```

Styling uses React Native's `StyleSheet.create` in each file. There is no shared theme or design-token file.

## Components

### `SearchBar` (`src/components/SearchBar.tsx`)

| Prop | Type | Purpose |
|---|---|---|
| `value` | `string` | Current text |
| `onChangeText` | `(text: string) => void` | Called on every keystroke and by the clear button |

- A `TextInput` with the placeholder "Search teams...", `autoCapitalize="none"`, `autoCorrect={false}` and `returnKeyType="search"`.
- A **✕** `Pressable` appears only when `value.length > 0`. It calls `onChangeText('')` and has `accessibilityLabel="Clear search"`.
- It is a *controlled* input: the parent owns the text.

### `FilterChips` (`src/components/FilterChips.tsx`)

| Prop | Type | Purpose |
|---|---|---|
| `sports` | `string[]` | One chip per entry |
| `selected` | `string \| null` | Active sport, or `null` for "All" |
| `onSelect` | `(sport: string \| null) => void` | Called when a chip is tapped |

- Renders an **All** chip first, then `sports.map(...)`.
- Contains a small internal `Chip` component. The active chip uses `styles.chipActive` (dark background, white text).
- The `ScrollView` has `horizontal` and `keyboardShouldPersistTaps="handled"`, so tapping a chip works while the keyboard is open.
- `flexGrow: 0` on the scroll view stops it stretching to fill the screen height.

### `TeamCard` (`src/components/TeamCard.tsx`)

| Prop | Type | Purpose |
|---|---|---|
| `team` | `Team` | The team to show |
| `onPress` | `(team: Team) => void` | Called with the team when tapped |

- A `Pressable` row: badge on the left; name, league and country on the right.
- Dims to 70% opacity while pressed (`styles.cardPressed`).
- If `team.strBadge` is `null`, a grey placeholder keeps the layout steady.
- Accessibility: `accessibilityRole="button"` and a label such as `"Arsenal, English Premier League"`.

### `EmptyState` (`src/components/EmptyState.tsx`)

| Prop | Type | Purpose |
|---|---|---|
| `title` | `string` | Heading |
| `message` | `string` | Explanation |
| `actionLabel` | `string` (optional) | Button text |
| `onAction` | `() => void` (optional) | Button handler |

- Shows a 🔍 emoji (so no icon library is needed), the title, the message and, **only if both** `actionLabel` and `onAction` are given, a `Button`.

## Screens

### `TeamListScreen` (`src/screens/TeamListScreen.tsx`)

The main screen. It renders `SearchBar`, then `FilterChips` (when useful), then one of: spinner, error with Retry, or the `FlatList`.

`FlatList` details:

| Prop | Value | Why |
|---|---|---|
| `data` | `visibleTeams` | The filtered list |
| `keyExtractor` | `team => team.idTeam` | A stable key per row lets React update efficiently |
| `renderItem` | a `TeamCard` | One card per team |
| `ListEmptyComponent` | `emptyState` | Shown when `data` is empty |
| `keyboardShouldPersistTaps` | `"handled"` | A tap on a card works while the keyboard is open |

### `TeamDetailScreen` (`src/screens/TeamDetailScreen.tsx`)

Reads `route.params.team` and shows, inside a `ScrollView`:

1. Badge image (140 × 140), or a grey circle placeholder
2. Team name
3. `strSport · strLeague`
4. A **Country** row, and a **Stadium** row only if `strStadium` is not `null`
5. An **About** heading and the description, or `"No description available."` if `strDescriptionEN` is `null`

It has no state and makes no network requests.

## Shared conventions

| Convention | Where |
|---|---|
| Light grey screen background `#f3f4f6` | `contentStyle` in `App.tsx` |
| White cards and chips, dark text `#111827`, muted text `#6b7280` | Component `StyleSheet`s |
| Missing images get a placeholder, not a crash | `TeamCard`, `TeamDetailScreen` |
| `Pressable` with accessibility props for tappable items | `TeamCard`, `FilterChips`, `SearchBar` clear button |

The colours are repeated as literal values in each file rather than defined once.

## Not implemented

- Dark-mode styling (only the **status bar** style follows the system colour scheme; component colours are fixed)
- Pull-to-refresh
- Image loading or error placeholders (a broken badge URL shows nothing)
- Tablet or landscape layouts
- Automated UI tests for these components
