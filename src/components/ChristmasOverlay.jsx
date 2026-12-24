import React, { useMemo } from 'react';

const BULB_PALETTES = {
  'cafe-navidad': ['#fde68a', '#fbbf24', '#fffbeb', '#f59e0b', '#fed7aa'],
  'clasico-rojo': ['#f87171', '#fbbf24', '#34d399', '#fef08a', '#ef4444'],
  'villa-nevada': ['#e0f2fe', '#7dd3fc', '#ffffff', '#bae6fd', '#fde68a'],
  'minimal-nieve': [],
};

const FLAKE_COLORS = {
  'cafe-navidad': 'rgba(255, 250, 240, 0.88)',
  'clasico-rojo': 'rgba(255, 255, 255, 0.88)',
  'villa-nevada': 'rgba(224, 242, 254, 0.92)',
  'minimal-nieve': 'rgba(255, 255, 255, 0.85)',
};

function buildFlakes(count) {
  const arr = [];
  for (let i = 0; i < count; i += 1) {
    // Deterministic pseudo-random distribution (0 jitter across re-renders!)
    const seed1 = Math.sin((i + 1) * 12.9898) * 43758.5453;
    const seed2 = Math.sin((i + 1) * 78.233) * 19341.1234;
    const seed3 = Math.sin((i + 1) * 39.425) * 28411.7712;
    const r1 = seed1 - Math.floor(seed1);
    const r2 = seed2 - Math.floor(seed2);
    const r3 = seed3 - Math.floor(seed3);

    arr.push({
      id: i,
      leftPct: Number((r1 * 98 + 1).toFixed(2)),
      sizePx: Number((3 + r2 * 4.5).toFixed(1)),
      durSec: Number((10 + r3 * 11).toFixed(2)),
      delaySec: Number((-r1 * 18).toFixed(2)),
      driftPx: Math.round((r2 - 0.5) * 52),
      opacity: Number((0.42 + r3 * 0.48).toFixed(2)),
    });
  }
  return arr;
}

const GARLAND_BULBS = Array.from({ length: 17 }, (_, i) => {
  const t = i / 16;
  const x = 30 + t * 1220;
  // Gentle 3-arch café fairy-light swag wave along the top edge
  const archPhase = (t * 3) % 1;
  const sag = Math.sin(archPhase * Math.PI) * 14;
  return {
    id: i,
    x: Math.round(x),
    y: Math.round(7 + sag),
    dur: (2.2 + (i % 5) * 0.45).toFixed(2),
    delay: ((i % 7) * 0.34).toFixed(2),
  };
});

/**
 * Lightweight GPU-accelerated Christmas Visual Overlay for Nexora Studio TV.
 * - Pure CSS transform3d + opacity animations (zero JS loops -> smooth on Xiaomi Mi Box 3!)
 * - Never blocks pointer/remote events (pointer-events-none, z-[26] beneath top bar & modals).
 */
