import { MS_PER_MINUTE } from '../constants/timer';
import { createTimerStore } from '../stores/timerStore';

function createTestStore() {
  let idCounter = 0;
  return createTimerStore({
    createRunId: () => {
      idCounter += 1;
      return `test-run-${idCounter}`;
    },
  });
}

describe('timerStore', () => {
  it('initializes with default focus state', () => {
    const store = createTestStore();
    const state = store.getState();

    expect(state.mode).toBe('focus');
    expect(state.status).toBe('idle');
    expect(state.durationMs).toBe(25 * MS_PER_MINUTE);
    expect(state.remainingMs).toBe(25 * MS_PER_MINUTE);
    expect(state.targetEndAt).toBeNull();
    expect(state.completedFocusCount).toBe(0);
    expect(state.activeTaskId).toBeNull();
    expect(state.activeRunId).toBeNull();
    expect(state.lastCompletedRunId).toBeNull();
  });

  it('handles start, pause, and resume while preserving activeRunId', () => {
    const store = createTestStore();

    store.getState().start(1_000);
    let state = store.getState();
    expect(state.status).toBe('running');
    expect(state.activeRunId).toBe('test-run-1');
    expect(state.targetEndAt).toBe(1_000 + 25 * MS_PER_MINUTE);

    store.getState().pause(1_000 + 10 * MS_PER_MINUTE);
    state = store.getState();
    expect(state.status).toBe('paused');
    expect(state.remainingMs).toBe(15 * MS_PER_MINUTE);
    expect(state.targetEndAt).toBeNull();
    expect(state.activeRunId).toBe('test-run-1');

    const resumeAt = 1_000 + 12 * MS_PER_MINUTE;
    store.getState().resume(resumeAt);
    state = store.getState();
    expect(state.status).toBe('running');
    expect(state.targetEndAt).toBe(resumeAt + 15 * MS_PER_MINUTE);
    expect(state.activeRunId).toBe('test-run-1');
  });

  it('handles reset and skip according to transition rules', () => {
    const store = createTestStore();
    store.getState().setActiveTask('task-42');

    // Start then reset -> stays in focus, clears run, preserves activeTaskId
    store.getState().start(1_000);
    store.getState().reset();
    let state = store.getState();
    expect(state.mode).toBe('focus');
    expect(state.status).toBe('idle');
    expect(state.remainingMs).toBe(25 * MS_PER_MINUTE);
    expect(state.targetEndAt).toBeNull();
    expect(state.activeRunId).toBeNull();
    expect(state.completedFocusCount).toBe(0);
    expect(state.activeTaskId).toBe('task-42');

    // Skip focus -> moves to short_break without incrementing completedFocusCount
    store.getState().skip();
    state = store.getState();
    expect(state.mode).toBe('short_break');
    expect(state.status).toBe('idle');
    expect(state.remainingMs).toBe(5 * MS_PER_MINUTE);
    expect(state.completedFocusCount).toBe(0);

    // Skip short_break -> returns to focus
    store.getState().skip();
    state = store.getState();
    expect(state.mode).toBe('focus');
    expect(state.status).toBe('idle');
    expect(state.remainingMs).toBe(25 * MS_PER_MINUTE);
  });

  it('transitions focus -> short_break -> focus -> long_break across a full cycle', () => {
    const store = createTestStore();
    let now = 1_000;

    for (let cycle = 1; cycle <= 4; cycle += 1) {
      expect(store.getState().mode).toBe('focus');
      store.getState().start(now);
      now += 25 * MS_PER_MINUTE;

      const focusEvent = store.getState().completeIfExpired(now);
      expect(focusEvent?.mode).toBe('focus');
      expect(store.getState().completedFocusCount).toBe(cycle);

      const expectedBreak = cycle < 4 ? 'short_break' : 'long_break';
      const breakMinutes = cycle < 4 ? 5 : 15;
      expect(store.getState().mode).toBe(expectedBreak);
      expect(store.getState().status).toBe('idle');

      // Run and complete the break
      store.getState().start(now);
      now += breakMinutes * MS_PER_MINUTE;
      const breakEvent = store.getState().completeIfExpired(now);
      expect(breakEvent?.mode).toBe(expectedBreak);
      expect(store.getState().completedFocusCount).toBe(cycle);
      expect(store.getState().mode).toBe('focus');
    }
  });

  it('handles manual mode changes and active task selection', () => {
    const store = createTestStore();
    store.getState().setActiveTask('task-99');
    store.getState().setMode('long_break');

    let state = store.getState();
    expect(state.mode).toBe('long_break');
    expect(state.status).toBe('idle');
    expect(state.durationMs).toBe(15 * MS_PER_MINUTE);
    expect(state.remainingMs).toBe(15 * MS_PER_MINUTE);
    expect(state.activeTaskId).toBe('task-99');

    store.getState().setMode('focus');
    store.getState().start(5_000);
    const event = store.getState().completeIfExpired(5_000 + 25 * MS_PER_MINUTE);
    expect(event?.taskId).toBe('task-99');
  });

  it('returns null before expiration and prevents duplicate completion on repeated calls', () => {
    const store = createTestStore();
    store.getState().start(1_000);
    const endAt = 1_000 + 25 * MS_PER_MINUTE;

    // Not expired yet
    expect(store.getState().completeIfExpired(endAt - 1)).toBeNull();
    expect(store.getState().status).toBe('running');

    // Exact expiration boundary
    const first = store.getState().completeIfExpired(endAt);
    expect(first).not.toBeNull();
    expect(first?.runId).toBe('test-run-1');
    expect(store.getState().lastCompletedRunId).toBe('test-run-1');
    expect(store.getState().completedFocusCount).toBe(1);

    // Repeated completion calls
    expect(store.getState().completeIfExpired(endAt)).toBeNull();
    expect(store.getState().completeIfExpired(endAt + 60_000)).toBeNull();
    expect(store.getState().completedFocusCount).toBe(1);
  });

  it('prevents duplicate completion when attempting to reuse lastCompletedRunId', () => {
    const store = createTestStore();
    store.getState().start(1_000, 'fixed-run');
    const firstEnd = 1_000 + 25 * MS_PER_MINUTE;
    expect(store.getState().completeIfExpired(firstEnd)?.runId).toBe('fixed-run');

    // Switch back to focus and start with the exact same runId
    store.getState().setMode('focus');
    store.getState().start(firstEnd + 1_000, 'fixed-run');
    const secondEnd = firstEnd + 1_000 + 25 * MS_PER_MINUTE;
    expect(store.getState().completeIfExpired(secondEnd)).toBeNull();
    expect(store.getState().completedFocusCount).toBe(1);
  });

  it('safely ignores invalid or repeated state actions', () => {
    const store = createTestStore();

    // Pause / resume while idle
    store.getState().pause(1_000);
    store.getState().resume(1_000);
    expect(store.getState().status).toBe('idle');

    // Repeated start while running keeps original runId and targetEndAt
    store.getState().start(2_000);
    store.getState().start(3_000);
    expect(store.getState().activeRunId).toBe('test-run-1');
    expect(store.getState().targetEndAt).toBe(2_000 + 25 * MS_PER_MINUTE);

    // Resume while running is a no-op
    store.getState().resume(4_000);
    expect(store.getState().targetEndAt).toBe(2_000 + 25 * MS_PER_MINUTE);

    // Repeated pause while paused keeps frozen remainingMs
    store.getState().pause(2_000 + 60_000);
    store.getState().pause(2_000 + 120_000);
    expect(store.getState().status).toBe('paused');
    expect(store.getState().remainingMs).toBe(24 * MS_PER_MINUTE);

    // Start while paused is a no-op (must use resume)
    store.getState().start(2_000 + 180_000);
    expect(store.getState().status).toBe('paused');
  });
});
