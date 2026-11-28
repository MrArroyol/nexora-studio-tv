import React, { useEffect, useState } from 'react';

export function formatClockParts(date, use24h) {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  if (use24h) {
    const hh = String(hours).padStart(2, '0');
    return { main: `${hh}:${minutes}`, period: '', seconds, full: `${hh}:${minutes}` };
  }
  const period = hours >= 12 ? 'P. M.' : 'A. M.';
  hours = hours % 12 || 12;
  return { main: `${hours}:${minutes}`, period, seconds, full: `${hours}:${minutes} ${period}` };
}

export function formatDateSpanish(date) {
  const days = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const d = days[date.getDay()];
  const num = date.getDate();
  const m = months[date.getMonth()];
  const y = date.getFullYear();
  return {
    long: `${d} ${num} ${m}. ${y}`,
    short: `${d.slice(0, 3)} ${num} ${m}`,
  };
}

export function getGreetingSpanish(date) {
  const h = date.getHours();
  if (h < 12) return 'BUENOS DÍAS';
  if (h < 19) return 'BUENAS TARDES';
  return 'BUENAS NOCHES';
}

export function useSelfTickingTime(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export default function LiveClockText({ use24h = false, showDate = false, className = '' }) {
  const now = useSelfTickingTime(5000);
  const clock = formatClockParts(now, use24h);
  const dateFmt = formatDateSpanish(now);

  if (showDate) {
    return (
      <span className={className}>
        <span className="hidden md:inline text-[11px] uppercase tracking-wide text-slate-300 mr-2">
          {dateFmt.short}
        </span>
        <span className="tabular-nums">{clock.full}</span>
      </span>
    );
  }

  return <span className={`tabular-nums ${className}`}>{clock.full}</span>;
}
