# Database Design (SQLite)

All data is stored locally using `expo-sqlite`.

## Date & Timezone Conventions

- **Session & Audit Timestamps**: Stored as **UTC Unix timestamps in milliseconds** (`INTEGER`).
- **Daily Plans**: Identified by **local calendar date** (`TEXT` in `YYYY-MM-DD` format).
- **Timezone Boundary Queries**: When computing completed focus minutes for a local `YYYY-MM-DD` day, convert that local date's midnight-to-midnight range into UTC millisecond bounds `[dayStartUtcMs, dayEndUtcMs)` and query `sessions WHERE mode = 'focus' AND completed_at >= ? AND completed_at < ?`.
- **No Duplicate Totals**: Daily completed focus minutes are always calculated from completed focus `sessions` rather than stored as a redundant column.

## Tables & Relationships

- **`tasks`**: User tasks with estimated and completed pomodoro counts.
- **`sessions`**: Completed focus/break sessions, optionally linked to `tasks(id)` (`ON DELETE SET NULL`).
- **`settings`**: Single-row configuration for durations, auto-start, notifications, sound, haptics, and theme.
- **`timer_state`**: Single-row active timer snapshot for crash/restart recovery.
- **`daily_plans`**: One record per local calendar date (`YYYY-MM-DD`) with a configurable focus goal in minutes.
- **`daily_plan_tasks`**: Junction table linking `daily_plans` and `tasks` with ordering, uniqueness, and title snapshot preservation if a task is edited or deleted.

## Schema

### `tasks`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Unique task ID |
| `title` | `TEXT` | `NOT NULL` | Task title |
| `estimated_pomodoros` | `INTEGER` | `NOT NULL DEFAULT 1` | Target focus sessions |
| `completed_pomodoros` | `INTEGER` | `NOT NULL DEFAULT 0` | Completed focus sessions |
| `is_completed` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` = active, `1` = completed |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | Display order |
| `created_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |
| `updated_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |

### `sessions`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Unique session ID |
| `task_id` | `TEXT` | `REFERENCES tasks(id) ON DELETE SET NULL` | Optional linked task |
| `mode` | `TEXT` | `NOT NULL` | `'focus' \| 'short_break' \| 'long_break'` |
| `duration_seconds` | `INTEGER` | `NOT NULL` | Planned/completed duration in seconds |
| `started_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |
| `completed_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |

### `settings`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY CHECK (id = 1)` | Single-row constraint |
| `focus_minutes` | `INTEGER` | `NOT NULL DEFAULT 25` | Focus duration |
| `short_break_minutes` | `INTEGER` | `NOT NULL DEFAULT 5` | Short break duration |
| `long_break_minutes` | `INTEGER` | `NOT NULL DEFAULT 15` | Long break duration |
| `long_break_interval` | `INTEGER` | `NOT NULL DEFAULT 4` | Focus sessions before long break |
| `default_daily_goal_minutes` | `INTEGER` | `NOT NULL DEFAULT 120` | Default daily focus goal |
| `auto_start_breaks` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` or `1` |
| `auto_start_focus` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` or `1` |
| `notifications_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | `0` or `1` |
| `sound_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | `0` or `1` |
| `haptics_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | `0` or `1` |
| `theme_mode` | `TEXT` | `NOT NULL DEFAULT 'system'` | `'system' \| 'light' \| 'dark'` |

### `timer_state`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY CHECK (id = 1)` | Single-row constraint |
| `mode` | `TEXT` | `NOT NULL DEFAULT 'focus'` | Current timer mode |
| `status` | `TEXT` | `NOT NULL DEFAULT 'idle'` | `'idle' \| 'running' \| 'paused'` |
| `target_end_at` | `INTEGER` | `NULL` | UTC Unix timestamp (ms) when running |
| `remaining_ms` | `INTEGER` | `NOT NULL` | Remaining ms when paused/idle |
| `completed_focus_count` | `INTEGER` | `NOT NULL DEFAULT 0` | Focus count in current cycle |
| `active_task_id` | `TEXT` | `REFERENCES tasks(id) ON DELETE SET NULL` | Active task for focus |
| `updated_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |

### `daily_plans`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Unique daily plan ID |
| `plan_date` | `TEXT` | `NOT NULL UNIQUE` | Local calendar date (`YYYY-MM-DD`) |
| `focus_goal_minutes` | `INTEGER` | `NOT NULL DEFAULT 120` | Focus goal in minutes |
| `created_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |
| `updated_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |

### `daily_plan_tasks`

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Unique row ID |
| `daily_plan_id` | `TEXT` | `NOT NULL REFERENCES daily_plans(id) ON DELETE CASCADE` | Parent daily plan |
| `task_id` | `TEXT` | `REFERENCES tasks(id) ON DELETE SET NULL` | Linked task (preserved if deleted) |
| `task_title_snapshot` | `TEXT` | `NOT NULL` | Title snapshot for historical accuracy |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | Order within the day's plan |
| `created_at` | `INTEGER` | `NOT NULL` | UTC Unix timestamp (ms) |

Constraint: `UNIQUE(daily_plan_id, task_id)` prevents selecting the same task twice in a single day's plan (SQLite permits multiple `NULL` `task_id` rows if original tasks are later deleted).

## Indexes

- `idx_tasks_completed_order` on `tasks(is_completed, sort_order)`
- `idx_sessions_mode_completed_at` on `sessions(mode, completed_at)`
- `idx_sessions_task_id` on `sessions(task_id)`
- `idx_daily_plans_date` on `daily_plans(plan_date)`
- `idx_daily_plan_tasks_plan_order` on `daily_plan_tasks(daily_plan_id, sort_order)`

## Migration Strategy

Use SQLite's built-in `PRAGMA user_version` inside `db/migrations.ts`:
1. Enable `PRAGMA foreign_keys = ON` on connection open.
2. Read `PRAGMA user_version`.
3. Run each migration (`v1`, `v2`, ...) with `version > currentVersion` inside a transaction.
4. Update `PRAGMA user_version = <newVersion>`.
