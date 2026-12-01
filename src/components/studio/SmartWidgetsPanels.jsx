import React, { useState } from 'react';
import {
  CalendarDays,
  Plus,
  Store,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  CalendarFortnightCard,
  FortnightCampaignCard,
  SmartScheduleCard,
} from '../SmartTimeWidgets';

const POSITIONS = [
  { id: 'top-left', label: 'Arriba Izq' },
  { id: 'top-right', label: 'Arriba Der' },
  { id: 'bottom-left', label: 'Abajo Izq' },
  { id: 'bottom-right', label: 'Abajo Der' },
];

const WEEKDAYS = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
  { id: 6, label: 'Sáb' },
  { id: 0, label: 'Dom' },
];

const EVENT_COLORS = ['#22d3ee', '#fbbf24', '#34d399', '#fb7185', '#a78bfa'];

function PlacementControls({
  position,
  onPosition,
  size,
  onSize,
  opacity,
  onOpacity,
  accentClass = 'bg-cyan-400 text-slate-950',
  rangeClass = 'accent-cyan-400',
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Posición</p>
        <div className="grid grid-cols-2 gap-1.5">
          {POSITIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPosition(p.id)}
              className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                position === p.id ? accentClass : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Tamaño</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'sm', label: 'Chico' },
            { id: 'md', label: 'Mediano' },
            { id: 'lg', label: 'Grande' },
          ].map((sz) => (
            <button
              key={sz.id}
              type="button"
              onClick={() => onSize(sz.id)}
              className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                size === sz.id ? accentClass : 'bg-white/8 text-slate-300 hover:bg-white/15'
              }`}
            >
              {sz.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold uppercase tracking-wider text-slate-300">Transparencia</span>
          <span className="font-mono text-cyan-200">{opacity}%</span>
        </div>
        <input
          type="range"
          min={25}
          max={100}
          step={5}
          value={opacity}
          onChange={(e) => onOpacity(Number(e.target.value))}
          className={`w-full ${rangeClass}`}
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * PANEL 3: CALENDARIO QUINCENAL DE 15 DÍAS Y FECHAS CLAVE
 * ============================================================================ */
export function CalendarWidgetPanel({ config, onChange, now }) {
  const [evDate, setEvDate] = useState(() => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [evTitle, setEvTitle] = useState('');
  const [evTag, setEvTag] = useState('PROMO');
  const [evColor, setEvColor] = useState(EVENT_COLORS[0]);

  const events = config.calendarWidgetEvents || [];

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate) return;
    const next = {
      id: `cal_${Date.now()}`,
      date: evDate,
      title: evTitle.trim(),
      tag: evTag.trim() || 'EVENTO',
      color: evColor,
    };
    onChange({
      ...config,
      calendarWidgetEnabled: true,
      calendarWidgetEvents: [...events, next],
    });
    setEvTitle('');
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/20 text-sky-300">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Widget Calendario 15 Días (Fechas Clave Dinámicas)
            </h3>
            <p className="text-xs text-slate-400">
              Avanza automáticamente cada día mostrando una ventana viva de 15 días, resaltando HOY y las próximas promociones o citas con cuenta regresiva.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl bg-sky-400/18 border border-sky-400/45 px-3.5 py-2 text-xs font-bold text-sky-100 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(config.calendarWidgetEnabled)}
            onChange={(e) => onChange({ ...config, calendarWidgetEnabled: e.target.checked })}
            className="h-4 w-4 accent-sky-400"
          />
          <span>Activar Calendario 15 Días</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Preview */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/35 p-4 gap-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Vista previa en vivo (avanza sola cada día)
          </p>
          <CalendarFortnightCard
            now={now}
            title={config.calendarWidgetTitle}
            events={events}
            transparentBg={Boolean(config.calendarWidgetTransparentBg)}
          />
        </div>

        {/* Title + Add Dated Event */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={config.calendarWidgetTitle || 'Próximos 15 Días'}
              onChange={(e) => onChange({ ...config, calendarWidgetTitle: e.target.value })}
              placeholder="Título del calendario"
              className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs font-semibold text-white"
            />
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={Boolean(config.calendarWidgetTransparentBg)}
                onChange={(e) =>
                  onChange({ ...config, calendarWidgetTransparentBg: e.target.checked })
                }
                className="h-3.5 w-3.5 accent-sky-400"
              />
              <span>Fondo ligero</span>
            </label>
          </div>

          <form onSubmit={handleAddEvent} className="space-y-2 border-t border-white/10 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              Programar fecha destacada en el calendario
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="rounded-xl bg-black/45 border border-white/12 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={evTag}
                onChange={(e) => setEvTag(e.target.value)}
                placeholder="Etiqueta (ej. PROMO, CITAS)"
                className="rounded-xl bg-black/45 border border-white/12 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Descripción (ej. Día de Valoración Gratis)"
                className="flex-1 rounded-xl bg-black/45 border border-white/12 px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Agregar</span>
              </button>
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-[10px] text-slate-400">Color de marca:</span>
              {EVENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEvColor(c)}
                  className={`h-5 w-5 rounded-full border-2 ${
                    evColor === c ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </form>

          {/* Events list */}
          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1 pt-1">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-black/40 border border-white/10 px-2.5 py-1.5 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: ev.color || '#22d3ee' }}
                  />
                  <span className="truncate font-semibold text-white">{ev.title}</span>
                  <span className="shrink-0 text-[10px] text-slate-400">
                    {ev.date || `+${ev.dateOffsetDays}d`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      calendarWidgetEvents: events.filter((x) => x.id !== ev.id),
                    })
                  }
                  className="text-rose-300 hover:text-rose-200 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PlacementControls
        position={config.calendarWidgetPosition || 'top-left'}
        onPosition={(v) => onChange({ ...config, calendarWidgetPosition: v })}
        size={config.calendarWidgetSize || 'md'}
        onSize={(v) => onChange({ ...config, calendarWidgetSize: v })}
        opacity={config.calendarWidgetOpacity ?? 88}
        onOpacity={(v) => onChange({ ...config, calendarWidgetOpacity: v })}
        accentClass="bg-sky-400 text-slate-950"
        rangeClass="accent-sky-400"
      />
    </section>
  );
}

