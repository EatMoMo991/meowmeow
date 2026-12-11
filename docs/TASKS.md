# Tasks

Status legend: `[ ]` Pending · `[~]` In Progress · `[x]` Done

## Phase 1 — Project Foundation
- [x] `P0` Initialize Expo + TypeScript + Expo Router inside `FocusProto-App/`
- [x] `P0` Install Phase 1 Expo-compatible dependencies (`expo-router`, `react-native-safe-area-context`, `react-native-screens`, `expo-linking`, `expo-constants`, `@expo/vector-icons`; later-phase deps deferred)
- [x] `P0` Configure Jest with `jest-expo` and `@testing-library/react-native`
- [x] `P0` Set up folder structure, `constants/theme.ts`, and 4-tab navigation (`Timer`, `Tasks`, `Stats`, `Settings`)
- [ ] `P0` Verify app boots on Android and iOS simulators (manual verification pending)

## Phase 2 — Timer Engine
- [x] `P0` Implement pure timestamp-based timer functions (`services/timer/timerEngine.ts`) and unit tests (`__tests__/timerEngine.test.ts`)
- [x] `P0` Implement Zustand `timerStore` (`stores/timerStore.ts`) and unit tests (`__tests__/timerStore.test.ts`) for Focus / Short Break / Long Break transitions (Task 2.2)
- [ ] `P0` Implement SQLite `timer_state` persistence and pure `reconcileTimerOnRestore` recovery with tests (Task 2.3)

## Phase 3 — Timer UI & Lifecycle
- [ ] `P0` Build Main Focus screen (`app/(tabs)/index.tsx`), `TimerDisplay`, `CircularProgressRing` (`react-native-svg`), controls, and `ModeSelector`
- [ ] `P0` Implement `AppState` foreground/background handling and temporary in-memory timer restoration

## Phase 4 — SQLite & Persistence
- [ ] `P0` Set up `expo-sqlite` client and `PRAGMA user_version` migrations (`tasks`, `sessions`, `settings`, `timer_state`, `daily_plans`, `daily_plan_tasks`)
- [ ] `P0` Build typed repositories (`db/repositories/`)
- [ ] `P0` Implement startup hydration into Zustand stores and test app restart / data recovery

## Phase 5 — Tasks & Daily Planning
- [ ] `P0` Build Task CRUD and estimated Pomodoros
- [ ] `P0` Implement Today's Task Selection (`daily_plans` + `daily_plan_tasks`) and Daily Focus Goal (minutes)
- [ ] `P0` Connect natural Focus completions (`00:00`) to active task `completed_pomodoros` and `sessions` history

## Phase 6 — Statistics, Settings, & Notifications
- [ ] `P0` Build pure statistics aggregation (`services/stats/`) with unit tests (date boundaries, averages, daily goal)
- [ ] `P0` Build reusable `react-native-svg` charts (7-day weekly bar chart, daily hourly-focus chart) and summary cards
- [ ] `P0` Implement `expo-notifications` scheduling & cancellation on start/pause/reset/skip
- [ ] `P1` Build Settings screen (`app/(tabs)/settings.tsx`) for custom durations, long-break interval, auto-start, sound, haptics, and Light/Dark theme

## Phase 7 — Testing & Release Preparation
- [ ] `P0` Test timer edge cases, notifications, and force-close persistence on physical devices
- [ ] `P0` Audit accessibility (`44x44pt` targets, contrast, labels) and UI consistency
- [ ] `P1` Prepare app icon, screenshots, and store descriptions
- [ ] `P1` Update `CHANGELOG.md` for v1.0.0
