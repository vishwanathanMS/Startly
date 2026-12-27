import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import styles from './DateTimePicker.module.scss';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;
const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
const HOURS_24 = Array.from({ length: 24 }, (_, i) => i);
const ALL_MINUTES = Array.from({ length: 60 }, (_, i) => i);

/** Indicates configuration props for the inline design-token DateTimePicker. */
export interface DateTimePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Indicates the currently selected date and time. */
  value: Date;
  /** Indicates a callback invoked whenever the date or time changes. */
  onChange: (next: Date) => void;
  /** Indicates whether time controls use 12-hour or 24-hour format. @default '12h' */
  clockFormat?: '12h' | '24h';
  /** Indicates an optional minimum selectable calendar date (inclusive by day). */
  min?: Date;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function buildCalendarDays(viewYear: number, viewMonth: number): Date[] {
  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(viewYear, viewMonth, 1 - startOffset);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  }
  const lastRowStart = days[35];
  if (lastRowStart && lastRowStart.getMonth() !== viewMonth) {
    return days.slice(0, 35);
  }
  return days;
}

function formatMonthYear(year: number, month: number): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );
}

function formatFullDateLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function scrollChildIntoColumn(column: HTMLDivElement | null, selector: string) {
  const target = column?.querySelector<HTMLElement>(selector);
  if (!column || !target) return;
  const top = target.offsetTop - column.clientHeight / 2 + target.clientHeight / 2;
  column.scrollTop = Math.max(0, top);
}

/**
 * Self-built side-by-side calendar and scrollable Hour/Minute/AM-PM picker styled with Startly design tokens.
 */
