# Project Overview

[← Back to index](DOCUMENTATION_INDEX.md)

## What is Scoreline?

Scoreline is a mobile app, built with **React Native** and **TypeScript**, for discovering sports teams. It loads team data from the free [TheSportsDB](https://www.thesportsdb.com) API and lets the user find a team quickly through a "Smart Search".

It was built for the IN3210 Mobile Applications Development course, Assignment 2.

| Item | Value |
|---|---|
| App name | Scoreline (`app.json` → `name`: `Scoreline`) |
| Framework | React Native 0.88.1 with React 19.3.0 |
| Language | TypeScript |
| Navigation | React Navigation (native stack) |
| Data source | TheSportsDB public API, test key `123` |
| Platform tested | Android emulator |

## Assignment requirements this project targets

- **Domain: Sports** – the app shows teams from several sports.
- **Twist: Smart Search** – three behaviours:
  1. **Debounced search** – the search runs after the user stops typing, not on every keystroke.
  2. **Filter chips** – tappable chips narrow the results by sport.
  3. **Clear empty state** – a helpful message appears when nothing matches.

## What the user can do (implemented)

1. **Open the app** and see a list of teams from four leagues: English Premier League (Soccer), NBA (Basketball), Indian Premier League (Cricket) and Super Rugby (Rugby). The free API key returns up to 10 teams per league.
2. **Search by team name.** Typing "arsenal" shows matching teams after a short pause (400 ms).
3. **Filter by sport.** Chips such as `All · Soccer · Basketball · Cricket · Rugby` appear when the results contain more than one sport.
4. **See a helpful message** when a search or filter returns nothing, with a button to recover.
5. **Open a team** to see its badge, league, country, stadium and description.
6. **Recover from errors** with a Retry button if a request fails.

## Features not implemented

These were not built. They are not required by the Smart Search twist as far as the implemented code goes. Confirm against the assignment brief before treating them as missing.

- Login / authentication and token storage
- Favourite teams and saving them between app launches
- Redux or another global state library (the app uses local component state only)
- Automated tests for the features above (see the status table in the [index](DOCUMENTATION_INDEX.md))

## Technology summary

| Library | Used for |
|---|---|
| `react-native` | The app framework |
| `@react-navigation/native`, `@react-navigation/native-stack` | Moving between the list and detail screens |
| `react-native-screens` | Native support for the stack navigator (needs a native rebuild) |
| `react-native-safe-area-context` | Keeping content clear of notches and status bars |
| `typescript`, `eslint`, `prettier` | Type checking and code style |
| `jest`, `react-test-renderer` | Testing (one default render test exists) |

The package `@react-native/new-app-screen` is still listed in `package.json`, but no app code imports it any more. It is a leftover from the project template.

## Where to go next

- See how it is organised: [System Architecture](SYSTEM_ARCHITECTURE.md)
- Find a specific file: [Code Structure](CODE_STRUCTURE.md)
