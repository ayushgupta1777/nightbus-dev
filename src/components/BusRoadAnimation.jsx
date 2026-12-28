// ==================== src/components/BusRoadAnimation.jsx ====================
import React, { useState, useEffect } from 'react';

const KEYFRAMES = `
@keyframes nightbusRoadScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-64px); }
}
@keyframes nightbusSceneLoop {
  0% { transform: translateX(0px); }
  100% { transform: translateX(-960px); }
}
@keyframes nightbusBounce {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-0.6px); }
}
@keyframes nightbusCruise {
  0% { transform: translateX(-14px); }
  50% { transform: translateX(16px); }
  100% { transform: translateX(-14px); }
}
@keyframes nightbusWheelSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes nightbusWaterShimmer {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.95; }
}
@keyframes nightbusPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.55; transform: scale(1.22); }
}
`;

const JOURNEY_STAGES = [
  { icon: '🏔️', name: 'Misty Hills & Waterfall' },
  { icon: '🚧', name: 'Expressway Toll Plaza' },
  { icon: '🍛', name: 'NightBus Food Junction' },
  { icon: '🛕', name: 'Sacred Shri Mandir' },
  { icon: '🌉', name: 'Ganga River Steel Bridge' },
  { icon: '🛣️', name: 'City Highway Approach' },
];

