import React, { useCallback, useEffect, useMemo, useState } from "react";

/**
 * Modern Limited Edition Countdown
 * Props:
 * - saleEndTime: number | string | Date   // required
 * - startTime?: number | string | Date    // optional, enables progress bar
 * - onExpire?: () => void
 * - compact?: boolean                     // optional, smaller UI
 */
const LimitedEditionCountdown = ({ saleEndTime, startTime, onExpire, compact = false }) => {
  // ---- safe parser (accepts ms/seconds timestamps, ISO strings, Date) ----
  const parseDate = (v) => {
    if (!v) return null;
    if (v instanceof Date) return isNaN(v.getTime()) ? null : v;

    if (typeof v === "number") {
      // auto-fix seconds vs milliseconds
      const ms = v < 1e12 ? v * 1000 : v;
      const d = new Date(ms);
      return isNaN(d.getTime()) ? null : d;
    }

    if (typeof v === "string") {
      // try native parse first
      let d = new Date(v);
      if (!isNaN(d.getTime())) return d;

      // handle "YYYY-MM-DD HH:mm" by normalizing to ISO
      const normalized = v.replace(" ", "T");
      d = new Date(normalized);         // assumes local timezone
      if (!isNaN(d.getTime())) return d;

      // last resort: treat as UTC
      d = new Date(normalized + "Z");
      return isNaN(d.getTime()) ? null : d;
    }
    return null;
  };

  const endDate = useMemo(() => parseDate(saleEndTime), [saleEndTime]);
  const beginDate = useMemo(() => (startTime ? parseDate(startTime) : null), [startTime]);

  const calculateTimeLeft = useCallback(() => {
    if (!endDate) return null;
    const now = Date.now();
    const diff = endDate.getTime() - now;
    if (diff <= 0) return null;

    return {
      totalMs: diff,
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }, [endDate]);

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    if (!timeLeft) {
      onExpire && onExpire();
      return;
    }
    const id = setInterval(() => {
      const next = calculateTimeLeft();
      if (next) setTimeLeft(next);
      else {
        clearInterval(id);
        setTimeLeft(null);
        onExpire && onExpire();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [calculateTimeLeft, timeLeft, onExpire]);

  // Progress (optional)
  const progressPct = useMemo(() => {
    if (!beginDate || !endDate || !timeLeft) return null;
    const total = endDate.getTime() - beginDate.getTime();
    if (total <= 0) return null;
    const elapsed = total - timeLeft.totalMs;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  }, [beginDate, endDate, timeLeft]);

  // ---------- UI ----------
  if (!saleEndTime) {
    return <div className="text-sm text-gray-500">No sale date set</div>;
  }
  if (!endDate) {
    return <div className="text-sm text-rose-600">Invalid sale end date</div>;
  }
  if (!timeLeft) {
    return (
      <div
        className="inline-flex items-center gap-2 px-3 py-2 font-semibold border rounded-xl bg-rose-50 text-rose-700 border-rose-200"
        role="status"
        aria-live="polite"
      >
        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
        Sale ended
      </div>
    );
  }

  const Box = ({ value, label }) => (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 px-3 py-2 sm:px-4 sm:py-3 min-w-[64px]">
      <div className={`font-mono tabular-nums ${compact ? "text-lg" : "text-2xl"} font-bold`}>
        {String(value).padStart(2, "0")}
      </div>
      <div className={`uppercase tracking-wide text-[10px] sm:text-xs text-gray-500`}>
        {label}
      </div>
    </div>
  );

  return (
    <div
      className={`w-full ${compact ? "p-3" : "p-4"} rounded-2xl bg-gradient-to-r from-rose-50 to-orange-50 border border-rose-100`}
      role="timer"
      aria-live="polite"
      aria-label="Sale countdown"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="font-semibold text-rose-700">
            Sale ends soon
          </span>
        </div>
        <span className="text-xs text-gray-500">
          {endDate.toLocaleString()}
        </span>
      </div>

      <div className="grid max-w-md grid-cols-4 gap-2 sm:gap-3">
        <Box value={timeLeft.days} label="Days" />
        <Box value={timeLeft.hours} label="Hours" />
        <Box value={timeLeft.minutes} label="Minutes" />
        <Box value={timeLeft.seconds} label="Seconds" />
      </div>

      {progressPct !== null && (
        <div className="mt-4">
          <div className="w-full h-2 overflow-hidden rounded-full bg-white/60 ring-1 ring-rose-100">
            <div
              className="h-full bg-rose-500/80"
              style={{ width: `${progressPct}%` }}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progressPct)}
              role="progressbar"
            />
          </div>
          <div className="mt-1 text-xs text-gray-500">
            {Math.round(progressPct)}% elapsed
          </div>
        </div>
      )}
    </div>
  );
};

export default LimitedEditionCountdown;