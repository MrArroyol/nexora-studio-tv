import React, { useState } from 'react';
import { Clock, Sparkles, Wifi } from 'lucide-react';
import { TICKER_FONT_OPTIONS } from '../data/defaults';
import LiveClockText from './LiveClockText';
import { TickerInterludeOverlay } from './TickerInterludeStage';

export default React.memo(function CommercialTicker({
  messages = [],
  businessName,
  wifiName,
  speedSec = 34,
  fontId = 'sans',
  bold = true,
  textSize = 'md',
  showClock = true,
  use24h = false,
  interludeEnabled = false,
  interludeDesign = 'broadcast-riser',
  interludeDesignMode = 'fixed',
  interludeDesignPool,
  interludeDesignReps = 1,
  interludeIntervalSec = 30,
  interludeDurationMode = 'video-auto',
  interludeDurationSec = 10,
  interludeSource = 'both',
  interludeShowTitle = true,
  interludeSize = 'md',
  interludePosition = 'ticker',
  interludeAltStartPhase = 'ticker',
  interludeTickerReps = 3,
  interludeCenterReps = 1,
  interludeSwapAudio = false,
  interludeForceBottomMuted = false,
  promos = [],
  galleryItems = [],
  manualTriggerNonce = 0,
  onManualTriggerInterlude,
  onAudioTakeoverChange,
}) {
  const [interludeActive, setInterludeActive] = useState(false);

  const validMessages = messages.map((m) => m.trim()).filter(Boolean);
  if (validMessages.length === 0 && !showClock && !interludeEnabled) return null;

  const fontPreset =
    TICKER_FONT_OPTIONS.find((f) => f.id === fontId) || TICKER_FONT_OPTIONS[0];

  const sizeClass =
    textSize === 'sm'
      ? 'text-xs'
      : textSize === 'lg'
        ? 'text-base md:text-lg'
        : 'text-sm';

  const condensedClass = fontId === 'condensed' ? 'uppercase tracking-wider' : '';

  return (
    <div className="relative w-full shrink-0">
      {/* Creative Interlude Stage (anchored above ticker, center of TV screen, or phase-alternated) */}
      <TickerInterludeOverlay
        enabled={interludeEnabled}
        designId={interludeDesign}
        designMode={interludeDesignMode}
        designPool={interludeDesignPool}
        designReps={interludeDesignReps}
        intervalSec={interludeIntervalSec}
        durationMode={interludeDurationMode}
        durationSec={interludeDurationSec}
        sourceMode={interludeSource}
        showTitle={interludeShowTitle}
        size={interludeSize}
        position={interludePosition}
        altStartPhase={interludeAltStartPhase}
        tickerReps={interludeTickerReps}
        centerReps={interludeCenterReps}
        swapAudio={interludeSwapAudio}
        forceBottomMuted={interludeForceBottomMuted}
        promos={promos}
        galleryItems={galleryItems}
        businessName={businessName}
        manualTriggerNonce={manualTriggerNonce}
        onActiveChange={setInterludeActive}
        onAudioTakeoverChange={onAudioTakeoverChange}
      />

      {/* Main Ticker Bar */}
      <div
        className={`relative flex h-12 w-full shrink-0 items-center overflow-hidden rounded-xl nexora-glass transition-all duration-300 ${
          interludeActive ? 'ring-1 ring-white/30' : ''
        }`}
      >
        {/* Left Brand Tag (clicking launches a miniature interlude on demand!) */}
        <button
          type="button"
          onClick={onManualTriggerInterlude}
          title={
            interludeEnabled
              ? 'Clic para mostrar un interludio miniatura ahora (tecla I)'
              : businessName || 'AVISOS'
          }
          className="z-10 flex h-full shrink-0 items-center gap-2 px-4 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:brightness-110 transition cursor-pointer"
          style={{ backgroundColor: 'var(--nexora-accent)' }}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span className="max-w-[160px] truncate">{businessName || 'AVISOS'}</span>
        </button>

        {/* Scrolling Track with Selected Font Family & Bold Toggle */}
        <div className="relative flex-1 overflow-hidden">
          {validMessages.length > 0 && (
            <div
              className={`nexora-ticker-track items-center text-white/95 ${sizeClass} ${
                bold ? 'font-bold' : 'font-normal'
              } ${condensedClass}`}
              style={{
                '--ticker-duration': `${Math.max(12, speedSec)}s`,
                fontFamily: fontPreset.family,
              }}
            >
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center">
                  {validMessages.map((msg, idx) => (
                    <span key={`${dup}_${idx}`} className="inline-flex items-center px-6">
                      <span>{msg}</span>
                      <span
                        className="ml-6 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--nexora-accent)' }}
                      />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Optional Wi-Fi Pill */}
        {wifiName ? (
          <div className="z-10 hidden lg:flex h-full shrink-0 items-center gap-1.5 border-l border-white/10 bg-slate-950/75 px-3.5 text-xs font-semibold text-cyan-200">
            <Wifi className="h-3.5 w-3.5 text-cyan-300" />
            <span className="max-w-[140px] truncate">{wifiName}</span>
          </div>
        ) : null}

        {/* Optional Live Clock inside the Commercial Ticker */}
        {showClock ? (
          <div className="z-10 flex h-full shrink-0 items-center gap-2 border-l border-white/12 bg-slate-950/92 px-4 tabular-nums">
            <Clock className="h-4 w-4 shrink-0" style={{ color: 'var(--nexora-accent)' }} />
            <span
              className="text-sm font-extrabold tracking-tight text-white"
              style={{ fontFamily: fontPreset.family }}
            >
              <LiveClockText use24h={use24h} />
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
});