export const DateTimePicker = forwardRef<HTMLDivElement, DateTimePickerProps>(
  ({ value, onChange, clockFormat = '12h', min, className, ...rest }, ref) => {
    const [viewYear, setViewYear] = useState(value.getFullYear());
    const [viewMonth, setViewMonth] = useState(value.getMonth());
    const [today] = useState(() => new Date());

    const hourColRef = useRef<HTMLDivElement>(null);
    const minuteColRef = useRef<HTMLDivElement>(null);

    const days = useMemo(() => buildCalendarDays(viewYear, viewMonth), [viewYear, viewMonth]);
    const minDay = min ? startOfDay(min).getTime() : null;

    const hours24 = value.getHours();
    const minutes = value.getMinutes();
    const isPm = hours24 >= 12;
    const displayHour = clockFormat === '12h' ? hours24 % 12 || 12 : hours24;
    const hourOptions = clockFormat === '12h' ? HOURS_12 : HOURS_24;
    const minuteOptions = ALL_MINUTES;

    useEffect(() => {
      scrollChildIntoColumn(hourColRef.current, '[data-selected]');
      scrollChildIntoColumn(minuteColRef.current, '[data-selected]');
    }, []);

    const updateDate = (nextDay: Date) => {
      const next = new Date(
        nextDay.getFullYear(),
        nextDay.getMonth(),
        nextDay.getDate(),
        value.getHours(),
        value.getMinutes(),
        0,
        0,
      );
      if (next.getFullYear() !== viewYear || next.getMonth() !== viewMonth) {
        setViewYear(next.getFullYear());
        setViewMonth(next.getMonth());
      }
      onChange(next);
    };

    const updateTime = (nextHour24: number, nextMinute: number) => {
      const clampedH = ((nextHour24 % 24) + 24) % 24;
      const clampedM = ((nextMinute % 60) + 60) % 60;
      const next = new Date(
        value.getFullYear(),
        value.getMonth(),
        value.getDate(),
        clampedH,
        clampedM,
        0,
        0,
      );
      onChange(next);
    };

    const shiftMonth = (delta: number) => {
      const shifted = new Date(viewYear, viewMonth + delta, 1);
      setViewYear(shifted.getFullYear());
      setViewMonth(shifted.getMonth());
    };

    const handleSelectHour = (hour: number) => {
      if (clockFormat === '12h') {
        const next24 = (hour % 12) + (isPm ? 12 : 0);
        updateTime(next24, minutes);
      } else {
        updateTime(hour, minutes);
      }
    };

    const handleSelectPeriod = (period: 'AM' | 'PM') => {
      if (period === 'PM' && !isPm) {
        updateTime(hours24 + 12, minutes);
      } else if (period === 'AM' && isPm) {
        updateTime(hours24 - 12, minutes);
      }
    };

    return (
      <div
        ref={ref}
        className={cn(styles.root, className)}
        role="group"
        aria-label="Date and time picker"
        {...rest}
      >
        {/* Left pane: Calendar */}
        <div className={styles.calendarPane}>
          <div className={styles.header}>
            <span className={styles.monthLabel}>{formatMonthYear(viewYear, viewMonth)}</span>
            <div className={styles.nav}>
              <button
                type="button"
                className={styles.todayBtn}
                onClick={() => updateDate(new Date())}
              >
                Today
              </button>
              <Button
                iconOnly
                size="sm"
                variant="ghost"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
              >
                <Icon name="chevron-left" size={14} />
              </Button>
              <Button
                iconOnly
                size="sm"
                variant="ghost"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
              >
                <Icon name="chevron-right" size={14} />
              </Button>
            </div>
          </div>

          <div className={styles.weekdays} aria-hidden="true">
            {WEEKDAYS.map((day, idx) => (
              <span key={idx} className={styles.weekday}>
                {day}
              </span>
            ))}
          </div>

          <div className={styles.days} role="group" aria-label={formatMonthYear(viewYear, viewMonth)}>
            {days.map((day) => {
              const outside = day.getMonth() !== viewMonth;
              const selected = isSameDay(day, value);
              const isToday = isSameDay(day, today);
              const disabled = minDay !== null && startOfDay(day).getTime() < minDay;

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={disabled}
                  className={styles.day}
                  data-outside={outside ? '' : undefined}
                  data-selected={selected ? '' : undefined}
                  data-today={isToday ? '' : undefined}
                  aria-label={formatFullDateLabel(day)}
                  aria-pressed={selected}
                  onClick={() => updateDate(day)}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right pane: Scrollable Hour | Minute | AM/PM columns */}
        <div className={styles.timePane} role="group" aria-label="Time">
          <div ref={hourColRef} className={styles.timeCol} role="group" aria-label="Hour">
            {hourOptions.map((hour) => {
              const selected = hour === displayHour;
              const label = String(hour).padStart(2, '0');
              return (
                <button
                  key={hour}
                  type="button"
                  className={styles.timeOption}
                  data-selected={selected ? '' : undefined}
                  aria-label={`${label} hour`}
                  aria-pressed={selected}
                  onClick={() => handleSelectHour(hour)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div ref={minuteColRef} className={styles.timeCol} role="group" aria-label="Minute">
            {minuteOptions.map((minute) => {
              const selected = minute === minutes;
              const label = String(minute).padStart(2, '0');
              return (
                <button
                  key={minute}
                  type="button"
                  className={styles.timeOption}
                  data-selected={selected ? '' : undefined}
                  aria-label={`${label} minutes`}
                  aria-pressed={selected}
                  onClick={() => updateTime(hours24, minute)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {clockFormat === '12h' ? (
            <div className={styles.timeCol} role="group" aria-label="AM or PM">
              {(['AM', 'PM'] as const).map((period) => {
                const selected = period === (isPm ? 'PM' : 'AM');
                return (
                  <button
                    key={period}
                    type="button"
                    className={styles.timeOption}
                    data-selected={selected ? '' : undefined}
                    aria-pressed={selected}
                    onClick={() => handleSelectPeriod(period)}
                  >
                    {period}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);

DateTimePicker.displayName = 'DateTimePicker';
