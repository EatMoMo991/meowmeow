import {
  DEFAULT_TIMER_CONFIG,
  MIN_DURATION_MINUTES,
  MIN_LONG_BREAK_INTERVAL,
  MS_PER_MINUTE,
  MS_PER_SECOND,
} from '../../constants/timer';
import {
  CompletedSessionEvent,
  CompleteSnapshotResult,
  TimerConfig,
  TimerMode,
  TimerSnapshot,
} from '../../types/timer';

function normalizePositiveNumber(value: unknown, fallback: number, min: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min) {
    return fallback;
  }
  return value;
}

/**
 * Normalizes a partial or potentially invalid TimerConfig into safe positive values.
 */
export function sanitizeTimerConfig(config?: Partial<TimerConfig>): TimerConfig {
  return {
    focusMinutes: normalizePositiveNumber(
      config?.focusMinutes,
      DEFAULT_TIMER_CONFIG.focusMinutes,
      MIN_DURATION_MINUTES
    ),
    shortBreakMinutes: normalizePositiveNumber(
      config?.shortBreakMinutes,
      DEFAULT_TIMER_CONFIG.shortBreakMinutes,
      MIN_DURATION_MINUTES
    ),
    longBreakMinutes: normalizePositiveNumber(
      config?.longBreakMinutes,
      DEFAULT_TIMER_CONFIG.longBreakMinutes,
      MIN_DURATION_MINUTES
    ),
    longBreakInterval: Math.floor(
      normalizePositiveNumber(
        config?.longBreakInterval,
        DEFAULT_TIMER_CONFIG.longBreakInterval,
        MIN_LONG_BREAK_INTERVAL
      )
    ),
  };
}

/**
 * Returns the planned duration in milliseconds for the given timer mode.
 */
export function getDurationMs(mode: TimerMode, config?: Partial<TimerConfig>): number {
  const safe = sanitizeTimerConfig(config);
  switch (mode) {
    case 'focus':
      return Math.round(safe.focusMinutes * MS_PER_MINUTE);
    case 'short_break':
      return Math.round(safe.shortBreakMinutes * MS_PER_MINUTE);
    case 'long_break':
      return Math.round(safe.longBreakMinutes * MS_PER_MINUTE);
  }
}

/**
 * Computes remaining milliseconds from targetEndAt - now when running,
 * or clamps fallbackRemainingMs when idle/paused.
 */
export function calculateRemainingMs(
  targetEndAt: number | null,
  fallbackRemainingMs: number,
  now: number
): number {
  if (
    targetEndAt !== null &&
    Number.isFinite(targetEndAt) &&
    Number.isFinite(now)
  ) {
    return Math.max(0, targetEndAt - now);
  }
  if (!Number.isFinite(fallbackRemainingMs)) {
    return 0;
  }
  return Math.max(0, fallbackRemainingMs);
}

/**
 * Computes elapsed progress in the range [0, 1].
 */
export function calculateProgress(
  remainingMs: number,
  totalDurationMs: number
): number {
  if (!Number.isFinite(totalDurationMs) || totalDurationMs <= 0) {
    return 1;
  }
  const safeRemaining = Number.isFinite(remainingMs)
    ? Math.max(0, Math.min(remainingMs, totalDurationMs))
    : 0;
  return 1 - safeRemaining / totalDurationMs;
}

/**
 * Formats remaining milliseconds as MM:SS using ceiling seconds so 00:00
 * only appears when remainingMs reaches 0.
 */
