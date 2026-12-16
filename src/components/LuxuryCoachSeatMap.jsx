// ==================== src/components/LuxuryCoachSeatMap.jsx ====================
import React from 'react';

/**
 * Generates an authentic Indian 1+2 Top-Class AC Sleeper (1 Left + 2 Right) / 2+2 Push-Back Seater layout.
 * Defaults to a full 40-berth (20 Lower + 20 Upper) Multi-Axle Volvo Luxury Coach.
 */
export const buildCoachSeats = ({
  totalSeats = 40,
  baseFare = 899,
  busType = 'Multi-Axle Volvo Sleeper 1+2',
  bookedSet = new Set(),
  ladiesSet = new Set(['L3', 'L6', 'L12', 'U3', 'U6', 'U12']),
} = {}) => {
  const safeTotal = Math.max(20, Math.min(48, Number(totalSeats) || 40));
  const isSeaterOnly = /seater/i.test(busType) && !/sleeper/i.test(busType);

  if (isSeaterOnly) {
    const lower = Array.from({ length: safeTotal }, (_, idx) => {
      const code = `S${idx + 1}`;
      return {
        number: code,
        code,
        deck: 'lower',
        price: Number(baseFare) || 799,
        isBooked: bookedSet instanceof Set ? bookedSet.has(code) : Boolean(bookedSet[code]),
        isLadies: ladiesSet instanceof Set ? ladiesSet.has(code) : Boolean(ladiesSet[code]),
      };
    });
    return { isSeaterOnly: true, lower, upper: [] };
  }

  const lowerCount = Math.ceil(safeTotal / 2);
  const upperCount = safeTotal - lowerCount;

  const makeDeck = (count, prefix, deckName, fareDelta = 0) =>
    Array.from({ length: count }, (_, idx) => {
      const code = `${prefix}${idx + 1}`;
      return {
        number: code,
        code,
        deck: deckName,
        price: (Number(baseFare) || 899) + fareDelta,
        isBooked: bookedSet instanceof Set ? bookedSet.has(code) : Boolean(bookedSet[code]),
        isLadies: ladiesSet instanceof Set ? ladiesSet.has(code) : Boolean(ladiesSet[code]),
      };
    });

  return {
    isSeaterOnly: false,
    lower: makeDeck(lowerCount, 'L', 'lower', 0),
    upper: makeDeck(upperCount, 'U', 'upper', 50),
  };
};

const groupIntoCoachRows = (seats = [], isSeaterOnly = false) => {
  const rows = [];
  if (isSeaterOnly) {
    // 2 + Aisle + 2 rows
    for (let i = 0; i < seats.length; i += 4) {
      const chunk = seats.slice(i, i + 4);
      rows.push({
        type: '2+2',
        left: chunk.slice(0, 2),
        right: chunk.slice(2, 4),
      });
    }
    return rows;
  }

  // Authentic 1+2 Sleeper: Left Single Window (1) + Aisle + Right Double Pair (2)
  // If remainder (e.g. 20 berths = 6 full 1+2 rows + 2 rear executive berths), render rear row neatly aligned across cabin
  const fullTripleLimit = Math.floor(seats.length / 3) * 3;
  const remainder = seats.length - fullTripleLimit;

  for (let i = 0; i < fullTripleLimit; i += 3) {
    rows.push({
      type: '1+2',
      left: seats.slice(i, i + 1),
      right: seats.slice(i + 1, i + 3),
    });
  }

  if (remainder > 0) {
    const tail = seats.slice(fullTripleLimit);
    rows.push({
      type: 'rear',
      left: tail.length === 2 ? [tail[0]] : tail,
      right: tail.length === 2 ? [tail[1]] : [],
    });
  }

  return rows;
};

const SteeringWheelIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M12 3v6.8" />
    <path d="M4.2 15.5l5.8-2.6" />
    <path d="M19.8 15.5l-5.8-2.6" />
  </svg>
);

