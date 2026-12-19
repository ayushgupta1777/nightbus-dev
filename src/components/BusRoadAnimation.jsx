// ==================== src/components/BusRoadAnimation.jsx ====================
import React from 'react';

const KEYFRAMES = `
@keyframes nightbusRoadScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-44px); }
}
@keyframes nightbusBounce {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-1.8px); }
}
@keyframes nightbusCruise {
  0% { transform: translateX(-6px); }
  50% { transform: translateX(8px); }
  100% { transform: translateX(-6px); }
}
@keyframes nightbusWheelSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

export const NightBusHighwayStrip = ({
  variant = 'night', // 'night' | 'saffron' | 'loader'
  durationSec = 2.0,
  label = 'NIGHT BUS • LIVE EXPRESSWAY',
}) => {
  const isSaffron = variant === 'saffron';
  const isLoader = variant === 'loader';

  const bgGradient = isSaffron
    ? 'linear-gradient(135deg, #9a3412 0%, #c2410c 55%, #ea580c 100%)'
    : 'linear-gradient(135deg, #0b1120 0%, #1e1b4b 60%, #312e81 100%)';

  const busBody = isSaffron ? '#fff7ed' : '#f8fafc';
  const busStripe = isSaffron ? '#f97316' : '#f59e0b';
  const busAccent = isSaffron ? '#ea580c' : '#4f46e5';

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: isLoader ? '20px' : '14px',
        background: bgGradient,
        border: isSaffron
          ? '1px solid rgba(254, 215, 170, 0.45)'
          : '1px solid rgba(165, 180, 252, 0.28)',
        padding: isLoader ? '18px 16px 14px' : '8px 12px 10px',
        boxShadow: isSaffron
          ? '0 6px 18px rgba(234, 88, 12, 0.22)'
          : '0 6px 18px rgba(15, 23, 42, 0.26)',
      }}
    >
      <style>{KEYFRAMES}</style>

      {/* Stars / Skyline glow */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: isLoader ? '10px' : '4px',
        }}
      >
        <span
          style={{
            fontSize: '9.5px',
            fontWeight: 900,
            letterSpacing: '0.8px',
            color: isSaffron ? '#ffedd5' : '#e0e7ff',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: '9.5px',
            fontWeight: 800,
            color: isSaffron ? '#fde68a' : '#34d399',
          }}
        >
          ● Live Motion
        </span>
      </div>

      {/* Highway Scene */}
      <div style={{ position: 'relative', height: isLoader ? '58px' : '44px', width: '100%' }}>
        <svg
          viewBox="0 0 340 60"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          {/* Distant horizon hills */}
          <path
            d="M0 44 Q40 24 85 40 T175 38 T265 42 T340 34 L340 48 L0 48 Z"
            fill={isSaffron ? 'rgba(124, 45, 18, 0.55)' : 'rgba(15, 23, 42, 0.55)'}
          />

          {/* Road Asphalt */}
          <rect x="0" y="42" width="340" height="16" rx="4" fill="#1e293b" />
          <line x1="0" y1="42" x2="340" y2="42" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

          {/* Moving Dashed Lane Markings */}
          <g style={{ animation: `nightbusRoadScroll ${Math.max(0.9, durationSec * 0.65)}s linear infinite` }}>
            {Array.from({ length: 12 }).map((_, idx) => (
              <rect
                key={idx}
                x={idx * 44 - 20}
                y="49"
                width="22"
                height="2.4"
                rx="1.2"
                fill={isSaffron ? '#fdba74' : '#fbbf24'}
                opacity="0.85"
              />
            ))}
          </g>

          {/* Animated Sleeper Coach */}
          <g
            style={{
              animation: `nightbusCruise ${durationSec}s ease-in-out infinite`,
            }}
          >
            <g
              transform="translate(110, 11)"
              style={{ animation: 'nightbusBounce 0.65s ease-in-out infinite' }}
            >
              {/* Headlight Beam */}
              <polygon
                points="114,22 178,10 178,34"
                fill={isSaffron ? 'rgba(254, 240, 138, 0.35)' : 'rgba(253, 224, 71, 0.32)'}
              />

              {/* Coach Body */}
              <rect x="0" y="4" width="114" height="27" rx="6" fill={busBody} />
              {/* Lower Stripe */}
              <rect x="0" y="21" width="114" height="6" rx="2" fill={busStripe} />
              {/* AC Unit on Roof */}
              <rect x="24" y="1.5" width="38" height="3" rx="1.5" fill={busAccent} />

              {/* Sleeper Windows */}
              <rect x="8" y="8" width="15" height="9" rx="2" fill="#0f172a" />
              <rect x="27" y="8" width="15" height="9" rx="2" fill="#0f172a" />
              <rect x="46" y="8" width="15" height="9" rx="2" fill="#0f172a" />
              <rect x="65" y="8" width="15" height="9" rx="2" fill="#0f172a" />
              {/* Front Windshield */}
              <path d="M86 7 H106 Q111 7 112 12 L112 19 H86 Z" fill="#1e293b" />

              {/* Tiny glowing cabin dots */}
              <circle cx="15" cy="12.5" r="1.4" fill="#fde047" opacity="0.85" />
              <circle cx="53" cy="12.5" r="1.4" fill="#fde047" opacity="0.85" />
              <circle cx="112" cy="24" r="2.3" fill="#fef08a" />
              <circle cx="2" cy="24" r="1.8" fill="#ef4444" />

              {/* Rolling Wheels */}
              <g transform="translate(24, 31)">
                <circle r="5.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
                <circle r="2" fill="#94a3b8" />
              </g>
              <g transform="translate(90, 31)">
                <circle r="5.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
                <circle r="2" fill="#94a3b8" />
              </g>
            </g>
          </g>
        </svg>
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
        <NightBusHighwayStrip variant="loader" durationSec={1.4} label={label} />
      </div>
    </div>
  );
};

export default NightBusHighwayStrip;