/* ============================================================================
 * PANEL 4: CAMPAÑA QUINCENAL AUTOMÁTICA (ROTA CADA 15 DÍAS)
 * ============================================================================ */
export function FortnightWidgetPanel({ config, onChange, now }) {
  const campaigns = config.fortnightWidgetCampaigns || [];

  const updateCampaign = (id, patch) => {
    onChange({
      ...config,
      fortnightWidgetCampaigns: campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const addCampaign = () => {
    const num = campaigns.length + 1;
    const next = {
      id: `fn_${Date.now()}`,
      label: `Quincena ${num} (Ciclo 15 días)`,
      highlight: '-15%',
      title: `Promoción Quincena ${num}`,
      subtitle: 'Válido durante este bloque de 15 días',
      badge: `QUINCENA ${num}`,
      accent: EVENT_COLORS[num % EVENT_COLORS.length],
    };
    onChange({
      ...config,
      fortnightWidgetEnabled: true,
      fortnightWidgetCampaigns: [...campaigns, next],
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Widget Campaña Quincenal Automática (Ciclos de 15 Días)
            </h3>
            <p className="text-xs text-slate-400">
              Cambia automáticamente tu oferta cada 15 días (1ª y 2ª quincena del mes o bloques rotativos exactos de 15 días) con barra de vigencia y alerta en los últimos 3 días.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl bg-amber-400/18 border border-amber-400/45 px-3.5 py-2 text-xs font-bold text-amber-100 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(config.fortnightWidgetEnabled)}
            onChange={(e) => onChange({ ...config, fortnightWidgetEnabled: e.target.checked })}
            className="h-4 w-4 accent-amber-400"
          />
          <span>Activar Campaña 15 Días</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Preview + Cycle Mode */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/35 p-4 flex flex-col items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Vista previa activa hoy
          </p>
          <FortnightCampaignCard
            now={now}
            mode={config.fortnightWidgetMode || 'calendar-quincena'}
            startDate={config.fortnightWidgetStartDate || ''}
            campaigns={campaigns}
          />
          <div className="w-full space-y-2 pt-2 border-t border-white/10">
            <p className="text-[10px] font-bold uppercase text-amber-200">Tipo de ciclo de 15 días</p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'calendar-quincena', label: 'Quincena (1–15 / 16–31)' },
                { id: 'rolling-15d', label: 'Bloques exactos 15 días' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChange({ ...config, fortnightWidgetMode: m.id })}
                  className={`rounded-lg py-1.5 px-2 text-[11px] font-bold transition ${
                    (config.fortnightWidgetMode || 'calendar-quincena') === m.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/8 text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {(config.fortnightWidgetMode || 'calendar-quincena') === 'rolling-15d' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 shrink-0">Fecha inicio ciclo:</span>
                <input
                  type="date"
                  value={config.fortnightWidgetStartDate || ''}
                  onChange={(e) =>
                    onChange({ ...config, fortnightWidgetStartDate: e.target.value })
                  }
                  className="flex-1 rounded-lg bg-black/45 border border-white/15 px-2.5 py-1 text-xs text-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* Campaigns Editor */}
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Campañas programadas ({campaigns.length})
            </p>
            <button
              type="button"
              onClick={addCampaign}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
            >
              <Plus className="h-3 w-3" />
              <span>Añadir quincena</span>
            </button>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {campaigns.map((camp, idx) => (
              <div
                key={camp.id}
                className="rounded-xl bg-black/40 border border-white/10 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-amber-200">
                    Bloque #{idx + 1} · {idx === 0 ? 'Días 1–15' : idx === 1 ? 'Días 16–31' : `Ciclo ${idx + 1}`}
                  </span>
                  <div className="flex items-center gap-1">
                    {EVENT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateCampaign(camp.id, { accent: c })}
                        className={`h-4 w-4 rounded-full border ${
                          camp.accent === c ? 'border-white scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    {campaigns.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            fortnightWidgetCampaigns: campaigns.filter((x) => x.id !== camp.id),
                          })
                        }
                        className="ml-1 text-rose-300 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    value={camp.highlight || ''}
                    onChange={(e) => updateCampaign(camp.id, { highlight: e.target.value })}
                    placeholder="-20% / 2x1"
                    className="rounded-lg bg-black/50 border border-white/12 px-2 py-1.5 text-xs font-bold text-white"
                  />
                  <input
                    type="text"
                    value={camp.badge || ''}
                    onChange={(e) => updateCampaign(camp.id, { badge: e.target.value })}
                    placeholder="QUINCENA 1"
                    className="col-span-2 rounded-lg bg-black/50 border border-white/12 px-2 py-1.5 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={camp.title || ''}
                  onChange={(e) => updateCampaign(camp.id, { title: e.target.value })}
                  placeholder="Título de la promoción"
                  className="w-full rounded-lg bg-black/50 border border-white/12 px-2.5 py-1.5 text-xs font-semibold text-white"
                />
                <input
                  type="text"
                  value={camp.subtitle || ''}
                  onChange={(e) => updateCampaign(camp.id, { subtitle: e.target.value })}
                  placeholder="Subtítulo / vigencia"
                  className="w-full rounded-lg bg-black/50 border border-white/12 px-2.5 py-1.5 text-[11px] text-slate-200"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <PlacementControls
        position={config.fortnightWidgetPosition || 'bottom-right'}
        onPosition={(v) => onChange({ ...config, fortnightWidgetPosition: v })}
        size={config.fortnightWidgetSize || 'md'}
        onSize={(v) => onChange({ ...config, fortnightWidgetSize: v })}
        opacity={config.fortnightWidgetOpacity ?? 90}
        onOpacity={(v) => onChange({ ...config, fortnightWidgetOpacity: v })}
        accentClass="bg-amber-400 text-slate-950"
        rangeClass="accent-amber-400"
      />
    </section>
  );
}

/* ============================================================================
 * PANEL 5: HORARIO ABIERTO/CERRADO + MENSAJES POR TURNO + CLIMA + AVISO TEMPORAL
 * ============================================================================ */
export function ScheduleWidgetPanel({ config, onChange, now, weather }) {
  const openDays = config.scheduleWidgetOpenDays || [1, 2, 3, 4, 5, 6];

  const toggleDay = (d) => {
    const next = openDays.includes(d) ? openDays.filter((x) => x !== d) : [...openDays, d];
    onChange({ ...config, scheduleWidgetOpenDays: next });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/20 text-teal-300">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Widget Estado Vivo, Turnos (Mañana/Tarde/Noche) y Aviso Temporal
            </h3>
            <p className="text-xs text-slate-400">
              Informa automáticamente si estás Abierto/Cerrado, cambia el mensaje según la hora del día, muestra el clima y permite programar un aviso temporal con fecha de expiración.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl bg-teal-400/18 border border-teal-400/45 px-3.5 py-2 text-xs font-bold text-teal-100 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(config.scheduleWidgetEnabled)}
            onChange={(e) => onChange({ ...config, scheduleWidgetEnabled: e.target.checked })}
            className="h-4 w-4 accent-teal-400"
          />
          <span>Activar Estado y Turnos</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Preview */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/35 p-4 gap-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Vista previa en vivo según tu hora actual
          </p>
          <SmartScheduleCard
            now={now}
            openHour={config.scheduleWidgetOpenHour ?? 9}
            closeHour={config.scheduleWidgetCloseHour ?? 20}
            openDays={openDays}
            morningMsg={config.scheduleWidgetMorningMsg}
            afternoonMsg={config.scheduleWidgetAfternoonMsg}
            eveningMsg={config.scheduleWidgetEveningMsg}
            contact={config.scheduleWidgetContact}
            showWeather={config.scheduleWidgetShowWeather !== false}
            weather={weather}
            specialNote={config.scheduleWidgetSpecialNote}
            specialUntil={config.scheduleWidgetSpecialUntil}
          />
          <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={config.scheduleWidgetShowWeather !== false}
              onChange={(e) =>
                onChange({ ...config, scheduleWidgetShowWeather: e.target.checked })
              }
              className="h-3.5 w-3.5 accent-teal-400"
            />
            <span>Mostrar temperatura actual en vivo</span>
          </label>
        </div>

        {/* Hours, Days, Shift Messages & Expiring Special Notice */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400">Hora apertura (0–23)</label>
              <input
                type="number"
                min={0}
                max={23}
                value={config.scheduleWidgetOpenHour ?? 9}
                onChange={(e) =>
                  onChange({ ...config, scheduleWidgetOpenHour: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl bg-black/45 border border-white/12 px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-400">Hora cierre (1–24)</label>
              <input
                type="number"
                min={1}
                max={24}
                value={config.scheduleWidgetCloseHour ?? 20}
                onChange={(e) =>
                  onChange({ ...config, scheduleWidgetCloseHour: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl bg-black/45 border border-white/12 px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase text-slate-400">Días de servicio</p>
            <div className="flex flex-wrap gap-1">
              {WEEKDAYS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    openDays.includes(d.id)
                      ? 'bg-teal-400 text-slate-950'
                      : 'bg-white/8 text-slate-400'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <input
              type="text"
              value={config.scheduleWidgetMorningMsg || ''}
              onChange={(e) => onChange({ ...config, scheduleWidgetMorningMsg: e.target.value })}
              placeholder="Mensaje Mañana (5am – 12pm)"
              className="w-full rounded-xl bg-black/45 border border-white/12 px-3 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={config.scheduleWidgetAfternoonMsg || ''}
              onChange={(e) =>
                onChange({ ...config, scheduleWidgetAfternoonMsg: e.target.value })
              }
              placeholder="Mensaje Tarde (12pm – 7pm)"
              className="w-full rounded-xl bg-black/45 border border-white/12 px-3 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={config.scheduleWidgetEveningMsg || ''}
              onChange={(e) => onChange({ ...config, scheduleWidgetEveningMsg: e.target.value })}
              placeholder="Mensaje Noche (7pm en adelante)"
              className="w-full rounded-xl bg-black/45 border border-white/12 px-3 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={config.scheduleWidgetContact || ''}
              onChange={(e) => onChange({ ...config, scheduleWidgetContact: e.target.value })}
              placeholder="Pie / WhatsApp / Teléfono de citas"
              className="w-full rounded-xl bg-black/45 border border-white/12 px-3 py-1.5 text-xs text-cyan-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-white/10">
            <input
              type="text"
              value={config.scheduleWidgetSpecialNote || ''}
              onChange={(e) => onChange({ ...config, scheduleWidgetSpecialNote: e.target.value })}
              placeholder="Aviso temporal (ej. Festivo / Horario especial)"
              className="sm:col-span-2 rounded-xl bg-black/45 border border-amber-400/30 px-3 py-1.5 text-xs text-amber-100 placeholder-slate-500"
            />
            <input
              type="date"
              title="Mostrar hasta esta fecha"
              value={config.scheduleWidgetSpecialUntil || ''}
              onChange={(e) => onChange({ ...config, scheduleWidgetSpecialUntil: e.target.value })}
              className="rounded-xl bg-black/45 border border-amber-400/30 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>
      </div>

      <PlacementControls
        position={config.scheduleWidgetPosition || 'top-right'}
        onPosition={(v) => onChange({ ...config, scheduleWidgetPosition: v })}
        size={config.scheduleWidgetSize || 'md'}
        onSize={(v) => onChange({ ...config, scheduleWidgetSize: v })}
        opacity={config.scheduleWidgetOpacity ?? 88}
        onOpacity={(v) => onChange({ ...config, scheduleWidgetOpacity: v })}
        accentClass="bg-teal-400 text-slate-950"
        rangeClass="accent-teal-400"
      />
    </section>
  );
}
