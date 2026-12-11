# Architecture

## Technology Stack

- **Framework**: React Native + Expo (TypeScript) inside `FocusProto-App/`
- **Navigation**: Expo Router (4 bottom tabs: Timer, Tasks, Stats, Settings)
- **State Management**: Zustand
- **Local Database**: `expo-sqlite`
- **Notifications**: `expo-notifications`
- **Graphics / Charts**: `react-native-svg` (hybrid timer progress ring & statistics charts)
- **Feedback**: `expo-haptics`, `expo-av` (sound alerts)

## Application Layers

1. **UI Layer (`app/`, `components/`)**: Pure presentation components and screens. Reads state from Zustand and dispatches actions; contains no timer math, statistics aggregation, or SQLite queries.
2. **State & Business Logic Layer (`stores/`, `services/timer/`, `services/stats/`)**: Zustand stores and pure TypeScript functions (timestamp-based timer math, mode transitions, local-day statistics aggregation).
3. **Persistence & Platform Layer (`db/`, `services/notifications/`)**: SQLite initialization, `PRAGMA user_version` migrations, typed repositories, and local notification scheduling/cancellation.

## Proposed Folder Structure (`FocusProto-App/`)

```text
app/
  _layout.tsx           # Root layout (theme provider, DB hydration)
  (tabs)/
    _layout.tsx         # 4-tab navigator (Timer, Tasks, Stats, Settings)
    index.tsx           # Timer screen
    tasks.tsx           # Tasks & Daily Planning screen
    stats.tsx           # Daily & Weekly Statistics screen
    settings.tsx        # Settings screen
components/
  ui/                   # ThemedText, Button, Card, Badge
  timer/                # TimerDisplay, CircularProgressRing, ModeSelector
  tasks/                # TaskItem, DailyGoalBar
  stats/                # WeeklyBarChart, HourlyActivityChart, StatCard
stores/                 # timerStore.ts, taskStore.ts, settingsStore.ts, statsStore.ts
services/
  timer/                # Pure timestamp-based timer math & state machine
  stats/                # Pure local-day & weekly aggregation helpers
  notifications/        # Local notification scheduling & permissions
db/
  client.ts             # SQLite connection & migration runner
  migrations.ts         # Versioned schema migrations
  repositories/         # tasksRepo, sessionsRepo, settingsRepo, timerStateRepo, dailyPlansRepo
constants/              # theme.ts, defaults.ts
types/                  # Shared TypeScript interfaces
__tests__/              # Unit, component, and integration tests
```

## State Management Strategy

- **Zustand** holds reactive in-memory state for the UI.
- **SQLite** is the source of truth for durable data (`tasks`, `sessions`, `settings`, `timer_state`, `daily_plans`, `daily_plan_tasks`).
- On app launch, stores hydrate from SQLite. Mutations update Zustand immediately and persist to SQLite asynchronously.

## Timestamp-Based Timer Data Flow

1. **Start**: Record `startedAt = Date.now()` and `targetEndAt = startedAt + remainingMs`. Schedule a local notification for `targetEndAt` and persist `timer_state`.
2. **Tick (UI only)**: A `setInterval` (250ms–500ms) triggers a re-read of `Math.max(0, targetEndAt - Date.now())`. `setInterval` only refreshes the display—never decrements a counter.
3. **Pause**: Compute `remainingMs = Math.max(0, targetEndAt - Date.now())`, clear `targetEndAt`, cancel the scheduled notification, and persist.
4. **Completion vs. Skip**: Only natural completions (`00:00`) record a completed session in `sessions` and increment the active task's `completed_pomodoros`. Skip advances the mode without crediting a session.
5. **Background / Restart**: On `AppState` change to `active` (or app launch), recompute `remainingMs` from `targetEndAt - Date.now()`. If `<= 0`, complete the session and transition modes.

## Offline-First Architecture

- No network calls, no auth, no remote APIs.
- All data lives on-device in SQLite; all notifications are scheduled locally via `expo-notifications`.
