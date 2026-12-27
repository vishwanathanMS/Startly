/**
 * Formats a Date into localized 12h or 24h time using Intl.DateTimeFormat.
 */
export function formatTime(
  date: Date,
  options: { clock?: '12h' | '24h'; timeZone?: string; showSeconds?: boolean } = {},
): string {
  const { clock = '12h', timeZone, showSeconds = false } = options;
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: clock === '12h',
    timeZone,
  }).format(date);
}

/**
 * Formats the editorial uppercase date line (e.g., `THURSDAY, DEC 25`).
 */
export function formatDateLine(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
    .format(date)
    .toUpperCase();
}

/**
 * Returns the time-of-day greeting label for the local hour.
 */
export function getGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Formats a duration in seconds as tabular `mm:ss`.
 */
export function formatDurationMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Formats focus elapsed seconds concisely (e.g., `1h 25m` or `25m`).
 */
export function formatFocusTotal(totalSeconds: number): string {
  const totalMinutes = Math.floor(Math.max(0, totalSeconds) / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}

/**
 * Returns a local YYYY-MM-DD key used to determine whether timestamps fall on today.
 */
export function toLocalDateKey(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

/**
 * Formats a task reminder timestamp concisely relative to `now`.
 */
export function formatReminderLabel(
  timestamp: number,
  options: { now?: number; clock?: '12h' | '24h' } = {},
): string {
  const { now = Date.now(), clock = '12h' } = options;
  const target = new Date(timestamp);
  const timeLabel = formatTime(target, { clock });
  const targetKey = toLocalDateKey(timestamp);
  const todayKey = toLocalDateKey(now);

  if (targetKey === todayKey) {
    return `Today ${timeLabel}`;
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (targetKey === toLocalDateKey(tomorrow.getTime())) {
    return `Tomorrow ${timeLabel}`;
  }

  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(target);
  return `${dateLabel}, ${timeLabel}`;
}
