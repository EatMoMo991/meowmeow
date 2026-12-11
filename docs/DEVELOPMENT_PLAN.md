# Development Plan

## Phase 1 — Project Foundation
- **Milestone**: Runnable Expo + TypeScript + Expo Router app in `FocusProto-App/` with Expo-compatible dependencies, `jest-expo` + React Native Testing Library, folder structure, theme tokens (`constants/theme.ts`), and 4-tab navigation verified on Android and iOS simulators.
- **Dependencies**: None.

## Phase 2 — Timer Engine
- **Milestone**: Pure timestamp-based timer functions, Zustand `timerStore`, all mode transitions (Focus / Short Break / Long Break), and unit tests covering start, pause, resume, reset, skip, break cycles, zero remaining time, and repeated-completion guards.
- **Dependencies**: Phase 1.

## Phase 3 — Timer UI & Lifecycle
- **Milestone**: Main Focus screen with hybrid `TimerDisplay` (`react-native-svg` circular progress ring + `tabular-nums` countdown), controls, mode selector, `AppState` foreground/background handling, and temporary in-memory timer restoration.
- **Dependencies**: Phase 2.

## Phase 4 — SQLite & Persistence
- **Milestone**: `expo-sqlite` client and `PRAGMA user_version` migrations; repositories for `tasks`, `sessions`, `settings`, `timer_state`, `daily_plans`, and `daily_plan_tasks`; startup hydration; and verified app restart recovery.
- **Dependencies**: Phase 1, Phase 3.

## Phase 5 — Tasks & Daily Planning
- **Milestone**: Task CRUD, estimated Pomodoros, today's task selection (`daily_plans` + `daily_plan_tasks`), configurable daily focus goal (in minutes), and linking natural focus completions to active tasks and `sessions`.
- **Dependencies**: Phase 4.

## Phase 6 — Statistics, Settings, & Notifications
- **Milestone**: Daily hourly-focus & 7-day weekly `react-native-svg` charts + summary cards; custom durations, long-break interval, auto-start preferences; `expo-notifications` scheduling/cancellation; sound, haptics, and Light/Dark theme switching.
- **Dependencies**: Phase 4, Phase 5.

## Phase 7 — Testing & Release Preparation
- **Milestone**: Physical device testing (timer edge cases, notifications, force-close persistence), accessibility & UI consistency polish, app icon, screenshots, and store descriptions.
- **Dependencies**: Phase 6.