export const NightBusHighwayStrip = ({
  variant = 'night', // 'night' | 'saffron' | 'loader'
  durationSec = 3.2,
  label = 'NIGHT BUS • EXPRESSWAY LIVE',
  routeAd = '',
}) => {
  const isLoader = variant === 'loader';
  const [skyMode, setSkyMode] = useState(variant === 'saffron' ? 'saffron' : 'night'); // 'night' | 'day' | 'saffron'
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (isLoader) return;
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % JOURNEY_STAGES.length);
    }, 6000); // 6 milestones × 6s = 36s journey cycle
    return () => clearInterval(timer);
  }, [isLoader]);

  const isDay = skyMode === 'day';
  const isSaffron = skyMode === 'saffron';

  const bgGradient = isSaffron
    ? 'linear-gradient(180deg, #431407 0%, #9a3412 45%, #ea580c 100%)'
    : isDay
    ? 'linear-gradient(180deg, #0284c7 0%, #38bdf8 50%, #bae6fd 82%, #dcfce7 100%)'
    : 'linear-gradient(180deg, #020617 0%, #0f172a 52%, #1e1b4b 100%)';

  const roadSurface = isDay ? '#334155' : '#1e293b';
  const shoulderColor = isSaffron ? '#7c2d12' : isDay ? '#15803d' : '#0f172a';
  const busBody = isSaffron ? '#fff7ed' : '#f8fafc';
  const busStripe = isSaffron ? '#f97316' : isDay ? '#0284c7' : '#f59e0b';
  const busAccent = isSaffron ? '#ea580c' : isDay ? '#0f172a' : '#4f46e5';
  const currentStage = JOURNEY_STAGES[stageIdx];

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: isLoader ? '20px' : '20px',
        background: bgGradient,
        border: isSaffron
          ? '1.5px solid rgba(254, 215, 170, 0.48)'
          : isDay
          ? '1.5px solid rgba(186, 230, 253, 0.8)'
          : '1.5px solid rgba(129, 140, 248, 0.4)',
        padding: isLoader ? '18px 16px 14px' : '11px 13px 10px',
        boxShadow: isSaffron
          ? '0 10px 26px rgba(234, 88, 12, 0.25)'
          : '0 12px 28px rgba(15, 23, 42, 0.34)',
      }}
    >
      <style>{KEYFRAMES}</style>

      {/* Top Personalized Traveler Header + Admin Route Ad + Day/Night Switch */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: isLoader ? '10px' : '6px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#34d399',
              boxShadow: '0 0 8px #34d399',
              animation: 'nightbusPulse 1.6s ease-in-out infinite',
            }}
          />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 900,
              letterSpacing: '0.5px',
              color: isDay ? '#0f172a' : '#ffffff',
              backgroundColor: isDay ? 'rgba(255,255,255,0.68)' : 'rgba(15,23,42,0.55)',
              padding: '3px 9px',
              borderRadius: '99px',
              border: isDay ? '1px solid rgba(15,23,42,0.12)' : '1px solid rgba(165,180,252,0.35)',
              textTransform: 'uppercase',
            }}
          >
            🚌 {label}
          </span>
          {!isLoader && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                backgroundColor: isDay ? 'rgba(15,23,42,0.78)' : 'rgba(255,255,255,0.12)',
                color: '#fde68a',
                padding: '2px 8px',
                borderRadius: '99px',
              }}
            >
              {currentStage.icon} {currentStage.name}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {routeAd && (
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: 800,
                backgroundColor: isDay ? 'rgba(255,255,255,0.85)' : 'rgba(255, 255, 255, 0.14)',
                color: isDay ? '#9a3412' : '#fde68a',
                padding: '2px 8px',
                borderRadius: '99px',
                border: '1px solid rgba(253, 230, 138, 0.45)',
              }}
            >
              🛣️ {routeAd}
            </span>
          )}
          {!isLoader && (
            <button
              type="button"
              onClick={() => setSkyMode((m) => (m === 'day' ? 'night' : 'day'))}
              style={{
                border: 'none',
                borderRadius: '99px',
                padding: '2px 8px',
                fontSize: '9.5px',
                fontWeight: 900,
                cursor: 'pointer',
                backgroundColor: isDay ? '#0f172a' : '#fef3c7',
                color: isDay ? '#fde047' : '#92400e',
              }}
            >
              {isDay ? '☀️ Day View' : '🌙 Night View'}
            </button>
          )}
        </div>
      </div>

      {/* Scenic 38-Second Multi-Landmark Highway Scene */}
      <div style={{ position: 'relative', height: isLoader ? '78px' : '102px', width: '100%' }}>
        <svg
          viewBox="0 0 460 100"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: '10px' }}
        >
          <defs>
            <linearGradient id="headlightGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fef08a" stopOpacity={isDay ? '0.18' : '0.72'} />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="coachShell" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="65%" stopColor={busBody} />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
          </defs>

          {/* Celestial Sun (Day) or Crescent Moon & Stars (Night) */}
          {isDay ? (
            <g>
              <circle cx="362" cy="17" r="10.5" fill="#fde047" opacity="0.95" />
              <circle cx="362" cy="17" r="14.5" fill="#fef08a" opacity="0.28" />
              <ellipse cx="105" cy="14" rx="22" ry="6" fill="#ffffff" opacity="0.68" />
              <ellipse cx="255" cy="11" rx="26" ry="6.5" fill="#ffffff" opacity="0.58" />
            </g>
          ) : (
            <g>
              <circle cx="362" cy="16" r="8.5" fill="#fef3c7" opacity="0.92" />
              <circle cx="366" cy="14" r="7.5" fill={isSaffron ? '#7c2d12' : '#0f172a'} />
              <circle cx="84" cy="11" r="1.2" fill="#e0e7ff" opacity="0.8" />
              <circle cx="142" cy="9" r="1.5" fill="#fde68a" opacity="0.85" />
              <circle cx="215" cy="13" r="1.1" fill="#e0e7ff" opacity="0.7" />
              <circle cx="298" cy="9" r="1.4" fill="#fde68a" opacity="0.85" />
              <circle cx="332" cy="15" r="1.1" fill="#ffffff" opacity="0.65" />
            </g>
          )}

          {/* Scrolling 38s Landmark Track (Mountains+Waterfall -> Toll Plaza -> Food Junction -> Mandir -> Ganga Bridge -> Repeat) */}
          <g style={{ animation: 'nightbusSceneLoop 38s linear infinite' }}>
            {[0, 960].map((offset) => (
              <g key={offset} transform={`translate(${offset}, 0)`}>
                {/* 1. Scenic Misty Hills & Cascading Waterfall */}
                <g transform="translate(8, -6)">
                  <path
                    d="M0 70 L46 24 L94 60 L138 18 L188 70 Z"
                    fill={isDay ? '#065f46' : isSaffron ? 'rgba(124, 45, 18, 0.8)' : '#1e293b'}
                  />
                  <path
                    d="M62 36 Q66 52 63 70"
                    stroke="#38bdf8"
                    strokeWidth="4"
                    opacity="0.85"
                    fill="none"
                  />
                  <path
                    d="M67 42 Q70 55 68 70"
                    stroke="#bae6fd"
                    strokeWidth="2"
                    opacity="0.75"
                    fill="none"
                  />
                  <ellipse cx="64" cy="69" rx="14" ry="3" fill="#7dd3fc" opacity="0.6" />
                  <text x="108" y="15" fill={isDay ? '#0f172a' : '#cbd5e1'} fontSize="6.5" fontWeight="bold">HILLS &amp; WATERFALL</text>
                </g>

                {/* 2. Futuristic Expressway Toll Plaza */}
                <g transform="translate(230, 22)">
                  <rect x="0" y="12" width="76" height="7" rx="2" fill="#4f46e5" />
                  <rect x="8" y="19" width="6" height="23" fill="#e2e8f0" />
                  <rect x="62" y="19" width="6" height="23" fill="#e2e8f0" />
                  <rect x="20" y="7" width="36" height="7" rx="2" fill="#f59e0b" />
                  <circle cx="16" cy="15" r="2" fill="#34d399" />
                  <circle cx="60" cy="15" r="2" fill="#34d399" />
                  <text x="23" y="12" fill="#0f172a" fontSize="4.6" fontWeight="bold">FASTAG TOLL</text>
                </g>

                {/* 3. NightBus Food Junction Plaza */}
                <g transform="translate(368, 20)">
                  <rect x="0" y="14" width="84" height="30" rx="4" fill="#7c2d12" stroke="#fdba74" strokeWidth="1.2" />
                  <rect x="4" y="4" width="76" height="9" rx="2.5" fill="#ea580c" />
                  <text x="8" y="10.2" fill="#ffffff" fontSize="5" fontWeight="bold">NIGHTBUS FOOD JUNCTION</text>
                  <rect x="8" y="21" width="17" height="11" rx="1.5" fill="#fde68a" opacity="0.9" />
                  <rect x="33" y="21" width="17" height="11" rx="1.5" fill="#fde68a" opacity="0.9" />
                  <rect x="59" y="21" width="16" height="21" rx="1.5" fill="#f97316" />
                </g>

                {/* 4. Sacred Temple / Shri Mandir */}
                <g transform="translate(532, 10)">
                  <path d="M24 4 L42 28 H6 Z" fill="#f97316" />
                  <path d="M46 11 L60 28 H32 Z" fill="#fb923c" />
                  <line x1="24" y1="0" x2="24" y2="5" stroke="#fde047" strokeWidth="1.6" />
                  <polygon points="24,0 32,2.5 24,5" fill="#ef4444" />
                  <rect x="5" y="28" width="56" height="26" rx="2" fill="#fed7aa" />
                  <rect x="26" y="37" width="14" height="17" rx="6" fill="#9a3412" />
                  <text x="15" y="61" fill={isDay ? '#7c2d12' : '#fde68a'} fontSize="5" fontWeight="bold">SHRI MANDIR</text>
                </g>

                {/* 5. Ganga Ji River Steel Arch Bridge */}
                <g transform="translate(682, 12)">
                  <path d="M0 42 Q48 14 96 42 T192 42" stroke="#93c5fd" strokeWidth="2.4" fill="none" />
                  <line x1="0" y1="42" x2="192" y2="42" stroke="#e2e8f0" strokeWidth="2.4" />
                  <line x1="34" y1="26" x2="34" y2="42" stroke="#cbd5e1" strokeWidth="1.5" />
                  <line x1="96" y1="14" x2="96" y2="42" stroke="#cbd5e1" strokeWidth="1.5" />
                  <line x1="158" y1="26" x2="158" y2="42" stroke="#cbd5e1" strokeWidth="1.5" />
                  <rect x="4" y="43" width="184" height="9" rx="2" fill="url(#riverGrad)" style={{ animation: 'nightbusWaterShimmer 2.4s ease-in-out infinite' }} />
                  <text x="64" y="11" fill={isDay ? '#0369a1' : '#7dd3fc'} fontSize="5.2" fontWeight="bold">GANGA JI BRIDGE</text>
                </g>
              </g>
            ))}
          </g>

          {/* Highway Shoulder & Guardrail Strip */}
          <rect x="0" y="64" width="460" height="4" fill={shoulderColor} />
          <line x1="0" y1="65.5" x2="460" y2="65.5" stroke={isDay ? '#cbd5e1' : 'rgba(203, 213, 225, 0.42)'} strokeWidth="1" />

          {/* Asphalt Expressway Surface */}
          <rect x="0" y="68" width="460" height="32" fill={roadSurface} />
          {/* Top & Bottom Highway Shoulder White Markings */}
          <line x1="0" y1="68.8" x2="460" y2="68.8" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <line x1="0" y1="97" x2="460" y2="97" stroke="rgba(255,255,255,0.28)" strokeWidth="1.1" />

          {/* Moving Center Expressway Lane Markings */}
          <g style={{ animation: `nightbusRoadScroll ${Math.max(0.65, durationSec * 0.36)}s linear infinite` }}>
            {Array.from({ length: 12 }).map((_, idx) => (
              <rect
                key={idx}
                x={idx * 64 - 24}
                y="81"
                width="32"
                height="2.8"
                rx="1.4"
                fill={isSaffron ? '#fdba74' : '#fbbf24'}
                opacity="0.92"
              />
            ))}
          </g>

          {/* Realistic 3D-Shaded Luxury Volvo Sleeper Cruiser Grounded Firmly on Road (Wheels sit at y=91) */}
          <g style={{ animation: `nightbusCruise ${Math.max(2.6, durationSec)}s ease-in-out infinite` }}>
            <g transform="translate(132, 35)" style={{ animation: 'nightbusBounce 0.55s ease-in-out infinite' }}>
              {/* Bright Headlight Cone Shined Ahead Along Road */}
              <polygon points="184,35 288,20 288,54" fill="url(#headlightGlow)" />

              {/* Coach Tire-Contact Shadow Grounded Directly on Asphalt (y = 35 + 56 = 91) */}
              <ellipse cx="94" cy="56" rx="91" ry="4.2" fill="rgba(0,0,0,0.62)" />

              {/* Coach Body */}
              <rect x="3" y="6" width="182" height="42" rx="9" fill="url(#coachShell)" stroke="#cbd5e1" strokeWidth="0.9" />
              {/* Lower Accent Stripe */}
              <rect x="3" y="31" width="182" height="9" rx="2" fill={busStripe} />
              {/* Dual Rooftop AC Pods */}
              <rect x="34" y="2" width="48" height="4.5" rx="2" fill={busAccent} />
              <rect x="96" y="2" width="42" height="4.5" rx="2" fill={busAccent} />

              {/* Illuminated Sleeper Cabin Windows */}
              {[12, 39, 66, 93, 120].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="12" width="22" height="14" rx="2.8" fill="#0f172a" />
                  <rect x={wx + 2.5} y="14" width="8" height="3" rx="1.2" fill="#fde047" opacity="0.82" />
                </g>
              ))}

              {/* Front Panoramic Windshield + LED Destination Bar */}
              <path d="M148 10 H174 Q181 10 182 18 L182 29 H148 Z" fill="#1e293b" />
              <rect x="150" y="11.5" width="24" height="4" rx="1.2" fill="#f97316" />

              {/* Tail & Head Lamps */}
              <circle cx="182.5" cy="36" r="3.2" fill="#fef08a" />
              <circle cx="5.5" cy="35" r="2.4" fill="#ef4444" />

              {/* Spinning Spoked Alloy Wheels */}
              {[38, 146].map((cx) => (
                <g key={cx} transform={`translate(${cx}, 48)`}>
                  <g style={{ animation: 'nightbusWheelSpin 0.8s linear infinite' }}>
                    <circle r="8" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1="-5" y1="0" x2="5" y2="0" stroke="#94a3b8" strokeWidth="1.2" />
                    <line x1="0" y1="-5" x2="0" y2="5" stroke="#94a3b8" strokeWidth="1.2" />
                    <circle r="2.5" fill="#cbd5e1" />
                  </g>
                </g>
              ))}
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
};

