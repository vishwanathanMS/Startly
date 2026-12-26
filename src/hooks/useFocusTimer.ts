import { useEffect, useState } from 'react';
import { useFocusStore } from '@/stores/focus.store';

/**
 * Drift-free focus timer hook driven by an absolute `endsAt` timestamp.
 */
export function useFocusTimer(defaultMinutes: 15 | 25 | 50) {
  const { activeSession, startSession, pauseSession, resumeSession, resetSession, completeSession } =
    useFocusStore();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'running') return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeSession]);

  const plannedSec = activeSession ? activeSession.plannedSec : defaultMinutes * 60;
  let remainingSec = plannedSec;

  if (activeSession?.status === 'running' && activeSession.endsAt) {
    remainingSec = Math.max(0, Math.round((activeSession.endsAt - now) / 1000));
  } else if (activeSession?.status === 'paused') {
    remainingSec = Math.max(0, activeSession.plannedSec - activeSession.elapsedSec);
  }

  useEffect(() => {
    if (activeSession?.status === 'running' && remainingSec === 0) {
      completeSession();
    }
  }, [activeSession?.status, completeSession, remainingSec]);

  return {
    status: activeSession?.status ?? 'idle',
    plannedSec,
    remainingSec,
    elapsedSec: Math.max(0, plannedSec - remainingSec),
    start: (minutes: 15 | 25 | 50 = defaultMinutes) => startSession(minutes),
    pause: pauseSession,
    resume: resumeSession,
    reset: resetSession,
  };
}
