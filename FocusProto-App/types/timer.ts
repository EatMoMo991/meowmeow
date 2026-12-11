export type TimerMode = 'focus' | 'short_break' | 'long_break';

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface TimerConfig {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
}

export interface TimerSnapshot {
  mode: TimerMode;
  status: TimerStatus;
  durationMs: number;
  remainingMs: number;
  targetEndAt: number | null;
  startedAt: number | null;
  completedFocusCount: number;
  activeTaskId: string | null;
  activeRunId: string | null;
  lastCompletedRunId: string | null;
}

export interface CompletedSessionEvent {
  runId: string;
  mode: TimerMode;
  durationSeconds: number;
  startedAt: number;
  completedAt: number;
  taskId: string | null;
}

export interface CompleteSnapshotResult {
  snapshot: TimerSnapshot;
  completedEvent: CompletedSessionEvent | null;
}
