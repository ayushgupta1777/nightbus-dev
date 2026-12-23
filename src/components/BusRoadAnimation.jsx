// ==================== src/components/BusRoadAnimation.jsx ====================
import React from 'react';

const KEYFRAMES = `
@keyframes nightbusRoadScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-56px); }
}
@keyframes nightbusSceneLoop {
  0% { transform: translateX(0px); }
  100% { transform: translateX(-820px); }
}
@keyframes nightbusBounce {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-1.5px); }
}
@keyframes nightbusCruise {
  0% { transform: translateX(-10px); }
  50% { transform: translateX(14px); }
  100% { transform: translateX(-10px); }
}
@keyframes staffStageCycle {
  0%, 22% { opacity: 1; transform: translateY(0px); }
  25%, 97% { opacity: 0; transform: translateY(-4px); }
  100% { opacity: 1; transform: translateY(0px); }
}
@keyframes nightbusWaterShimmer {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.95; }
}
`;

export const NightBusHighwayStrip = ({
  variant = 'night', // 'night' | 'saffron' | 'loader'
  durationSec = 3.2,
  label = 'NIGHT BUS • EXPRESSWAY LIVE',
  routeAd = '',
}) => {
  const isSaffron = variant === 'saffron';
  const isLoader = variant === 'loader';

  const bgGradient = isSaffron
    ? 'linear-gradient(135deg, #7c2d12 0%, #c2410c 52%, #ea580c 100%)'
    : 'linear-gradient(180deg, #070d1f 0%, #172554 55%, #1e1b4b 100%)';

  const busBody = isSaffron ? '#fff7ed' : '#f8fafc';
  const busStripe = isSaffron ? '#f97316' : '#f59e0b';
  const busAccent = isSaffron ? '#ea580c' : '#4f46e5';

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: isLoader ? '20px' : '18px',
        background: bgGradient,
        border: isSaffron
          ? '1.5px solid rgba(254, 215, 170, 0.45)'
          : '1.5px solid rgba(129, 140, 248, 0.35)',
        padding: isLoader ? '18px 16px 14px' : '10px 12px 10px',
        boxShadow: isSaffron
          ? '0 8px 22px rgba(234, 88, 12, 0.25)'
          : '0 10px 26px rgba(15, 23, 42, 0.32)',
      }}
    >
      <style>{KEYFRAMES}</style>

      {/* Top Traveler / Company / Admin Ad Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: isLoader ? '10px' : '5px',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontSize: '10px',
            fontWeight: 900,
            letterSpacing: '0.7px',
            color: isSaffron ? '#ffedd5' : '#e0e7ff',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {routeAd && (
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: 800,
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                color: '#fde68a',
                padding: '2px 8px',
                borderRadius: '99px',
                border: '1px solid rgba(253, 230, 138, 0.3)',
              }}
            >
              🛣️ {routeAd}
            </span>
          )}
          <span
            style={{
              fontSize: '9.5px',
              fontWeight: 800,
              color: isSaffron ? '#fde68a' : '#34d399',
              whiteSpace: 'nowrap',
            }}
          >
            ● Live Motion
          </span>
        </div>
      </div>

      {/* Scenic 36-Second Multi-Landmark Highway Scene */}
      <div style={{ position: 'relative', height: isLoader ? '66px' : '74px', width: '100%' }}>
        <svg
          viewBox="0 0 360 76"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', overflow: 'hidden' }}
        >
          <defs>
            <linearGradient id="headlightGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="coachShell" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={busBody} />
            </linearGradient>
          </defs>

          {/* Night Moon & Twinkling Stars */}
          <circle cx="322" cy="14" r="7" fill="#fef3c7" opacity="0.88" />
          <circle cx="325" cy="12" r="6" fill={isSaffron ? '#9a3412' : '#0f172a'} />
          <circle cx="42" cy="10" r="1" fill="#e0e7ff" opacity="0.7" />
          <circle cx="115" cy="8" r="1.2" fill="#fde68a" opacity="0.8" />
          <circle cx="215" cy="11" r="1" fill="#e0e7ff" opacity="0.65" />
          <circle cx="275" cy="8" r="1.2" fill="#fde68a" opacity="0.7" />

          {/* Scrolling 36s Landmark Track (Mountains -> Toll Plaza -> Food Junction -> Mandir -> Ganga Bridge -> Repeat) */}
          <g style={{ animation: 'nightbusSceneLoop 36s linear infinite' }}>
            {[0, 820].map((offset) => (
              <g key={offset} transform={`translate(${offset}, 0)`}>
                {/* 1. Scenic Misty Hills & Waterfall */}
                <path
                  d="M0 54 L36 20 L74 48 L112 16 L158 54 Z"
                  fill={isSaffron ? 'rgba(124, 45, 18, 0.72)' : '#1e293b'}
                />
                <path
                  d="M52 33 Q55 44 53 54"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  opacity="0.75"
                  fill="none"
                />
                <text x="86" y="13" fill="#94a3b8" fontSize="6" fontWeight="bold">SCENIC HILLS</text>

                {/* 2. Highway Toll Plaza */}
                <g transform="translate(195, 22)">
                  <rect x="0" y="10" width="54" height="5" rx="1.5" fill="#4f46e5" />
                  <rect x="6" y="15" width="5" height="17" fill="#cbd5e1" />
                  <rect x="43" y="15" width="5" height="17" fill="#cbd5e1" />
                  <rect x="14" y="6" width="26" height="6" rx="1.5" fill="#f59e0b" />
                  <text x="16" y="10.5" fill="#0f172a" fontSize="4.2" fontWeight="bold">TOLL PLAZA</text>
                </g>

                {/* 3. NightBus Food Junction Plaza */}
                <g transform="translate(320, 22)">
                  <rect x="0" y="12" width="66" height="20" rx="3" fill="#7c2d12" stroke="#fdba74" strokeWidth="1" />
                  <rect x="4" y="4" width="58" height="7" rx="2" fill="#ea580c" />
                  <text x="7" y="9" fill="#ffffff" fontSize="4.3" fontWeight="bold">FOOD JUNCTION</text>
                  <rect x="8" y="17" width="14" height="9" rx="1" fill="#fde68a" opacity="0.85" />
                  <rect x="28" y="17" width="14" height="9" rx="1" fill="#fde68a" opacity="0.85" />
                  <rect x="48" y="17" width="12" height="15" rx="1" fill="#f97316" />
                </g>

                {/* 4. Sacred Temple / Mandir */}
                <g transform="translate(470, 14)">
                  <path d="M18 4 L32 22 H4 Z" fill="#f97316" />
                  <path d="M36 10 L46 22 H26 Z" fill="#fb923c" />
                  <line x1="18" y1="0" x2="18" y2="5" stroke="#fde047" strokeWidth="1.2" />
                  <polygon points="18,0 24,2 18,4" fill="#ef4444" />
                  <rect x="4" y="22" width="42" height="18" rx="1.5" fill="#fed7aa" />
                  <rect x="19" y="28" width="10" height="12" rx="4" fill="#9a3412" />
                  <text x="11" y="45" fill="#fde68a" fontSize="4.2" fontWeight="bold">SHRI MANDIR</text>
                </g>

                {/* 5. Ganga Ji River Steel Bridge */}
                <g transform="translate(610, 18)">
                  <path d="M0 36 Q35 20 70 36 T140 36" stroke="#93c5fd" strokeWidth="1.8" fill="none" />
                  <line x1="0" y1="36" x2="140" y2="36" stroke="#cbd5e1" strokeWidth="2" />
                  <line x1="25" y1="26" x2="25" y2="36" stroke="#94a3b8" strokeWidth="1.5" />
                  <line x1="70" y1="20" x2="70" y2="36" stroke="#94a3b8" strokeWidth="1.5" />
                  <line x1="115" y1="26" x2="115" y2="36" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="4" y="38" width="132" height="8" fill="#0284c7" opacity="0.65" style={{ animation: 'nightbusWaterShimmer 2.5s ease-in-out infinite' }} />
                  <text x="42" y="16" fill="#7dd3fc" fontSize="4.5" fontWeight="bold">GANGA BRIDGE</text>
                </g>
              </g>
            ))}
          </g>

          {/* Road Asphalt Surface */}
          <rect x="0" y="54" width="360" height="22" rx="3" fill="#0f172a" />
          <line x1="0" y1="54" x2="360" y2="54" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />

          {/* Moving Highway Lane Markings */}
          <g style={{ animation: `nightbusRoadScroll ${Math.max(0.75, durationSec * 0.42)}s linear infinite` }}>
            {Array.from({ length: 12 }).map((_, idx) => (
              <rect
                key={idx}
                x={idx * 56 - 24}
                y="63"
                width="28"
                height="2.8"
                rx="1.4"
                fill={isSaffron ? '#fdba74' : '#fbbf24'}
                opacity="0.9"
              />
            ))}
          </g>

          {/* Realistic Cruiser Sleeper Coach */}
          <g style={{ animation: `nightbusCruise ${Math.max(2.6, durationSec)}s ease-in-out infinite` }}>
            <g transform="translate(105, 19)" style={{ animation: 'nightbusBounce 0.6s ease-in-out infinite' }}>
              {/* Bright Headlight Cone */}
              <polygon points="142,27 224,12 224,41" fill="url(#headlightGlow)" />

              {/* Coach Shadow */}
              <ellipse cx="72" cy="40" rx="68" ry="3.5" fill="rgba(0,0,0,0.45)" />

              {/* Coach Main Body */}
              <rect x="2" y="5" width="140" height="33" rx="7" fill="url(#coachShell)" stroke="#cbd5e1" strokeWidth="0.6" />
              {/* Lower Accent Stripe */}
              <rect x="2" y="25" width="140" height="7.5" rx="2" fill={busStripe} />
              {/* Roof Dual AC Pods */}
              <rect x="26" y="1.5" width="38" height="3.5" rx="1.6" fill={busAccent} />
              <rect x="74" y="1.5" width="32" height="3.5" rx="1.6" fill={busAccent} />

              {/* Glowing Sleeper Windows */}
              {[9, 30, 51, 72, 93].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="9.5" width="17" height="11" rx="2.2" fill="#0f172a" />
                  <rect x={wx + 2} y="11" width="6" height="2" rx="1" fill="#fde047" opacity="0.7" />
                </g>
              ))}

              {/* Front Panoramic Windshield */}
              <path d="M115 8 H134 Q139 8 140 14 L140 23 H115 Z" fill="#1e293b" />
              {/* LED Route Sign */}
              <rect x="116" y="9" width="18" height="3.2" rx="1" fill="#f97316" />

              {/* Tail & Head Lamps */}
              <circle cx="140.5" cy="29" r="2.6" fill="#fef08a" />
              <circle cx="4" cy="28" r="2" fill="#ef4444" />

              {/* Alloy Wheels */}
              {[30, 114].map((cx) => (
                <g key={cx} transform={`translate(${cx}, 38)`}>
                  <circle r="6.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.6" />
                  <circle r="2.5" fill="#94a3b8" />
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
