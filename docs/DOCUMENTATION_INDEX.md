# Scoreline Documentation Index

Documentation for **Scoreline – Sports Discovery App**, a React Native app for IN3210 Mobile Applications Development, Assignment 2.

This documentation describes **only what is implemented in the code today**. Anything not built yet is labelled as *planned* or *not implemented*.

## How to read these docs

If you are new to the project, read in this order:

1. [Project Overview](PROJECT_OVERVIEW.md) – what the app is and what it does
2. [System Architecture](SYSTEM_ARCHITECTURE.md) – how the pieces fit together
3. [Code Structure](CODE_STRUCTURE.md) – where every file lives and what it does

## Document list and status

| Document | Description | Status |
|---|---|---|
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) | Purpose, assignment context, feature list | Written |
| [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) | Layers, data flow, diagrams | Written |
| [CODE_STRUCTURE.md](CODE_STRUCTURE.md) | Folder tree and per-file responsibilities | Written |
| [NAVIGATION_FLOW.md](NAVIGATION_FLOW.md) | Screens and navigation stack | Written |
| [API_INTEGRATION.md](API_INTEGRATION.md) | TheSportsDB endpoints and error handling | Written |
| [STATE_MANAGEMENT.md](STATE_MANAGEMENT.md) | Component state, effects, memoisation | Written |
| [SMART_SEARCH.md](SMART_SEARCH.md) | Debounce, stale-response guard, chips, empty state | Written |
| [UI_COMPONENTS.md](UI_COMPONENTS.md) | Reusable components and screens | Written |
| TESTING.md | Test setup and real results | Not written yet (planned, batch 3) |
| PROJECT_SETUP.md | Install, run, rebuild | Not written yet (planned, batch 3) |
| DESIGN_DECISIONS.md | Why things were built this way | Not written yet (planned, batch 3) |
| LIMITATIONS_AND_FUTURE_IMPROVEMENTS.md | Known gaps and next steps | Not written yet (planned, batch 3) |
| AUTHENTICATION.md | Login and token storage | **Not applicable yet** – authentication is not implemented |
| FAVOURITES.md | Saved favourite teams | **Not applicable yet** – favourites are not implemented |

Entries without a link are documents that do not exist yet. They will be linked when written.

## Feature status at a glance

| Feature | Status |
|---|---|
| Team list from TheSportsDB with loading and error states | Implemented |
| Smart Search: debounced search | Implemented |
| Smart Search: filter chips (by sport) | Implemented |
| Smart Search: empty state | Implemented |
| Team detail screen with navigation | Implemented |
| Authentication / token storage | Not implemented |
| Favourites and persistence | Not implemented |
| Global state management (Redux or similar) | Not implemented |
| Automated tests for app features | Not implemented (only the default render test exists) |

## Assignment context

- Index number: **234164**
- Last digit **4** → **Sports** domain
- Second-last digit **6** → **Smart Search** twist (debounced search, filter chips, clear empty state)
