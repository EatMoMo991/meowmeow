import { TimerConfig } from '../types/timer';

export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * MS_PER_SECOND;

export const MIN_DURATION_MINUTES = 1;
export const MIN_LONG_BREAK_INTERVAL = 1;

export const DEFAULT_TIMER_CONFIG: TimerConfig = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
};
