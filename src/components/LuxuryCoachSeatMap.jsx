// ==================== src/components/LuxuryCoachSeatMap.jsx ====================
import React from 'react';
import { getLayoutPresetById, inferPresetIdFromBusType } from '../utils/coachLayoutBuilder';

/**
 * Generates an authentic Indian bus layout (2+3, 2+2, 1+1, 1+2, Double Decker, Single Decker Seater).
 */
export const buildCoachSeats = ({
  totalSeats = 40,
  baseFare = 899,
  lowerFare = null,
  upperFare = null,
  busType = 'Multi-Axle Volvo Sleeper 1+2',
  layoutPreset = '',
  seatConfiguration = null,
  bookedSet = new Set(),
  ladiesSet = new Set(['L3', 'L6', 'L12', 'U3', 'U6', 'U12']),
} = {}) => {
  const safeTotal = Math.max(12, Math.min(80, Number(totalSeats) || 40));
  const resolvedPresetId = inferPresetIdFromBusType(busType, layoutPreset);
  const preset = getLayoutPresetById(resolvedPresetId);

  if (Array.isArray(seatConfiguration) && seatConfiguration.length > 0) {
    const lower = [];
    const upper = [];
    seatConfiguration.forEach((s, idx) => {
      const code = s.seatNumber || s.number || `${s.deck === 'upper' ? 'U' : 'L'}${idx + 1}`;
      const item = {
        ...s,
        number: code,
        code,
        deck: s.deck === 'upper' ? 'upper' : 'lower',
        type: s.type || (s.deck === 'upper' ? 'sleeper' : !preset.isDoubleDecker ? 'seat' : 'sleeper'),
        price: Number(s.price) > 0 ? Number(s.price) : (Number(baseFare) > 0 ? Number(baseFare) : 600),
        isBooked: bookedSet instanceof Set ? bookedSet.has(code) : Boolean(bookedSet[code]),
        isLadies: Boolean(s.isLadies) || (ladiesSet instanceof Set ? ladiesSet.has(code) : Boolean(ladiesSet[code])),
      };
      if (item.deck === 'upper') upper.push(item);
      else lower.push(item);
    });
    return {
      isSeaterOnly: upper.length === 0 && !preset.isDoubleDecker,
      lower,
      upper,
      layoutPreset: resolvedPresetId,
    };
  }

  const isSeaterOnly = !preset.isDoubleDecker || (/seater/i.test(busType) && !/sleeper/i.test(busType) && !/double/i.test(busType));

  const resolvedBase = Number(baseFare) > 0 ? Number(baseFare) : 600;
  const resolvedLower = Number(lowerFare) > 0 ? Number(lowerFare) : resolvedBase;
  const resolvedUpper = Number(upperFare) > 0
    ? Number(upperFare)
    : (resolvedBase > 150 ? resolvedBase - 100 : resolvedBase);

  if (isSeaterOnly) {
    const lower = Array.from({ length: safeTotal }, (_, idx) => {
      const code = `S${idx + 1}`;
      return {
        number: code,
        code,
        deck: 'lower',
        type: 'seat',
        price: resolvedLower,
        isBooked: bookedSet instanceof Set ? bookedSet.has(code) : Boolean(bookedSet[code]),
        isLadies: ladiesSet instanceof Set ? ladiesSet.has(code) : Boolean(ladiesSet[code]),
      };
    });
    return { isSeaterOnly: true, lower, upper: [], layoutPreset: resolvedPresetId };
  }

  const lowerCount = preset.id === 'dd_hybrid' ? Math.min(40, Math.ceil(safeTotal * 0.55)) : Math.ceil(safeTotal / 2);
  const upperCount = Math.max(4, safeTotal - lowerCount);

  const makeDeck = (count, prefix, deckName, deckFare, typeResolver = 'sleeper') =>
    Array.from({ length: count }, (_, idx) => {
      const code = `${prefix}${idx + 1}`;
      const seatType = typeof typeResolver === 'function' ? typeResolver(idx) : typeResolver;
      return {
        number: code,
        code,
        deck: deckName,
        type: seatType,
        price: Math.max(1, Number(deckFare) || resolvedBase),
        isBooked: bookedSet instanceof Set ? bookedSet.has(code) : Boolean(bookedSet[code]),
        isLadies: ladiesSet instanceof Set ? ladiesSet.has(code) : Boolean(ladiesSet[code]),
      };
    });

  const lowerType =
    preset.id === '2x2_hybrid_52'
      ? (i) => (i < 10 ? 'seat' : 'sleeper')
      : preset.id === 'dd_hybrid' || preset.id === 'dd_seater'
      ? 'seat'
      : 'sleeper';
  const upperType = preset.id === 'dd_seater' ? 'seat' : 'sleeper';

  return {
    isSeaterOnly: false,
    lower: makeDeck(lowerCount, 'L', 'lower', resolvedLower, lowerType),
    upper: makeDeck(upperCount, 'U', 'upper', resolvedUpper, upperType),
    layoutPreset: resolvedPresetId,
  };
};

