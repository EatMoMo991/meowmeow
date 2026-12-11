# Product Requirements Document (PRD)

## Product Vision

An original, mobile-first Pomodoro productivity app inspired by Pomofocus. It helps users stay focused through structured work/break intervals, lightweight task tracking, and reliable local notifications—without requiring an account or internet connection.

## Target Users

- Students, developers, and knowledge workers who want a distraction-free mobile focus timer.
- Users who prefer offline-first, privacy-respecting tools with zero sign-up friction.

## MVP Features (v1 — Confirmed)

- **Pomodoro Timer**: Focus, Short Break, and Long Break modes with Start, Pause, Reset, and Skip controls.
- **Task List**: Add, edit, complete, and delete tasks; select an active task for the current focus session; track estimated vs. completed pomodoros per task.
- **Settings**: Customize Focus, Short Break, and Long Break durations, long-break interval, auto-start preferences, and notification/sound toggles.
- **Local Notifications**: Alert the user when a timer completes, even when the app is backgrounded.
- **Offline Persistence**: All tasks, settings, and completed session history stored locally in SQLite.

## Future Features (Post-MVP — Not Yet Scheduled)

- Basic productivity stats / daily focus summary.
- Optional cloud sync or export/import (JSON/CSV).
- Custom themes or sound packs.

## Core User Journeys

1. **Quick Focus Session**: Open app → tap Start → focus until notification fires → transition to Short Break.
2. **Task-Driven Session**: Add a task with estimated pomodoros → select it as active → run Focus sessions → completed pomodoro count increments automatically on session completion.
3. **Backgrounding & Return**: Start timer → switch to another app or lock phone → return later → timer shows accurate remaining time based on timestamps.

## Functional Requirements

- **FR1**: Timer must support Focus, Short Break, and Long Break modes.
- **FR2**: Timer must calculate remaining time from timestamps (`endTime - now`), never from `setInterval` ticks alone.
- **FR3**: App must persist active timer state so it restores accurately after backgrounding or app restart.
- **FR4**: Users must be able to CRUD tasks and link them to focus sessions.
- **FR5**: Completed sessions must be recorded in SQLite.

## Non-Functional Requirements

- **Offline-First**: 100% functional without network access; no backend or user accounts.
- **Reliability**: Timer drift < 1 second across background/foreground transitions.
- **Performance**: Smooth 60fps UI updates; fast startup from local SQLite.
- **Maintainability**: Clean separation between UI, state/business logic, and persistence.
