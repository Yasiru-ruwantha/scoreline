# Navigation Flow

[← Back to index](DOCUMENTATION_INDEX.md) · Related: [System Architecture](SYSTEM_ARCHITECTURE.md), [UI Components](UI_COMPONENTS.md)

## Overview

Scoreline has **two screens** in a single **native stack**. A stack works like a pile of cards: opening a screen puts a card on top, and going back removes it.

```mermaid
flowchart LR
    TL["TeamList<br/>header: Scoreline"] -- "tap a TeamCard" --> TD["TeamDetail<br/>header: team name"]
    TD -- "header back arrow or Android back button" --> TL
```

| Screen name | Component | Params | Header title |
|---|---|---|---|
| `TeamList` | `src/screens/TeamListScreen.tsx` | none (`undefined`) | `Scoreline` |
| `TeamDetail` | `src/screens/TeamDetailScreen.tsx` | `{ team: Team }` | the team's name (`team.strTeam`) |

`TeamList` is the initial screen (`initialRouteName="TeamList"`).

## Libraries

| Package | Role |
|---|---|
| `@react-navigation/native` | Core: `NavigationContainer`, which holds navigation state |
| `@react-navigation/native-stack` | `createNativeStackNavigator`, the stack and its header |
| `react-native-screens` | Native module that backs the stack. Adding it required a native rebuild (`npm run android`). |
| `react-native-safe-area-context` | Safe-area handling; required by React Navigation |

## How it is set up (`App.tsx`)

```tsx
const Stack = createNativeStackNavigator<RootStackParamList>();
```

```tsx
<NavigationContainer>
  <Stack.Navigator
    initialRouteName="TeamList"
    screenOptions={{ contentStyle: { backgroundColor: '#f3f4f6' } }}>
    <Stack.Screen
      name="TeamList"
      component={TeamListScreen}
      options={{ title: 'Scoreline' }}
    />
    <Stack.Screen
      name="TeamDetail"
      component={TeamDetailScreen}
      options={({ route }) => ({ title: route.params.team.strTeam })}
    />
  </Stack.Navigator>
</NavigationContainer>
```

- `options` on `TeamDetail` is a **function** so the header title can depend on the team passed in.
- `contentStyle` gives both screens the same light grey background.

## Typed routes (`src/navigation/types.ts`)

```ts
export type RootStackParamList = {
  TeamList: undefined;
  TeamDetail: { team: Team };
};
```

This type is passed to `createNativeStackNavigator<RootStackParamList>()` and to each screen's props. The effect is that TypeScript rejects `navigation.navigate('TeamDetail')` without a `team`, and rejects misspelled screen names.

## Moving from the list to the detail screen

`TeamListScreen` receives `navigation` as a prop:

```tsx
type Props = NativeStackScreenProps<RootStackParamList, 'TeamList'>;

function TeamListScreen({ navigation }: Props) {
```

and passes a handler to each card:

```tsx
<TeamCard
  team={item}
  onPress={team => navigation.navigate('TeamDetail', { team })}
/>
```

`TeamCard` is a `Pressable` that calls `onPress(team)` when tapped. The detail screen then reads the team:

```tsx
function TeamDetailScreen({ route }: Props) {
  const { team } = route.params;
```

## Why the whole `team` is passed, not an ID

The list already holds every field the detail screen shows. Passing the object means:

- no second API request,
- no loading or error state on the detail screen,
- the detail screen works even if the user is offline after the list has loaded.

The trade-off is that the detail screen shows exactly what the list had. It cannot show fields the list did not request. See [Design Decisions](DOCUMENTATION_INDEX.md) (planned).

## State when going back

When the user returns from `TeamDetail`, `TeamList` is still mounted underneath the stack, so its state is kept: the search text, the selected chip and the results are all still there. This is standard React Navigation stack behaviour, and the app has no code to achieve it. **Status: expected from the library's documented behaviour, not yet verified by hand in this app.** Check it on the emulator: search, open a team, press back.

## Not implemented

- Tab navigation, drawers or deep links
- A login screen or any route guarding (there is no authentication)
- A favourites screen
