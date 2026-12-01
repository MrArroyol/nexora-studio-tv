import React, { useMemo } from 'react';
import {
  CalendarDays,
  Clock,
  CloudSun,
  Flame,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import { useSelfTickingTime } from './LiveClockText';

const MONTHS_SHORT = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const DAYS_SHORT = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(base, offset) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
  return d;
}

function formatHourAmPm(h) {
  const hr = Number(h) || 0;
  const period = hr >= 12 ? 'PM' : 'AM';
  const h12 = hr % 12 === 0 ? 12 : hr % 12;
  return `${h12}:00 ${period}`;
}

function getCornerClass(position = 'top-left') {
  if (position === 'top-right') return 'top-16 right-5';
  if (position === 'bottom-left') return 'bottom-16 left-5';
  if (position === 'bottom-right') return 'bottom-16 right-5';
  return 'top-16 left-5';
}

function getScaleClass(size = 'md') {
  if (size === 'sm') return 'scale-90';
  if (size === 'lg') return 'scale-110';
  return 'scale-100';
}

function getOriginClass(position = 'top-left') {
  if (position === 'top-right') return 'origin-top-right';
  if (position === 'bottom-left') return 'origin-bottom-left';
  if (position === 'bottom-right') return 'origin-bottom-right';
  return 'origin-top-left';
}

/* ============================================================================
 * WIDGET 3: CALENDARIO QUINCENAL DE 15 DÍAS Y FECHAS CLAVE
 * ============================================================================ */
export function CalendarFortnightCard({
  now,
  title = 'Próximos 15 Días',
  events = [],
  transparentBg = false,
}) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayIso = toIsoDate(today);

  // Build 15 rolling days (today .. today + 14) and map events cleanly
  const { days, nextEvent } = useMemo(() => {
    const eventByIso = new Map();
    const normalizedEvents = [];

    for (const ev of events || []) {
      if (!ev || !ev.title) continue;
      let targetDate = null;
      if (ev.date && /^\d{4}-\d{2}-\d{2}$/.test(ev.date)) {
        const [yy, mm, dd] = ev.date.split('-').map(Number);
        targetDate = new Date(yy, mm - 1, dd);
      } else if (Number.isFinite(Number(ev.dateOffsetDays))) {
        targetDate = addDays(today, Number(ev.dateOffsetDays));
      }
      if (!targetDate) continue;
      const iso = toIsoDate(targetDate);
      const diffDays = Math.round((targetDate.getTime() - today.getTime()) / 86400000);
      const item = { ...ev, iso, dateObj: targetDate, diffDays };
      if (!eventByIso.has(iso)) eventByIso.set(iso, item);
      if (diffDays >= 0 && diffDays < 15) {
        normalizedEvents.push(item);
      }
    }

    normalizedEvents.sort((a, b) => a.diffDays - b.diffDays);

    const grid = [];
    for (let i = 0; i < 15; i += 1) {
      const d = addDays(today, i);
      const iso = toIsoDate(d);
      grid.push({
        iso,
        dayNum: d.getDate(),
        dayShort: DAYS_SHORT[d.getDay()],
        monthShort: MONTHS_SHORT[d.getMonth()],
        isToday: iso === todayIso,
        event: eventByIso.get(iso) || null,
      });
    }

    return {
      days: grid,
      nextEvent: normalizedEvents[0] || null,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayIso, events]);

  const startLabel = `${days[0].dayNum} ${days[0].monthShort}`;
  const endLabel = `${days[14].dayNum} ${days[14].monthShort}`;

  return (
    <div
      className={`w-[272px] rounded-2xl p-3 text-white ${
        transparentBg
          ? 'bg-slate-950/45 border border-white/18'
          : 'nexora-glass shadow-2xl shadow-black/70'
      }`}
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-1.5 min-w-0">
          <CalendarDays className="h-4 w-4 shrink-0" style={{ color: 'var(--nexora-accent)' }} />
          <span className="truncate text-[11px] font-extrabold uppercase tracking-wider text-white">
            {title || 'Próximos 15 Días'}
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-cyan-200">
          {startLabel} – {endLabel}
        </span>
      </div>

      {/* 3 x 5 Rolling 15-Day Calendar Matrix */}
      <div className="mt-2.5 grid grid-cols-5 gap-1.5">
        {days.map((d) => {
          const ev = d.event;
          return (
            <div
              key={d.iso}
              className={`relative flex flex-col items-center justify-center rounded-lg py-1 text-center border transition ${
                d.isToday
                  ? 'border-cyan-300 bg-cyan-400/25 text-white'
                  : ev
                    ? 'border-white/25 bg-white/10 text-white'
                    : 'border-white/6 bg-black/30 text-slate-300'
              }`}
              style={ev && !d.isToday ? { borderColor: ev.color || 'var(--nexora-accent)' } : undefined}
            >
              <span className="text-[8px] font-bold uppercase tracking-wider opacity-75">
                {d.dayShort}
              </span>
              <span className="text-xs font-black leading-tight tabular-nums">{d.dayNum}</span>
              {ev ? (
                <span
                  className="mt-0.5 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: ev.color || 'var(--nexora-accent)' }}
                />
              ) : d.isToday ? (
                <span className="mt-0.5 text-[7px] font-black uppercase text-cyan-200">HOY</span>
              ) : (
                <span className="mt-0.5 h-1.5 w-1.5" />
              )}
            </div>
          );
        })}
      </div>

      {/* Next Upcoming Scheduled Event inside this 15-day window */}
      {nextEvent ? (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-black/45 border border-white/10 px-2.5 py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="rounded px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-slate-950"
                style={{ backgroundColor: nextEvent.color || 'var(--nexora-accent)' }}
              >
                {nextEvent.tag || 'EVENTO'}
              </span>
              <span className="text-[10px] font-bold text-slate-300">
                {nextEvent.diffDays === 0
                  ? '¡ES HOY!'
                  : nextEvent.diffDays === 1
                    ? 'Mañana'
                    : `En ${nextEvent.diffDays} días · ${nextEvent.dateObj.getDate()} ${MONTHS_SHORT[nextEvent.dateObj.getMonth()]}`}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs font-bold text-white">{nextEvent.title}</p>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-center text-[10px] text-slate-400">
          Sin fechas especiales en los próximos 15 días
        </p>
      )}
    </div>
  );
}