export default React.memo(function ChristmasOverlay({
  enabled = false,
  themeStyle = 'cafe-navidad',
  snowIntensity = 'soft',
  showLights = true,
  showCornerDecor = true,
  performanceMode = false,
}) {
  const flakeCount = useMemo(() => {
    if (!enabled || snowIntensity === 'off') return 0;
    if (performanceMode) {
      if (snowIntensity === 'heavy') return 30;
      if (snowIntensity === 'normal') return 20;
      return 13;
    }
    if (snowIntensity === 'heavy') return 52;
    if (snowIntensity === 'normal') return 34;
    return 20;
  }, [enabled, snowIntensity, performanceMode]);

  const flakes = useMemo(() => buildFlakes(flakeCount), [flakeCount]);

  if (!enabled) return null;

  const isMinimalSnow = themeStyle === 'minimal-nieve';
  const bulbColors = BULB_PALETTES[themeStyle] || BULB_PALETTES['cafe-navidad'];
  const flakeColor = FLAKE_COLORS[themeStyle] || FLAKE_COLORS['cafe-navidad'];
  const renderLights = showLights && !isMinimalSnow && bulbColors.length > 0;
  const renderCorners = showCornerDecor && !isMinimalSnow;
  const pineStroke =
    themeStyle === 'villa-nevada' ? 'rgba(186, 230, 253, 0.34)' : 'rgba(34, 197, 94, 0.34)';
  const berryFill =
    themeStyle === 'clasico-rojo'
      ? 'rgba(239, 68, 68, 0.72)'
      : themeStyle === 'villa-nevada'
        ? 'rgba(186, 230, 253, 0.7)'
        : 'rgba(251, 191, 36, 0.75)';

  return (
    <div
      data-christmas-overlay="true"
      data-christmas-style={themeStyle}
      data-christmas-snow={snowIntensity}
      data-christmas-lights={renderLights ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[26] overflow-hidden"
    >
      {/* Subtle Top Café Fairy Lights String Garland */}
      {renderLights && (
        <svg
          viewBox="0 0 1280 34"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 h-8 w-full opacity-90"
        >
          <path
            d="M 0 5 Q 213 24 426 5 Q 640 24 853 5 Q 1066 24 1280 5"
            fill="none"
            stroke="rgba(255, 245, 225, 0.22)"
            strokeWidth="1.4"
          />
          {GARLAND_BULBS.map((b, idx) => {
            const color = bulbColors[idx % bulbColors.length];
            return (
              <g key={b.id}>
                {!performanceMode && (
                  <circle
                    cx={b.x}
                    cy={b.y + 2}
                    r="8"
                    fill={color}
                    opacity="0.16"
                    className="xmas-bulb"
                    style={{
                      '--bulb-dur': `${b.dur}s`,
                      '--bulb-delay': `${b.delay}s`,
                    }}
                  />
                )}
                <circle
                  cx={b.x}
                  cy={b.y + 2}
                  r="3.1"
                  fill={color}
                  className="xmas-bulb"
                  style={{
                    '--bulb-dur': `${b.dur}s`,
                    '--bulb-delay': `${b.delay}s`,
                  }}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Delicate Translucent Top Corner Holiday Pine & Star Flourishes */}
      {renderCorners && (
        <>
          <svg
            viewBox="0 0 160 90"
            className="absolute top-0 left-0 h-20 w-36 opacity-55"
          >
            <path
              d="M -4 8 Q 36 16 74 4 M -4 18 Q 28 34 52 24 M 8 0 Q 16 32 6 58"
              fill="none"
              stroke={pineStroke}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="44" cy="14" r="3" fill={berryFill} />
            <circle cx="24" cy="27" r="2.5" fill={berryFill} />
            <circle cx="62" cy="9" r="2.2" fill="rgba(254, 243, 199, 0.72)" />
          </svg>
          <svg
            viewBox="0 0 160 90"
            className="absolute top-0 right-0 h-20 w-36 -scale-x-100 opacity-55"
          >
            <path
              d="M -4 8 Q 36 16 74 4 M -4 18 Q 28 34 52 24 M 8 0 Q 16 32 6 58"
              fill="none"
              stroke={pineStroke}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="44" cy="14" r="3" fill={berryFill} />
            <circle cx="24" cy="27" r="2.5" fill={berryFill} />
            <circle cx="62" cy="9" r="2.2" fill="rgba(254, 243, 199, 0.72)" />
          </svg>
        </>
      )}

      {/* Layered GPU-Only Falling Snowflakes */}
      {flakes.length > 0 && (
        <div className="absolute inset-0 overflow-hidden">
          {flakes.map((f) => (
            <span
              key={f.id}
              data-christmas-flake
              className="xmas-snowflake"
              style={{
                left: `${f.leftPct}%`,
                width: `${f.sizePx}px`,
                height: `${f.sizePx}px`,
                backgroundColor: flakeColor,
                boxShadow: performanceMode ? 'none' : `0 0 ${Math.round(f.sizePx * 1.6)}px ${flakeColor}`,
                '--flake-dur': `${f.durSec}s`,
                '--flake-delay': `${f.delaySec}s`,
                '--flake-drift': `${f.driftPx}px`,
                '--flake-opacity': String(f.opacity),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
});
