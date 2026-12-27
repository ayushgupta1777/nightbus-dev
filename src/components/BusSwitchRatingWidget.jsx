// ==================== src/components/BusSwitchRatingWidget.jsx ====================
import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Send } from 'lucide-react';
import { saveCustomerRating } from '../utils/adminFeedbackStore';

const SWITCH_LABELS = [
  { stars: 1, label: '1★ Cabin', color: '#f97316' },
  { stars: 2, label: '2★ Cruise', color: '#eab308' },
  { stars: 3, label: '3★ Bright', color: '#10b981' },
  { stars: 4, label: '4★ Express', color: '#0ea5e9' },
  { stars: 5, label: '5★ Full Glow', color: '#6366f1' },
];

/**
 * Optional post-booking interactive Bus Light Switch 5-Star Rating Game.
 * Every switch tapped illuminates another section of NightBus cabin lights + headlights
 * and submits customer ratings + optional text directly to the Admin Dashboard.
 */
const BusSwitchRatingWidget = ({
  customerName = 'Valued Passenger',
  customerPhone = '',
  customerEmail = '',
  contextType = 'Bus Booking',
  bookingRef = '',
  routeOrService = '',
}) => {
  const [litCount, setLitCount] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveCustomerRating({
      stars: litCount || 5,
      feedback,
      customerName,
      customerPhone,
      customerEmail,
      contextType,
      bookingRef,
      routeOrService,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div
        style={{
          marginTop: '14px',
          background: 'linear-gradient(135deg, #065f46 0%, #059669 100%)',
          color: '#ffffff',
          borderRadius: '18px',
          padding: '14px',
          textAlign: 'center',
          boxShadow: '0 8px 18px rgba(5, 150, 105, 0.25)',
        }}
      >
        <CheckCircle2 size={24} style={{ marginBottom: '4px' }} />
        <div style={{ fontSize: '13.5px', fontWeight: 900 }}>
          Thank You! {litCount || 5}★ NightBus Light Rating Sent to Admin!
        </div>
        <div style={{ fontSize: '11px', opacity: 0.9, marginTop: '2px' }}>
          Your feedback helps improve every coach, dhaba & service partner.
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: '16px',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)',
        border: '1.5px solid rgba(165, 180, 252, 0.45)',
        borderRadius: '20px',
        padding: '14px',
        color: '#ffffff',
        textAlign: 'left',
        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.28)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '11px', fontWeight: 900, color: '#fde047', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Sparkles size={13} /> Light Up NightBus! (Optional Rating)
        </span>
        <span style={{ fontSize: '10px', fontWeight: 800, background: 'rgba(255,255,255,0.14)', padding: '2px 8px', borderRadius: '99px', color: '#e0e7ff' }}>
          {litCount}/5 Lights Lit
        </span>
      </div>

      {/* Interactive SVG NightBus Whose Windows & Headlights Light Up With Each Switch */}
      <div
        style={{
          background: 'rgba(2, 6, 23, 0.48)',
          borderRadius: '14px',
          padding: '8px 10px',
          marginBottom: '10px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 280 62" style={{ width: '100%', height: '58px' }}>
          {/* Road Line */}
          <line x1="6" y1="53" x2="274" y2="53" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="8 6" />
          {/* Progressive Headlight Beam */}
          {litCount >= 2 && (
            <polygon
              points="212,35 276,18 276,50"
              fill="#fde047"
              opacity={0.14 + litCount * 0.11}
            />
          )}
          {/* Bus Body */}
          <g style={{ transform: `translateX(${litCount * 4}px)`, transition: 'transform 0.28s ease' }}>
            <rect x="28" y="13" width="170" height="34" rx="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            <rect x="28" y="34" width="170" height="7" fill={litCount >= 4 ? '#f59e0b' : '#4f46e5'} />
            {/* Roof Light Bar (lights on 5th switch) */}
            <rect
              x="54"
              y="9"
              width="116"
              height="4"
              rx="2"
              fill={litCount >= 5 ? '#34d399' : '#334155'}
            />
            {/* 5 Illuminated Cabin Windows (Window i lights up when litCount >= i+1) */}
            {[0, 1, 2, 3, 4].map((idx) => {
              const isOn = litCount >= idx + 1;
              return (
                <g key={idx}>
                  <rect
                    x={38 + idx * 29}
                    y="18"
                    width="22"
                    height="12"
                    rx="2.5"
                    fill={isOn ? '#fde047' : '#1e293b'}
                    stroke={isOn ? '#f59e0b' : '#475569'}
                    strokeWidth="1"
                  />
                  {isOn && <text x={49 + idx * 29} y="27" textAnchor="middle" fontSize="8" fill="#78350f">★</text>}
                </g>
              );
            })}
            {/* Front Windshield */}
            <path d="M184 16 H194 Q197 16 198 22 L198 32 H184 Z" fill={litCount >= 3 ? '#fef08a' : '#1e293b'} />
            {/* Headlight & Taillight */}
            <circle cx="197" cy="39" r="3" fill={litCount >= 1 ? '#fde047' : '#64748b'} />
            <circle cx="30" cy="38" r="2.2" fill="#ef4444" />
            {/* Wheels */}
            <circle cx="62" cy="48" r="5.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="164" cy="48" r="5.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
          </g>
        </svg>
      </div>

      {/* 5 Clickable Bus Light Switch Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '5px', marginBottom: '8px' }}>
        {SWITCH_LABELS.map((sw) => {
          const active = litCount >= sw.stars;
          return (
            <button
              key={sw.stars}
              type="button"
              onClick={() => setLitCount(sw.stars)}
              style={{
                padding: '6px 3px',
                borderRadius: '9px',
                border: active ? `1.5px solid ${sw.color}` : '1px solid rgba(255,255,255,0.2)',
                backgroundColor: active ? sw.color : 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                fontSize: '10px',
                fontWeight: 900,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {active ? '💡' : '○'} {sw.stars}★
            </button>
          );
        })}
      </div>

      {litCount > 0 && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <input
            type="text"
            placeholder="Optional feedback for NightBus (coach, staff, meals)..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: '9px',
              border: '1px solid rgba(255,255,255,0.25)',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              fontSize: '12px',
              boxSizing: 'border-box',
            }}
          />
          <button
            type="submit"
            style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <Send size={13} /> Submit {litCount}★ Rating (Optional)
          </button>
        </form>
      )}
    </div>
  );
};

export default BusSwitchRatingWidget;
