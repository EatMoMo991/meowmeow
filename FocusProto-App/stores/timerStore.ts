import { create } from 'zustand';
import { DEFAULT_TIMER_CONFIG } from '../constants/timer';
import {
  completeTimerSnapshot,
  createInitialSnapshot,
  pauseTimerSnapshot,
  resetTimerSnapshot,
  resumeTimerSnapshot,
  sanitizeTimerConfig,
  setModeSnapshot,
  skipTimerSnapshot,
  startTimerSnapshot,
} from '../services/timer/timerEngine';
import {
  CompletedSessionEvent,
  TimerConfig,
  TimerMode,
  TimerSnapshot,
} from '../types/timer';

export interface TimerStoreState extends TimerSnapshot {
  config: TimerConfig;
  start: (now?: number, runId?: string) => void;
  pause: (now?: number) => void;
  resume: (now?: number) => void;
  reset: () => void;
  skip: () => void;
  setMode: (mode: TimerMode) => void;
  setActiveTask: (taskId: string | null) => void;
  completeIfExpired: (now?: number) => CompletedSessionEvent | null;
}

export interface CreateTimerStoreOptions {
  config?: Partial<TimerConfig>;
  createRunId?: (now: number) => string;
}

let runCounter = 0;

function defaultCreateRunId(now: number): string {
  runCounter += 1;
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `run-${now}-${runCounter}-${randomSuffix}`;
}

function extractSnapshot(state: TimerStoreState): TimerSnapshot {
  return {
    mode: state.mode,
    status: state.status,
    durationMs: state.durationMs,
    remainingMs: state.remainingMs,
    targetEndAt: state.targetEndAt,
    startedAt: state.startedAt,
    completedFocusCount: state.completedFocusCount,
    activeTaskId: state.activeTaskId,
    activeRunId: state.activeRunId,
    lastCompletedRunId: state.lastCompletedRunId,
  };
}

export function createTimerStore(options?: CreateTimerStoreOptions) {
  const safeConfig = sanitizeTimerConfig(options?.config ?? DEFAULT_TIMER_CONFIG);
  const generateRunId = options?.createRunId ?? defaultCreateRunId;
  const initialSnapshot = createInitialSnapshot('focus', safeConfig, null);

  return create<TimerStoreState>((set, get) => ({
    ...initialSnapshot,
    config: safeConfig,

    start: (now = Date.now(), runId) => {
      const state = get();
      const snapshot = extractSnapshot(state);
      const nextRunId = runId ?? generateRunId(now);
      const nextSnapshot = startTimerSnapshot(snapshot, now, nextRunId);
      if (nextSnapshot !== snapshot) {
        set(nextSnapshot);
      }
    },

    pause: (now = Date.now()) => {
      const state = get();
      const snapshot = extractSnapshot(state);
      const nextSnapshot = pauseTimerSnapshot(snapshot, now);
      if (nextSnapshot !== snapshot) {
        set(nextSnapshot);
      }
    },

    resume: (now = Date.now()) => {
      const state = get();
      const snapshot = extractSnapshot(state);
      const nextSnapshot = resumeTimerSnapshot(snapshot, now);
      if (nextSnapshot !== snapshot) {
        set(nextSnapshot);
      }
    },

    reset: () => {
      const state = get();
      const snapshot = extractSnapshot(state);
      set(resetTimerSnapshot(snapshot, state.config));
    },

    skip: () => {
      const state = get();
      const snapshot = extractSnapshot(state);
      set(skipTimerSnapshot(snapshot, state.config));
    },

    setMode: (mode) => {
      const state = get();
      const snapshot = extractSnapshot(state);
      set(setModeSnapshot(snapshot, mode, state.config));
    },

    setActiveTask: (taskId) => {
      set({ activeTaskId: taskId });
    },

    completeIfExpired: (now = Date.now()) => {
      const state = get();
      const snapshot = extractSnapshot(state);
      const { snapshot: nextSnapshot, completedEvent } = completeTimerSnapshot(
        snapshot,
        now,
        state.config
      );
      if (completedEvent !== null) {
        set(nextSnapshot);
      }
      return completedEvent;
    },
  }));
}

export const useTimerStore = createTimerStore();