const groupIntoCoachRows = (seats = [], isSeaterOnly = false, leftCols = 1, rightCols = 2) => {
  const rows = [];
  const effectiveLeft = isSeaterOnly ? Math.max(1, leftCols) : leftCols;
  const effectiveRight = isSeaterOnly ? Math.max(1, rightCols) : rightCols;
  const perRow = effectiveLeft + effectiveRight;

  if (perRow >= 4 || isSeaterOnly) {
    for (let i = 0; i < seats.length; i += perRow) {
      const chunk = seats.slice(i, i + perRow);
      rows.push({
        type: `${effectiveLeft}+${effectiveRight}`,
        left: chunk.slice(0, effectiveLeft),
        right: chunk.slice(effectiveLeft, perRow),
      });
    }
    return rows;
  }

  const fullLimit = Math.floor(seats.length / perRow) * perRow;
  const remainder = seats.length - fullLimit;

  for (let i = 0; i < fullLimit; i += perRow) {
    rows.push({
      type: `${effectiveLeft}+${effectiveRight}`,
      left: seats.slice(i, i + effectiveLeft),
      right: seats.slice(i + effectiveLeft, i + perRow),
    });
  }

  if (remainder > 0) {
    const tail = seats.slice(fullLimit);
    rows.push({
      type: 'rear',
      left: tail.length >= 2 ? tail.slice(0, Math.ceil(tail.length / 2)) : tail,
      right: tail.length >= 2 ? tail.slice(Math.ceil(tail.length / 2)) : [],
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

const SeaterChairIcon = ({ color = '#4f46e5' }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8H7V5z" />
    <path d="M5 13h14a2 2 0 0 1 2 2v3H3v-3a2 2 0 0 1 2-2z" />
    <path d="M6 18v3" />
    <path d="M18 18v3" />
  </svg>
);

const SleeperPillowBedIcon = ({ color = '#059669' }) => (
  <svg width="16" height="12" viewBox="0 0 26 16" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1.5" y="2" width="23" height="12" rx="3" />
    <rect x="3.5" y="4" width="6.5" height="8" rx="1.5" fill={color} fillOpacity="0.22" />
    <line x1="12" y1="5.5" x2="22" y2="5.5" />
    <line x1="12" y1="10.5" x2="22" y2="10.5" />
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
  layoutPreset = '',
  showPrices = true,
  compact = false,
  mode = 'customer', // 'customer' | 'owner'
  coachTitle = '40-Berth Multi-Axle Volvo Luxury Cabin',
}) => {
  const presetMeta = layoutPreset ? getLayoutPresetById(layoutPreset) : null;
  const effectiveSeaterOnly = Boolean(
    isSeaterOnly ||
    upperSeats.length === 0 ||
    (presetMeta && !presetMeta.isDoubleDecker)
  );
  const activeLeftCols = presetMeta
    ? activeDeck === 'upper' && presetMeta.upperLeft
      ? presetMeta.upperLeft
      : presetMeta.lowerLeft
    : effectiveSeaterOnly
    ? 2
    : 1;
  const activeRightCols = presetMeta
    ? activeDeck === 'upper' && presetMeta.upperRight
      ? presetMeta.upperRight
      : presetMeta.lowerRight
    : effectiveSeaterOnly
    ? 2
    : 2;

  const hasUpper = !effectiveSeaterOnly && upperSeats.length > 0;
  const currentSeats = activeDeck === 'upper' && hasUpper ? upperSeats : lowerSeats;
  const rows = groupIntoCoachRows(currentSeats, effectiveSeaterOnly, activeLeftCols, activeRightCols);
  const gridTemplate = `${Array(activeLeftCols).fill('1fr').join(' ')} 22px ${Array(activeRightCols).fill('1fr').join(' ')}`;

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
        subText = showPrices && seat.price ? `₹${seat.price}` : 'Vacant';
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

    const seatIsSleeper = seat.type ? seat.type === 'sleeper' : !effectiveSeaterOnly;
    const tileHeight = compact ? (seatIsSleeper ? '56px' : '42px') : (seatIsSleeper ? '66px' : '49px');
    const iconColor = isSelected ? '#ffffff' : isBooked ? '#94a3b8' : seatIsSleeper ? '#059669' : '#4338ca';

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
          borderRadius: seatIsSleeper ? '10px' : '10px 10px 6px 6px',
          background: bg,
          border: `1.5px solid ${borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: compact ? '3px 3px' : '4px 4px',
          cursor: mode === 'customer' && isBooked ? 'not-allowed' : 'pointer',
          boxShadow: isSelected ? '0 4px 12px rgba(79, 70, 229, 0.32)' : '0 1px 2px rgba(15,23,42,0.04)',
          transition: 'all 0.14s ease',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Pillow (for Sleeper) or Headrest Bar (for Seater) */}
        <div
          style={{
            width: seatIsSleeper ? '74%' : '62%',
            height: seatIsSleeper ? (compact ? '6px' : '7px') : (compact ? '3.5px' : '4px'),
            borderRadius: seatIsSleeper ? '3px' : '2px',
            backgroundColor: pillowBg,
            border: seatIsSleeper ? `1px solid ${isSelected ? 'rgba(255,255,255,0.6)' : borderColor}` : 'none',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {seatIsSleeper ? <SleeperPillowBedIcon color={iconColor} /> : <SeaterChairIcon color={iconColor} />}
          <span style={{ fontSize: compact ? '10.5px' : '11.5px', fontWeight: 900, color: textColor, lineHeight: 1 }}>
            {code}
          </span>
        </div>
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
            {lowerSeats.length + upperSeats.length} {effectiveSeaterOnly ? `Seats (${activeLeftCols}+${activeRightCols})` : `Berths/Seats (${activeLeftCols}+${activeRightCols})`}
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
            gridTemplateColumns: gridTemplate,
            gap: '7px',
            textAlign: 'center',
            fontSize: '9px',
            fontWeight: 800,
            color: '#94a3b8',
            textTransform: 'uppercase',
          }}
        >
          {Array.from({ length: activeLeftCols }).map((_, i) => (
            <span key={`lh_${i}`}>{i === 0 ? 'W' : 'Left'}</span>
          ))}
          <span>Aisle</span>
          {Array.from({ length: activeRightCols }).map((_, i) => (
            <span key={`rh_${i}`}>{i === activeRightCols - 1 ? 'W' : `R${i + 1}`}</span>
          ))}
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
                  gridTemplateColumns: gridTemplate,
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
