'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { BirthdayStatus } from '@/lib/contracts';

export function useCountdown() {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const sync = useRef<{ at: number; remaining: number } | null>(null);
  const mounted = useRef(false);
  const inFlight = useRef(false);
  const lastAttempt = useRef(-Infinity);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    lastAttempt.current = performance.now();
    try {
      const response = await fetch('/api/status', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Time unavailable');
      const status: BirthdayStatus = await response.json();
      if (!mounted.current) return;
      sync.current = { at: performance.now(), remaining: status.remainingSeconds };
      setSeconds(status.remainingSeconds);
      setUnlocked(status.unlocked);
      setError(false);
    } catch {
      if (mounted.current) setError(true);
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void refresh();
    const timer = window.setInterval(() => {
      if (!sync.current) return;
      const remaining = Math.max(0, Math.ceil(sync.current.remaining - (performance.now() - sync.current.at) / 1000));
      setSeconds(remaining);
      if (!unlocked && remaining === 0 && performance.now() - lastAttempt.current > 3000) void refresh();
    }, 250);
    const resync = window.setInterval(() => { void refresh(); }, 30000);
    const onVisible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      mounted.current = false;
      window.clearInterval(timer);
      window.clearInterval(resync);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh, unlocked]);

  return { seconds, unlocked, error, refresh };
}