const LuxuryCoachSeatMap = ({
  lowerSeats = [],
  upperSeats = [],
  activeDeck = 'lower',
  onDeckChange,
  selectedNumbers = [],
  onSeatTap,
  isSeaterOnly = false,
  showPrices = true,
  compact = false,
  mode = 'customer', // 'customer' | 'owner'
  coachTitle = '40-Berth Multi-Axle Volvo Luxury Cabin',
}) => {
  const hasUpper = !isSeaterOnly && upperSeats.length > 0;
  const currentSeats = activeDeck === 'upper' && hasUpper ? upperSeats : lowerSeats;
  const rows = groupIntoCoachRows(currentSeats, isSeaterOnly);

  const lowerFree = lowerSeats.filter((s) => !s.isBooked).length;
  const upperFree = upperSeats.filter((s) => !s.isBooked).length;

  const renderBerthTile = (seat) => {
    const code = seat.number || seat.code;
    const isBooked = Boolean(seat.isBooked);
    const isSelected = selectedNumbers.includes(code);
    const isBoarded = seat.passenger?.status === 'boarded';

    let bg = '#ffffff';
    let borderColor = '#cbd5e1';
    let textColor = '#0f172a';
    let pillowBg = '#e2e8f0';
    let subText = showPrices && seat.price ? `₹${seat.price}` : 'Vacant';

    if (mode === 'owner') {
      if (isBooked) {
        if (isBoarded) {
          bg = '#ecfdf5';
          borderColor = '#10b981';
          textColor = '#065f46';
          pillowBg = '#a7f3d0';
          subText = seat.passenger?.name?.split(' ')[0] || 'Boarded';
        } else if (seat.isLadies) {
          bg = '#fdf2f8';
          borderColor = '#f472b6';
          textColor = '#9d174d';
          pillowBg = '#fbcfe8';
          subText = seat.passenger?.name?.split(' ')[0] || 'Ladies';
        } else {
          bg = '#eff6ff';
          borderColor = '#38bdf8';
          textColor = '#0369a1';
          pillowBg = '#bae6fd';
          subText = seat.passenger?.name?.split(' ')[0] || 'Booked';
        }
      } else {
        borderColor = '#86efac';
        subText = 'Vacant';
      }
      if (isSelected) {
        bg = '#4f46e5';
        borderColor = '#312e81';
        textColor = '#ffffff';
        pillowBg = 'rgba(255,255,255,0.45)';
      }
    } else {
      if (seat.isLadies && !isBooked) {
        bg = '#fdf2f8';
        borderColor = '#f472b6';
        pillowBg = '#fbcfe8';
      }
      if (isBooked) {
        bg = '#f1f5f9';
        borderColor = '#e2e8f0';
        textColor = '#94a3b8';
        pillowBg = '#cbd5e1';
        subText = 'Booked';
      }
      if (isSelected) {
        bg = 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)';
        borderColor = '#4338ca';
        textColor = '#ffffff';
        pillowBg = 'rgba(255,255,255,0.45)';
        subText = 'Selected ✓';
      }
    }

    const tileHeight = compact ? (isSeaterOnly ? '42px' : '48px') : (isSeaterOnly ? '48px' : '60px');

    return (
      <button
        key={code}
        type="button"
        disabled={mode === 'customer' && isBooked}
        onClick={() => onSeatTap && onSeatTap(seat)}
        style={{
          height: tileHeight,
          width: '100%',
          minWidth: 0,
          borderRadius: isSeaterOnly ? '10px 10px 6px 6px' : '10px',
          background: bg,
          border: `1.5px solid ${borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: compact ? '4px 3px' : '5px 4px',
          cursor: mode === 'customer' && isBooked ? 'not-allowed' : 'pointer',
          boxShadow: isSelected ? '0 4px 12px rgba(79, 70, 229, 0.32)' : '0 1px 2px rgba(15,23,42,0.04)',
          transition: 'all 0.14s ease',
          boxSizing: 'border-box',
        }}
      >
        {/* Contour Pillow / Headrest Strip */}
        <div
          style={{
            width: isSeaterOnly ? '72%' : '62%',
            height: compact ? '4px' : '5px',
            borderRadius: '3px',
            backgroundColor: pillowBg,
          }}
        />
        <span style={{ fontSize: compact ? '11.5px' : '12.5px', fontWeight: 900, color: textColor, lineHeight: 1 }}>
          {code}
        </span>
        <span
          style={{
            fontSize: compact ? '8.5px' : '9px',
            fontWeight: 700,
            color: isSelected ? '#e0e7ff' : isBooked ? '#94a3b8' : '#059669',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100%',
            lineHeight: 1.1,
          }}
        >
          {subText}
        </span>
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '10px' : '12px' }}>
      {/* Top-Class Cabin Spec Banner + Deck Switcher */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          color: '#ffffff',
          borderRadius: '14px',
          padding: compact ? '10px 12px' : '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '10px', color: '#fde047', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              ★ Top-Class Luxury Coach Layout
            </div>
            <div style={{ fontSize: compact ? '12.5px' : '13.5px', fontWeight: 900, marginTop: '1px' }}>
              {coachTitle}
            </div>
          </div>
          <span style={{
            backgroundColor: 'rgba(255,255,255,0.14)',
            border: '1px solid rgba(255,255,255,0.22)',
            padding: '3px 8px',
            borderRadius: '8px',
            fontSize: '10.5px',
            fontWeight: 800,
            color: '#a7f3d0',
          }}>
            {lowerSeats.length + upperSeats.length} {isSeaterOnly ? 'Seats (2+2)' : 'Berths (2+1)'}
          </span>
        </div>

        {hasUpper && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: 'rgba(255,255,255,0.12)',
            borderRadius: '10px',
            padding: '3px',
            gap: '4px',
          }}>
            <button
              type="button"
              onClick={() => onDeckChange && onDeckChange('lower')}
              style={{
                background: activeDeck !== 'upper' ? '#ffffff' : 'transparent',
                color: activeDeck !== 'upper' ? '#1e1b4b' : '#e2e8f0',
                border: 'none',
                borderRadius: '8px',
                padding: compact ? '6px 8px' : '8px 10px',
                fontSize: compact ? '11.5px' : '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Lower Deck ({lowerSeats.length}) • {lowerFree} Free
            </button>
            <button
              type="button"
              onClick={() => onDeckChange && onDeckChange('upper')}
              style={{
                background: activeDeck === 'upper' ? '#ffffff' : 'transparent',
                color: activeDeck === 'upper' ? '#1e1b4b' : '#e2e8f0',
                border: 'none',
                borderRadius: '8px',
                padding: compact ? '6px 8px' : '8px 10px',
                fontSize: compact ? '11.5px' : '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Upper Deck ({upperSeats.length}) • {upperFree} Free
            </button>
          </div>
        )}
      </div>

      {/* Legend Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          flexWrap: 'wrap',
          gap: '8px',
          background: '#ffffff',
          borderRadius: '10px',
          padding: '8px 10px',
          border: '1px solid #e2e8f0',
          fontSize: '10.5px',
          fontWeight: 700,
          color: '#475569',
        }}
      >
        {mode === 'owner' ? (
          <>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '11px', borderRadius: '3px', background: '#ffffff', border: '1.5px solid #86efac' }} />
              Vacant (Book)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '11px', borderRadius: '3px', background: '#eff6ff', border: '1.5px solid #38bdf8' }} />
              Booked
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '11px', borderRadius: '3px', background: '#fdf2f8', border: '1.5px solid #f472b6' }} />
              Ladies
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '11px', borderRadius: '3px', background: '#ecfdf5', border: '1.5px solid #10b981' }} />
              Boarded ✓
            </span>
          </>
        ) : (
          <>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '14px', borderRadius: '3px', background: '#ffffff', border: '1.5px solid #cbd5e1' }} />
              Available
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '14px', borderRadius: '3px', background: '#4f46e5' }} />
              Selected
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '14px', borderRadius: '3px', background: '#fdf2f8', border: '1.5px solid #f472b6' }} />
              Ladies
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '11px', height: '14px', borderRadius: '3px', background: '#e2e8f0' }} />
              Booked
            </span>
          </>
        )}
      </div>

      {/* Physical Bus Chassis Container */}
      <div
        style={{
          backgroundColor: '#ffffff',
          border: '2px solid #cbd5e1',
          borderTopLeftRadius: '26px',
          borderTopRightRadius: '26px',
          borderBottomLeftRadius: '18px',
          borderBottomRightRadius: '18px',
          padding: compact ? '12px 10px' : '16px 14px',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? '8px' : '10px',
        }}
      >
        {/* Front Windshield / Entry Door + Driver Steering Wheel */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '10px',
            borderBottom: '2px dashed #e2e8f0',
          }}
        >
          <span
            style={{
              backgroundColor: '#f1f5f9',
              color: '#475569',
              borderRadius: '6px',
              padding: '3px 8px',
              fontSize: '9.5px',
              fontWeight: 800,
              letterSpacing: '0.4px',
            }}
          >
            🚪 FRONT ENTRY
          </span>

          <span style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
            {activeDeck === 'upper' ? 'UPPER SLEEPER DECK' : isSeaterOnly ? 'EXECUTIVE SEATING DECK' : 'LOWER SLEEPER DECK'}
          </span>

          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#f8fafc',
              border: '1.5px solid #cbd5e1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Driver Cabin"
          >
            <SteeringWheelIcon />
          </div>
        </div>

        {/* Column Header Guides */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isSeaterOnly ? '1fr 1fr 22px 1fr 1fr' : '1fr 24px 1fr 1fr',
            gap: '7px',
            textAlign: 'center',
            fontSize: '9px',
            fontWeight: 800,
            color: '#94a3b8',
            textTransform: 'uppercase',
          }}
        >
          {isSeaterOnly ? (
            <>
              <span>W</span>
              <span>Aisle</span>
              <span>Aisle</span>
              <span>Aisle</span>
              <span>W</span>
            </>
          ) : (
            <>
              <span>Single (L)</span>
              <span>Aisle</span>
              <span>Right 1</span>
              <span>Right 2 (W)</span>
            </>
          )}
        </div>

        {/* Deck Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '7px' : '9px' }}>
          {rows.map((row, rowIdx) => {
            if (row.type === 'rear') {
              return (
                <div
                  key={`rear_${rowIdx}`}
                  style={{
                    marginTop: '2px',
                    paddingTop: '8px',
                    borderTop: '1px dashed #e2e8f0',
                    display: 'grid',
                    gridTemplateColumns: row.right.length > 0 ? '1fr 24px 1fr' : '1fr',
                    gap: '7px',
                    alignItems: 'center',
                  }}
                >
                  {row.left.map(renderBerthTile)}
                  {row.right.length > 0 && (
                    <div style={{ textAlign: 'center', fontSize: '8.5px', fontWeight: 800, color: '#94a3b8' }}>
                      REAR
                    </div>
                  )}
                  {row.right.map(renderBerthTile)}
                </div>
              );
            }

            return (
              <div
                key={`row_${rowIdx}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: isSeaterOnly ? '1fr 1fr 22px 1fr 1fr' : '1fr 24px 1fr 1fr',
                  gap: '7px',
                  alignItems: 'center',
                }}
              >
                {row.left.map(renderBerthTile)}
                <div
                  style={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#f8fafc',
                    borderRadius: '6px',
                    fontSize: '8px',
                    fontWeight: 800,
                    color: '#cbd5e1',
                  }}
                >
                  •
                </div>
                {row.right.map(renderBerthTile)}
              </div>
            );
          })}
        </div>

        {/* Rear Cabin Label */}
        <div
          style={{
            marginTop: '4px',
            paddingTop: '8px',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '9.5px',
            fontWeight: 800,
            color: '#94a3b8',
            textTransform: 'uppercase',
          }}
        >
          <span>🚨 Emergency Exit</span>
          <span>Air Suspension Coach</span>
        </div>
      </div>
    </div>
  );
};

export default LuxuryCoachSeatMap;