export const CalendarFortnightWidget = React.memo(function CalendarFortnightWidget({
  enabled = false,
  position = 'top-left',
  size = 'md',
  opacity = 88,
  transparentBg = false,
  title = 'Próximos 15 Días',
  events = [],
}) {
  const now = useSelfTickingTime(60000);
  if (!enabled) return null;

  return (
    <div
      data-widget="calendar-15d"
      className={`pointer-events-none fixed z-30 ${getCornerClass(position)} ${getScaleClass(size)} ${getOriginClass(position)}`}
      style={{ opacity: Math.min(1, Math.max(0.25, (Number(opacity) || 88) / 100)) }}
    >
      <CalendarFortnightCard
        now={now}
        title={title}
        events={events}
        transparentBg={transparentBg}
      />
    </div>
  );
});

/* ============================================================================
 * WIDGET 4: CAMPAÑA QUINCENAL AUTOMÁTICA (ROTA SOLA CADA 15 DÍAS)
 * ============================================================================ */
export function FortnightCampaignCard({
  now,
  mode = 'calendar-quincena',
  startDate = '',
  campaigns = [],
}) {
  const activeList = (campaigns || []).filter(Boolean);
  const info = useMemo(() => {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthName = MONTHS_SHORT[today.getMonth()];

    if (mode === 'rolling-15d' && activeList.length > 0) {
      let anchor = new Date(today.getFullYear(), today.getMonth(), 1);
      if (startDate && /^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        const [yy, mm, dd] = startDate.split('-').map(Number);
        anchor = new Date(yy, mm - 1, dd);
      }
      const rawDiff = Math.floor((today.getTime() - anchor.getTime()) / 86400000);
      const safeDiff = rawDiff >= 0 ? rawDiff : 0;
      const cycleIndex = Math.floor(safeDiff / 15) % activeList.length;
      const dayInCycle = (safeDiff % 15) + 1;
      const daysLeft = 15 - (safeDiff % 15);
      const blockStart = addDays(today, -(safeDiff % 15));
      const blockEnd = addDays(blockStart, 14);
      const rangeLabel = `${blockStart.getDate()} ${MONTHS_SHORT[blockStart.getMonth()]} – ${blockEnd.getDate()} ${MONTHS_SHORT[blockEnd.getMonth()]}`;
      return {
        campaign: activeList[cycleIndex] || activeList[0],
        dayInCycle,
        totalDays: 15,
        daysLeft,
        rangeLabel,
        pct: Math.min(100, Math.round((dayInCycle / 15) * 100)),
      };
    }

    // Default: Calendar Fortnight (1ª Quincena days 1..15, 2ª Quincena days 16..end-of-month)
    const dayOfMonth = today.getDate();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const isFirstHalf = dayOfMonth <= 15;
    const totalDays = isFirstHalf ? 15 : daysInMonth - 15;
    const dayInCycle = isFirstHalf ? dayOfMonth : dayOfMonth - 15;
    const daysLeft = totalDays - dayInCycle + 1;
    const idx = isFirstHalf ? 0 : activeList.length > 1 ? 1 : 0;
    const rangeLabel = isFirstHalf
      ? `1 – 15 ${monthName}`
      : `16 – ${daysInMonth} ${monthName}`;

    return {
      campaign: activeList[idx] || {
        badge: isFirstHalf ? '1ª QUINCENA' : '2ª QUINCENA',
        highlight: '-20%',
        title: 'Promoción Quincenal',
        subtitle: 'Consulta condiciones en recepción',
        accent: '#22d3ee',
      },
      dayInCycle,
      totalDays,
      daysLeft,
      rangeLabel,
      pct: Math.min(100, Math.round((dayInCycle / Math.max(1, totalDays)) * 100)),
    };
  }, [now, mode, startDate, activeList]);

  const { campaign, daysLeft, rangeLabel, pct } = info;
  const accent = campaign.accent || 'var(--nexora-accent)';
  const urgent = daysLeft <= 3;

  return (
    <div
      className="w-[264px] overflow-hidden rounded-2xl nexora-glass shadow-2xl shadow-black/75 border"
      style={{ borderColor: accent }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-950"
        style={{ backgroundColor: accent }}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Tag className="h-3 w-3 shrink-0" />
          <span>{campaign.badge || 'CAMPAÑA 15 DÍAS'}</span>
        </span>
        <span className="shrink-0 opacity-90">{rangeLabel}</span>
      </div>

      <div className="p-3 space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          {campaign.highlight && (
            <span
              className="text-3xl font-black tracking-tight leading-none"
              style={{ color: accent }}
            >
              {campaign.highlight}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
              urgent
                ? 'bg-rose-500/25 border border-rose-400/50 text-rose-200'
                : 'bg-white/10 text-slate-200'
            }`}
          >
            {urgent && <Flame className="h-3 w-3 text-rose-300" />}
            <span>
              {daysLeft === 1
                ? '¡Último día!'
                : urgent
                  ? `¡Últimos ${daysLeft} días!`
                  : `Quedan ${daysLeft} días`}
            </span>
          </span>
        </div>

        <div>
          <p className="text-sm font-extrabold text-white leading-tight">{campaign.title}</p>
          {campaign.subtitle && (
            <p className="mt-0.5 text-[11px] text-slate-300/85 leading-snug">
              {campaign.subtitle}
            </p>
          )}
        </div>

        <div className="space-y-1 pt-0.5">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: accent }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px] text-slate-400">
            <span>Ciclo activo de 15 días</span>
            <span>{pct}% transcurrido</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const FortnightCampaignWidget = React.memo(function FortnightCampaignWidget({
  enabled = false,
  position = 'bottom-right',
  size = 'md',
  opacity = 90,
  mode = 'calendar-quincena',
  startDate = '',
  campaigns = [],
}) {
  const now = useSelfTickingTime(60000);
  if (!enabled) return null;

  return (
    <div
      data-widget="fortnight-15d"
      className={`pointer-events-none fixed z-30 ${getCornerClass(position)} ${getScaleClass(size)} ${getOriginClass(position)}`}
      style={{ opacity: Math.min(1, Math.max(0.25, (Number(opacity) || 90) / 100)) }}
    >
      <FortnightCampaignCard
        now={now}
        mode={mode}
        startDate={startDate}
        campaigns={campaigns}
      />
    </div>
  );
});

/* ============================================================================
 * WIDGET 5: ESTADO ABIERTO/CERRADO + MENSAJE POR TURNO + CLIMA + AVISO TEMPORAL
 * ============================================================================ */
export function SmartScheduleCard({
  now,
  openHour = 9,
  closeHour = 20,
  openDays = [1, 2, 3, 4, 5, 6],
  morningMsg = '',
  afternoonMsg = '',
  eveningMsg = '',
  contact = '',
  showWeather = true,
  weather = null,
  specialNote = '',
  specialUntil = '',
}) {
  const day = now.getDay();
  const hour = now.getHours();
  const mins = now.getMinutes();
  const openH = Number(openHour) || 9;
  const closeH = Number(closeHour) || 20;
  const isOpenDay = (openDays || []).includes(day);
  const currentMinutes = hour * 60 + mins;
  const openMinutes = openH * 60;
  const closeMinutes = closeH * 60;

  let statusKind = 'closed'; // 'open' | 'closing-soon' | 'closed'
  let statusText = 'CERRADO';
  let statusSub = `Abrimos a las ${formatHourAmPm(openH)}`;

  if (isOpenDay && currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
    const minsLeft = closeMinutes - currentMinutes;
    if (minsLeft <= 60) {
      statusKind = 'closing-soon';
      statusText = 'CIERRA PRONTO';
      statusSub = `Cierra en ${minsLeft} min (${formatHourAmPm(closeH)})`;
    } else {
      statusKind = 'open';
      statusText = 'ABIERTO AHORA';
      statusSub = `Hasta las ${formatHourAmPm(closeH)}`;
    }
  }

  const slotLabel = hour >= 5 && hour < 12 ? 'MAÑANA' : hour >= 12 && hour < 19 ? 'TARDE' : 'NOCHE';
  const dynamicMsg =
    hour >= 5 && hour < 12
      ? morningMsg || '¡Buenos días! Bienvenidos'
      : hour >= 12 && hour < 19
        ? afternoonMsg || '¡Buenas tardes! Pregunta por nuestras promociones'
        : eveningMsg || '¡Buenas noches! Gracias por visitarnos';

  // Optional temporary notice (auto-expires after `specialUntil` YYYY-MM-DD)
  let showSpecial = Boolean(specialNote && specialNote.trim());
  if (showSpecial && specialUntil && /^\d{4}-\d{2}-\d{2}$/.test(specialUntil)) {
    const todayIso = toIsoDate(now);
    if (todayIso > specialUntil) showSpecial = false;
  }

  const statusPillClass =
    statusKind === 'open'
      ? 'bg-emerald-400/20 border-emerald-400/45 text-emerald-200'
      : statusKind === 'closing-soon'
        ? 'bg-amber-400/20 border-amber-400/45 text-amber-200'
        : 'bg-rose-500/20 border-rose-400/40 text-rose-200';

  const dotClass =
    statusKind === 'open'
      ? 'bg-emerald-400'
      : statusKind === 'closing-soon'
        ? 'bg-amber-400'
        : 'bg-rose-400';

  return (
    <div className="w-[264px] rounded-2xl nexora-glass p-3 text-white shadow-2xl shadow-black/70 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider ${statusPillClass}`}
        >
          <span className={`h-2 w-2 rounded-full ${dotClass}`} />
          <span>{statusText}</span>
        </span>
        {showWeather && weather ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-200">
            <CloudSun className="h-3.5 w-3.5 text-amber-300" />
            <span>{Math.round(weather.temp)}°C</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400">
            <Clock className="h-3 w-3" />
            <span>{slotLabel}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
        <Store className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
        <span className="truncate font-semibold">{statusSub}</span>
      </div>

      <p className="rounded-xl bg-black/35 border border-white/10 px-2.5 py-2 text-xs font-semibold text-white leading-snug">
        {dynamicMsg}
      </p>

      {showSpecial && (
        <div className="flex items-start gap-1.5 rounded-xl bg-amber-400/15 border border-amber-400/35 px-2.5 py-1.5 text-[10px] font-bold text-amber-100">
          <Sparkles className="h-3 w-3 shrink-0 mt-0.5 text-amber-300" />
          <span>{specialNote}</span>
        </div>
      )}

      {contact && (
        <p className="truncate text-[10px] font-semibold text-cyan-200/85 px-0.5">
          {contact}
        </p>
      )}
    </div>
  );
}

export const SmartScheduleWidget = React.memo(function SmartScheduleWidget({
  enabled = false,
  position = 'top-right',
  size = 'md',
  opacity = 88,
  openHour = 9,
  closeHour = 20,
  openDays = [1, 2, 3, 4, 5, 6],
  morningMsg = '',
  afternoonMsg = '',
  eveningMsg = '',
  contact = '',
  showWeather = true,
  weather = null,
  specialNote = '',
  specialUntil = '',
}) {
  const now = useSelfTickingTime(60000);
  if (!enabled) return null;

  return (
    <div
      data-widget="smart-schedule"
      className={`pointer-events-none fixed z-30 ${getCornerClass(position)} ${getScaleClass(size)} ${getOriginClass(position)}`}
      style={{ opacity: Math.min(1, Math.max(0.25, (Number(opacity) || 88) / 100)) }}
    >
      <SmartScheduleCard
        now={now}
        openHour={openHour}
        closeHour={closeHour}
        openDays={openDays}
        morningMsg={morningMsg}
        afternoonMsg={afternoonMsg}
        eveningMsg={eveningMsg}
        contact={contact}
        showWeather={showWeather}
        weather={weather}
        specialNote={specialNote}
        specialUntil={specialUntil}
      />
    </div>
  );
});
