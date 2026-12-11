# Test Plan

## 1. Unit Testing (Jest)
Focus on pure business logic with zero UI or native dependencies:
- **Timer Math**: Remaining time calculation from `targetEndAt - now`, clamping at `0`, formatting `MM:SS`.
- **State Transitions**: Focus → Short Break → Focus → Long Break after `longBreakInterval` sessions.
- **Pause / Resume**: Preserving exact `remainingMs` across pause/resume cycles.

## 2. Component Testing (React Native Testing Library)
Verify key UI components render and respond to user interaction:
- `TimerDisplay`: Renders formatted time and updates when store state changes.
- `TaskItem`: Displays title, pomodoro progress (`completed / estimated`), and triggers toggle/delete callbacks.

## 3. Integration Testing
Verify Zustand stores + SQLite repositories work together:
- Creating, updating, and deleting tasks persists across store re-hydration.
- Completing a focus session increments the active task's `completed_pomodoros` and inserts a row into `sessions`.

## 4. Device Testing (Manual on iOS / Android)
Required before claiming v1 complete:
- **Backgrounding**: Start a 1-minute timer, background the app for 30+ seconds, return → verify remaining time is accurate.
- **Notifications**: Start a timer, lock the device → verify local notification fires at completion.
- **App Restart**: Force-close and reopen the app → verify tasks, settings, and active timer state restore cleanly.
