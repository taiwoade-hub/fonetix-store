import { useState, useEffect } from 'react';

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

function getEffectiveTarget(targetDate?: string): number {
  const now = Date.now();
  if (targetDate) {
    const parsed = new Date(targetDate).getTime();
    if (!Number.isNaN(parsed) && parsed > now) {
      return parsed;
    }
  }
  // Rolling daily flash sale window ending at midnight local time
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  if (endOfDay.getTime() <= now + 60_000) {
    return now + 12 * 60 * 60 * 1000;
  }
  return endOfDay.getTime();
}

function calculateRemaining(targetMs: number): TimeLeft {
  const diff = Math.max(0, targetMs - Date.now());
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { hours: totalHours, minutes, seconds };
}

export function useCountdown(targetDate?: string): TimeLeft {
  const [targetMs] = useState<number>(() => getEffectiveTarget(targetDate));
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateRemaining(targetMs));

  useEffect(() => {
    const tick = () => {
      const remaining = calculateRemaining(targetMs);
      setTimeLeft(remaining);
    };

    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetMs]);

  return timeLeft;
}