export const StaffHeroAnimation = ({ crewName = 'Crew Member', staffRole = 'Bus Captain' }) => {
  const milestones = [
    { icon: '🛡️', text: 'Safe Highway Driving & GPS Discipline', color: '#34d399' },
    { icon: '✨', text: 'Spotless Coach Hygiene & Berth Sanitization', color: '#38bdf8' },
    { icon: '🚑', text: '24×7 Roadside Emergency & Tyre Care', color: '#fbbf24' },
    { icon: '🎫', text: 'Warm Pilgrim Welcome & OTP Verification', color: '#f472b6' },
  ];

  return (
    <div style={{ marginTop: '14px' }}>
      <NightBusHighwayStrip
        variant="night"
        durationSec={3.0}
        label={`${String(crewName || 'STAFF').toUpperCase()} • ${String(staffRole || 'ON DUTY').toUpperCase()}`}
        routeAd="CREW SERVICE • SAFETY • CLEANLINESS"
      />
      <div
        style={{
          marginTop: '8px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '6px',
        }}
      >
        {milestones.map((m, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '10px',
              padding: '6px 9px',
              fontSize: '10.5px',
              fontWeight: 700,
              color: m.color,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <span>{m.icon}</span>
            <span style={{ color: '#e2e8f0' }}>{m.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BusRouteLoaderOverlay = ({ visible = false, label = 'NIGHT BUS • Loading...' }) => {
  if (!visible) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.56)',
        backdropFilter: 'blur(4px)',
        zIndex: 9998,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '340px' }}>
        <NightBusHighwayStrip variant="loader" durationSec={1.6} label={label} />
      </div>
    </div>
  );
};

export default NightBusHighwayStrip;
