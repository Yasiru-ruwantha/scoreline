# Scoreline

A React Native discovery app for sports teams. Sign in, browse and search teams, open a team's details and save favourites.

Built for IN3210 Mobile Applications Development, Assignment 2. Domain: **Sports**. Twist: **Smart search**.

## Features

- Registration and login with validation (DummyJSON); the token is kept in Keychain / Keystore
- Team list from TheSportsDB with loading, error (with retry) and empty states
- **Smart search:** debounced search, sport filter chips and a clear empty state
- Team details screen that loads by ID
- Favourites that survive an app restart
- Bonus: dark mode toggle that is remembered after restart

## Setup

You need Node 22.11 or newer and a working [React Native CLI environment](https://reactnative.dev/docs/set-up-your-environment) (JDK 17 and Android Studio for Android; Xcode and CocoaPods for iOS).

```sh
git clone https://github.com/Yasiru-ruwantha/scoreline.git
cd scoreline
npm install
npm start
```

In a second terminal:

```sh
# Android (start an emulator or connect a phone first)
npm run android

# iOS (macOS only)
bundle install
(cd ios && bundle exec pod install)
npm run ios
```

No API keys or `.env` file are needed.

**Demo login:** `emilys` / `emilyspass`

Registration is simulated: DummyJSON accepts `POST /users/add` but does not store the user, so a newly registered account cannot log in.

## Checks

```sh
npm test          # Jest
npm run lint      # ESLint
npx tsc --noEmit  # type check
```

The tests cover the validation rules, the auth, favourites and theme state, the sports API functions and the debounce hook.

## Screenshots

| Login | Home | Details |
| --- | --- | --- |
| ![Login](screenshots/login.png) | ![Home](screenshots/home.png) | ![Details](screenshots/details.png) |

| Favourites | Smart search | Dark mode |
| --- | --- | --- |
| ![Favourites](screenshots/favourites.png) | ![Smart search](screenshots/search.png) | ![Dark mode](screenshots/dark.png) |

## Architecture

```
src/
  app/            Redux store and typed hooks
  navigation/     auth flow, tabs, stack and route param types
  features/
    auth/         API calls, slice, validation schemas, token storage, screens
    teams/        API calls, RTK Query endpoints, components, hooks, screens
    favourites/   slice, storage, button, screen
  components/     shared UI: button, form field, empty state
  theme/          colour, spacing and type tokens; dark mode state
```

API calls, state and UI are kept apart:

```
screen → hook or thunk → API function → DummyJSON / TheSportsDB
```

**Navigation:** signed-out users get a stack with Login and Register. Signed-in users get bottom tabs (Home, Favourites) with a team details screen on top. The navigator switches between the two from the auth state. Details receives only `teamId`.

| Library | Used for |
| --- | --- |
| React Navigation | Auth stack, tabs, details stack |
| Redux Toolkit and RTK Query | State and API data |
| react-hook-form and Zod | Forms and validation |
| react-native-keychain | Auth token |
| AsyncStorage | Favourites and theme choice |
| Feather icons | All icons |
| Jest | Tests |

## State management

| Data | Where it lives |
| --- | --- |
| Teams (list, search, details) | RTK Query |
| Login session | Redux slice with async thunks |
| Favourites | Redux slice, saved by listener middleware |
| Theme | Redux slice, saved by listener middleware |
| Search text and selected chip | Local state in the Home screen |

RTK Query handles the team data because it provides loading and error flags, retry, and caching. Login, logout and session restore are one-off actions with side effects on the Keychain, so they are thunks.

## Key decisions

> TODO: rewrite these in your own words, then delete this line.

**1. RTK Query for team data, thunks for auth.** Caching matters because TheSportsDB's free key allows only about 30 requests a minute, so results are kept for 5 minutes. RTK Query also ignores an older search response that arrives after a newer one.

**2. Feature-based folders.** Each feature holds its own API calls, state and screens, and the API functions are plain `fetch` wrappers that can be tested without any UI.

**3. How smart search works.** The input updates on every keystroke, but `useDebounce` passes the text on only after a 400 ms pause, so the API is called once. Filter chips are built from the sports in the current results and filter on the device, with no extra request. The empty message depends on why the list is empty.

**4. Token and favourites are stored differently.** The token is a secret, so it goes in Keychain / Keystore. Favourites are not, so AsyncStorage is enough.

## Limitations

- The free TheSportsDB key returns at most 10 teams per league and is rate limited.
- Favourites are stored per device, not per user.
- The app browses teams only, not players.