export function formatTimerDisplay(remainingMs: number): string {
  const safeMs = Number.isFinite(remainingMs) ? Math.max(0, remainingMs) : 0;
  const totalSeconds = Math.ceil(safeMs / MS_PER_SECOND);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Returns true when targetEndAt is set and now has reached or passed it.
 */
export function isTimerExpired(targetEndAt: number | null, now: number): boolean {
  return (
    targetEndAt !== null &&
    Number.isFinite(targetEndAt) &&
    Number.isFinite(now) &&
    now >= targetEndAt
  );
}

/**
 * Determines the next timer mode after a session finishes or is skipped.
 */
export function getNextMode(
  currentMode: TimerMode,
  completedFocusCount: number,
  longBreakInterval: number = DEFAULT_TIMER_CONFIG.longBreakInterval
): TimerMode {
  if (currentMode !== 'focus') {
    return 'focus';
  }
  const safeInterval = Math.floor(
    normalizePositiveNumber(
      longBreakInterval,
      DEFAULT_TIMER_CONFIG.longBreakInterval,
      MIN_LONG_BREAK_INTERVAL
    )
  );
  const safeCount =
    Number.isFinite(completedFocusCount) && completedFocusCount >= 0
      ? Math.floor(completedFocusCount)
      : 0;

  return (safeCount + 1) % safeInterval === 0 ? 'long_break' : 'short_break';
}

function buildIdleSnapshot(
  mode: TimerMode,
  config?: Partial<TimerConfig>,
  overrides?: Partial<
    Pick<TimerSnapshot, 'completedFocusCount' | 'activeTaskId' | 'lastCompletedRunId'>
  >
): TimerSnapshot {
  const durationMs = getDurationMs(mode, config);
  return {
    mode,
    status: 'idle',
    durationMs,
    remainingMs: durationMs,
    targetEndAt: null,
    startedAt: null,
    completedFocusCount: overrides?.completedFocusCount ?? 0,
    activeTaskId: overrides?.activeTaskId ?? null,
    activeRunId: null,
    lastCompletedRunId: overrides?.lastCompletedRunId ?? null,
  };
}

export function createInitialSnapshot(
  mode: TimerMode = 'focus',
  config?: Partial<TimerConfig>,
  activeTaskId: string | null = null
): TimerSnapshot {
  return buildIdleSnapshot(mode, config, { activeTaskId });
}

/**
 * Starts an idle timer run using explicit `now` timestamp and unique `runId`.
 * No-op if already running or paused.
 */
export function startTimerSnapshot(
  snapshot: TimerSnapshot,
  now: number,
  runId: string
): TimerSnapshot {
  if (snapshot.status !== 'idle' || !Number.isFinite(now) || !runId) {
    return snapshot;
  }
  const safeRemaining = Math.max(0, snapshot.remainingMs);
  return {
    ...snapshot,
    status: 'running',
    remainingMs: safeRemaining,
    startedAt: now,
    targetEndAt: now + safeRemaining,
    activeRunId: runId,
  };
}

/**
 * Pauses a running timer and freezes remainingMs from targetEndAt - now.
 * No-op if not running.
 */
export function pauseTimerSnapshot(
  snapshot: TimerSnapshot,
  now: number
): TimerSnapshot {
  if (snapshot.status !== 'running' || !Number.isFinite(now)) {
    return snapshot;
  }
  const remainingMs = calculateRemainingMs(
    snapshot.targetEndAt,
    snapshot.remainingMs,
    now
  );
  return {
    ...snapshot,
    status: 'paused',
    remainingMs,
    targetEndAt: null,
  };
}

/**
 * Resumes a paused timer from its frozen remainingMs.
 * No-op if not paused.
 */
export function resumeTimerSnapshot(
  snapshot: TimerSnapshot,
  now: number
): TimerSnapshot {
  if (snapshot.status !== 'paused' || !Number.isFinite(now)) {
    return snapshot;
  }
  const safeRemaining = Math.max(0, snapshot.remainingMs);
  return {
    ...snapshot,
    status: 'running',
    remainingMs: safeRemaining,
    targetEndAt: now + safeRemaining,
  };
}

/**
 * Resets the current mode to idle without changing completedFocusCount.
 */
export function resetTimerSnapshot(
  snapshot: TimerSnapshot,
  config?: Partial<TimerConfig>
): TimerSnapshot {
  return buildIdleSnapshot(snapshot.mode, config, {
    completedFocusCount: snapshot.completedFocusCount,
    activeTaskId: snapshot.activeTaskId,
    lastCompletedRunId: snapshot.lastCompletedRunId,
  });
}

/**
 * Skips the current mode and moves to the next mode in idle without crediting a session.
 */
export function skipTimerSnapshot(
  snapshot: TimerSnapshot,
  config?: Partial<TimerConfig>
): TimerSnapshot {
  const safeConfig = sanitizeTimerConfig(config);
  const nextMode = getNextMode(
    snapshot.mode,
    snapshot.completedFocusCount,
    safeConfig.longBreakInterval
  );
  return buildIdleSnapshot(nextMode, safeConfig, {
    completedFocusCount: snapshot.completedFocusCount,
    activeTaskId: snapshot.activeTaskId,
    lastCompletedRunId: snapshot.lastCompletedRunId,
  });
}

/**
 * Manually switches to a chosen mode in idle without crediting a session.
 */
export function setModeSnapshot(
  snapshot: TimerSnapshot,
  nextMode: TimerMode,
  config?: Partial<TimerConfig>
): TimerSnapshot {
  return buildIdleSnapshot(nextMode, config, {
    completedFocusCount: snapshot.completedFocusCount,
    activeTaskId: snapshot.activeTaskId,
    lastCompletedRunId: snapshot.lastCompletedRunId,
  });
}

/**
 * Completes a running timer if `now >= targetEndAt` and this runId has not already
 * been completed. Credits focus count and emits a CompletedSessionEvent.
 */
export function completeTimerSnapshot(
  snapshot: TimerSnapshot,
  now: number,
  config?: Partial<TimerConfig>
): CompleteSnapshotResult {
  if (
    snapshot.status !== 'running' ||
    !isTimerExpired(snapshot.targetEndAt, now) ||
    snapshot.activeRunId === null ||
    snapshot.activeRunId === snapshot.lastCompletedRunId
  ) {
    return { snapshot, completedEvent: null };
  }

  const safeConfig = sanitizeTimerConfig(config);
  const nextCompletedFocusCount =
    snapshot.mode === 'focus'
      ? snapshot.completedFocusCount + 1
      : snapshot.completedFocusCount;

  const nextMode = getNextMode(
    snapshot.mode,
    snapshot.completedFocusCount,
    safeConfig.longBreakInterval
  );

  const completedEvent: CompletedSessionEvent = {
    runId: snapshot.activeRunId,
    mode: snapshot.mode,
    durationSeconds: Math.round(snapshot.durationMs / MS_PER_SECOND),
    startedAt: snapshot.startedAt ?? now - snapshot.durationMs,
    completedAt: snapshot.targetEndAt ?? now,
    taskId: snapshot.activeTaskId,
  };

  const nextSnapshot = buildIdleSnapshot(nextMode, safeConfig, {
    completedFocusCount: nextCompletedFocusCount,
    activeTaskId: snapshot.activeTaskId,
    lastCompletedRunId: snapshot.activeRunId,
  });

  return {
    snapshot: nextSnapshot,
    completedEvent,
  };
}
