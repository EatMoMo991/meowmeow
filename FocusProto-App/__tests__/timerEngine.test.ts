import { DEFAULT_TIMER_CONFIG, MS_PER_MINUTE } from '../constants/timer';
import {
  calculateProgress,
  calculateRemainingMs,
  completeTimerSnapshot,
  createInitialSnapshot,
  formatTimerDisplay,
  getDurationMs,
  getNextMode,
  isTimerExpired,
  pauseTimerSnapshot,
  resetTimerSnapshot,
  resumeTimerSnapshot,
  sanitizeTimerConfig,
  setModeSnapshot,
  skipTimerSnapshot,
  startTimerSnapshot,
} from '../services/timer/timerEngine';

describe('timerEngine', () => {
  describe('sanitizeTimerConfig', () => {
    it('falls back to defaults for missing or invalid values', () => {
      expect(sanitizeTimerConfig()).toEqual(DEFAULT_TIMER_CONFIG);
      expect(
        sanitizeTimerConfig({
          focusMinutes: 0,
          shortBreakMinutes: -5,
          longBreakMinutes: Number.NaN,
          longBreakInterval: 0,
        })
      ).toEqual(DEFAULT_TIMER_CONFIG);
    });

    it('floors fractional longBreakInterval and keeps valid values', () => {
      expect(
        sanitizeTimerConfig({
          focusMinutes: 30,
          shortBreakMinutes: 10,
          longBreakMinutes: 20,
          longBreakInterval: 3.9,
        })
      ).toEqual({
        focusMinutes: 30,
        shortBreakMinutes: 10,
        longBreakMinutes: 20,
        longBreakInterval: 3,
      });
    });
  });

  describe('getDurationMs', () => {
    it('returns expected durations in milliseconds', () => {
      expect(getDurationMs('focus')).toBe(25 * MS_PER_MINUTE);
      expect(getDurationMs('short_break')).toBe(5 * MS_PER_MINUTE);
      expect(getDurationMs('long_break')).toBe(15 * MS_PER_MINUTE);
    });

    it('safely handles invalid config overrides', () => {
      expect(getDurationMs('focus', { focusMinutes: -10 })).toBe(
        25 * MS_PER_MINUTE
      );
    });
  });

  describe('calculateRemainingMs', () => {
    it('computes targetEndAt - now and clamps at 0', () => {
      expect(calculateRemainingMs(10_000, 5_000, 4_000)).toBe(6_000);
      expect(calculateRemainingMs(10_000, 5_000, 10_000)).toBe(0);
      expect(calculateRemainingMs(10_000, 5_000, 15_000)).toBe(0);
    });

    it('uses fallbackRemainingMs when targetEndAt is null and guards NaN', () => {
      expect(calculateRemainingMs(null, 12_000, 5_000)).toBe(12_000);
      expect(calculateRemainingMs(null, -100, 5_000)).toBe(0);
      expect(calculateRemainingMs(null, Number.NaN, 5_000)).toBe(0);
    });
  });

  describe('calculateProgress', () => {
    it('computes progress in [0, 1] and handles zero/negative total durations', () => {
      expect(calculateProgress(1000, 1000)).toBe(0);
      expect(calculateProgress(500, 1000)).toBe(0.5);
      expect(calculateProgress(0, 1000)).toBe(1);
      expect(calculateProgress(-50, 1000)).toBe(1);
      expect(calculateProgress(1500, 1000)).toBe(0);
      expect(calculateProgress(0, 0)).toBe(1);
      expect(calculateProgress(500, -100)).toBe(1);
    });
  });

  describe('formatTimerDisplay', () => {
    it('formats MM:SS using ceiling seconds and clamps negatives', () => {
      expect(formatTimerDisplay(25 * MS_PER_MINUTE)).toBe('25:00');
      expect(formatTimerDisplay(59_100)).toBe('01:00');
      expect(formatTimerDisplay(1)).toBe('00:01');
      expect(formatTimerDisplay(0)).toBe('00:00');
      expect(formatTimerDisplay(-500)).toBe('00:00');
      expect(formatTimerDisplay(100 * MS_PER_MINUTE)).toBe('100:00');
    });
  });

  describe('isTimerExpired', () => {
    it('treats exact boundary now === targetEndAt as expired', () => {
      expect(isTimerExpired(10_000, 9_999)).toBe(false);
      expect(isTimerExpired(10_000, 10_000)).toBe(true);
      expect(isTimerExpired(10_000, 10_500)).toBe(true);
      expect(isTimerExpired(null, 10_000)).toBe(false);
    });
  });

  describe('getNextMode', () => {
    it('cycles focus -> short_break and triggers long_break on interval', () => {
      expect(getNextMode('focus', 0, 4)).toBe('short_break');
      expect(getNextMode('focus', 1, 4)).toBe('short_break');
      expect(getNextMode('focus', 2, 4)).toBe('short_break');
      expect(getNextMode('focus', 3, 4)).toBe('long_break');
      expect(getNextMode('short_break', 1, 4)).toBe('focus');
      expect(getNextMode('long_break', 4, 4)).toBe('focus');
    });
  });

  describe('snapshot transitions', () => {
    it('handles start -> pause -> resume -> complete lifecycle', () => {
      const initial = createInitialSnapshot('focus', undefined, 'task-1');
      const started = startTimerSnapshot(initial, 1_000, 'run-1');

      expect(started.status).toBe('running');
      expect(started.targetEndAt).toBe(1_000 + 25 * MS_PER_MINUTE);
      expect(started.activeRunId).toBe('run-1');

      // Pause after 5 minutes
      const paused = pauseTimerSnapshot(started, 1_000 + 5 * MS_PER_MINUTE);
      expect(paused.status).toBe('paused');
      expect(paused.remainingMs).toBe(20 * MS_PER_MINUTE);
      expect(paused.targetEndAt).toBeNull();

      // Resume 2 minutes later
      const resumeAt = 1_000 + 7 * MS_PER_MINUTE;
      const resumed = resumeTimerSnapshot(paused, resumeAt);
      expect(resumed.status).toBe('running');
      expect(resumed.targetEndAt).toBe(resumeAt + 20 * MS_PER_MINUTE);

      // Complete at exact expiration boundary
      const result = completeTimerSnapshot(
        resumed,
        resumeAt + 20 * MS_PER_MINUTE
      );
      expect(result.completedEvent).toEqual({
        runId: 'run-1',
        mode: 'focus',
        durationSeconds: 25 * 60,
        startedAt: 1_000,
        completedAt: resumeAt + 20 * MS_PER_MINUTE,
        taskId: 'task-1',
      });
      expect(result.snapshot.mode).toBe('short_break');
      expect(result.snapshot.status).toBe('idle');
      expect(result.snapshot.completedFocusCount).toBe(1);
      expect(result.snapshot.lastCompletedRunId).toBe('run-1');
      expect(result.snapshot.activeTaskId).toBe('task-1');
    });

    it('treats repeated actions (start/pause/resume) as safe no-ops', () => {
      const idle = createInitialSnapshot('focus');
      expect(pauseTimerSnapshot(idle, 1_000)).toBe(idle);
      expect(resumeTimerSnapshot(idle, 1_000)).toBe(idle);

      const running = startTimerSnapshot(idle, 1_000, 'run-1');
      expect(startTimerSnapshot(running, 2_000, 'run-2')).toBe(running);
      expect(resumeTimerSnapshot(running, 2_000)).toBe(running);

      const paused = pauseTimerSnapshot(running, 2_000);
      expect(pauseTimerSnapshot(paused, 3_000)).toBe(paused);
      expect(startTimerSnapshot(paused, 3_000, 'run-3')).toBe(paused);
    });

    it('prevents duplicate completion on repeated completeTimerSnapshot calls', () => {
      const started = startTimerSnapshot(
        createInitialSnapshot('focus'),
        1_000,
        'run-1'
      );
      const endAt = 1_000 + 25 * MS_PER_MINUTE;

      const first = completeTimerSnapshot(started, endAt);
      expect(first.completedEvent?.runId).toBe('run-1');

      // Calling again on resulting idle snapshot does nothing
      const second = completeTimerSnapshot(first.snapshot, endAt + 1_000);
      expect(second.completedEvent).toBeNull();

      // Even if a stale snapshot with the same runId were re-evaluated after completion:
      const staleWithSameLastId = {
        ...started,
        lastCompletedRunId: 'run-1',
      };
      expect(completeTimerSnapshot(staleWithSameLastId, endAt).completedEvent).toBeNull();
    });

    it('reset preserves completedFocusCount and clears running state', () => {
      const base = {
        ...createInitialSnapshot('focus', undefined, 'task-1'),
        completedFocusCount: 2,
      };
      const running = startTimerSnapshot(base, 1_000, 'run-1');
      const reset = resetTimerSnapshot(running);

      expect(reset.status).toBe('idle');
      expect(reset.remainingMs).toBe(25 * MS_PER_MINUTE);
      expect(reset.targetEndAt).toBeNull();
      expect(reset.activeRunId).toBeNull();
      expect(reset.completedFocusCount).toBe(2);
    });

    it('skip advances mode without incrementing completedFocusCount', () => {
      const base = {
        ...createInitialSnapshot('focus', undefined, 'task-1'),
        completedFocusCount: 3,
      };
      const skipped = skipTimerSnapshot(base);

      expect(skipped.mode).toBe('long_break');
      expect(skipped.status).toBe('idle');
      expect(skipped.completedFocusCount).toBe(3);
    });

    it('setMode switches mode in idle and preserves completedFocusCount', () => {
      const base = {
        ...createInitialSnapshot('focus'),
        completedFocusCount: 2,
      };
      const switched = setModeSnapshot(base, 'long_break');

      expect(switched.mode).toBe('long_break');
      expect(switched.status).toBe('idle');
      expect(switched.remainingMs).toBe(15 * MS_PER_MINUTE);
      expect(switched.completedFocusCount).toBe(2);
    });
  });
});
