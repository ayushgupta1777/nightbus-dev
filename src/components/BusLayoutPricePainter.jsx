// ==================== src/components/BusLayoutPricePainter.jsx ====================
import React, { useState } from 'react';
import { IndianRupee, Layers, Sparkles, PaintBucket, CheckCircle2 } from 'lucide-react';
import LuxuryCoachSeatMap from './LuxuryCoachSeatMap';
import {
  COACH_LAYOUT_PRESETS,
  getLayoutPresetById,
  buildSeatConfigFromPreset,
} from '../utils/coachLayoutBuilder';

const FARE_STAMP_PRESETS = [450, 500, 600, 700, 850, 1000];

/**
 * Interactive Bus Layout Selector + Single-Input Click-to-Apply Fare Painter.
 * Owners set Upper (cheaper) / Lower (higher) defaults AND type one amount once,
 * then tap any seats on the 2D layout map to apply ₹500/₹600/₹700 without per-seat inputs.
 */
const BusLayoutPricePainter = ({
  layoutPreset,
  totalSeats,
  lowerFare,
  upperFare,
  seatConfiguration = [],
  busName = 'New Coach',
  onChange,
}) => {
  const [activeDeck, setActiveDeck] = useState('lower');
  const [paintFare, setPaintFare] = useState('600');
  const [paintSeatType, setPaintSeatType] = useState('keep'); // 'keep' | 'seat' | 'sleeper'
  const [lastStampedSeat, setLastStampedSeat] = useState('');

  const preset = getLayoutPresetById(layoutPreset);
  const currentSeats =
    seatConfiguration.length > 0
      ? seatConfiguration
      : buildSeatConfigFromPreset({
          layoutPreset,
          totalSeats,
          lowerFare,
          upperFare,
        });

  const lowerSeats = currentSeats.filter((s) => s.deck !== 'upper');
  const upperSeats = currentSeats.filter((s) => s.deck === 'upper');
  const seaterCount = currentSeats.filter((s) => s.type === 'seat').length;
  const sleeperCount = currentSeats.length - seaterCount;

  const handlePresetPick = (nextPresetId) => {
    const meta = getLayoutPresetById(nextPresetId);
    const nextLowerFare = meta.lowerFareDefault;
    const nextUpperFare = meta.upperFareDefault;
    const nextSeats = buildSeatConfigFromPreset({
      layoutPreset: nextPresetId,
      totalSeats: meta.defaultSeats,
      lowerFare: nextLowerFare,
      upperFare: nextUpperFare,
    });
    setActiveDeck('lower');
    onChange({
      layoutPreset: nextPresetId,
      busType: meta.busType,
      totalSeats: meta.defaultSeats,
      fare: nextLowerFare,
      lowerFare: nextLowerFare,
      upperFare: nextUpperFare,
      seatConfiguration: nextSeats,
    });
  };

  const handleApplyDeckDefaults = (nextLowerVal, nextUpperVal) => {
    const lNum = Number(nextLowerVal) || preset.lowerFareDefault;
    const uNum = Number(nextUpperVal) || preset.upperFareDefault;
    const nextSeats = currentSeats.map((s) => ({
      ...s,
      price: s.deck === 'upper' ? uNum : lNum,
    }));
    onChange({
      lowerFare: lNum,
      upperFare: uNum,
      fare: lNum,
      seatConfiguration: nextSeats,
    });
  };

  const handleTapSeatToPaint = (seat) => {
    const targetCode = seat.seatNumber || seat.number;
    const cleanFare = Math.max(50, Number(String(paintFare).replace(/[^\d]/g, '')) || 600);
    const nextSeats = currentSeats.map((s) => {
      if ((s.seatNumber || s.number) !== targetCode) return s;
      const nextType = paintSeatType === 'keep' ? (s.type || 'sleeper') : paintSeatType;
      return { ...s, type: nextType, price: cleanFare };
    });
    const typeLabel = paintSeatType === 'seat' ? 'Seater • ' : paintSeatType === 'sleeper' ? 'Sleeper • ' : '';
    setLastStampedSeat(`${targetCode} ➔ ${typeLabel}₹${cleanFare}`);
    onChange({
      seatConfiguration: nextSeats,
    });
  };

  const handlePaintAllInActiveDeck = () => {
    const cleanFare = Math.max(50, Number(String(paintFare).replace(/[^\d]/g, '')) || 600);
    const targetDeck = preset.isDoubleDecker ? activeDeck : 'lower';
    const nextSeats = currentSeats.map((s) => {
      if (s.deck !== targetDeck) return s;
      const nextType = paintSeatType === 'keep' ? (s.type || 'sleeper') : paintSeatType;
      return { ...s, type: nextType, price: cleanFare };
    });
    const typeLabel = paintSeatType === 'seat' ? 'SEATER • ' : paintSeatType === 'sleeper' ? 'SLEEPER • ' : '';
    setLastStampedSeat(`${targetDeck.toUpperCase()} DECK ➔ ${typeLabel}₹${cleanFare}`);
    onChange({
      ...(targetDeck === 'upper' ? { upperFare: cleanFare } : { lowerFare: cleanFare, fare: cleanFare }),
      seatConfiguration: nextSeats,
    });
  };

  const handleApplyHybrid10SeaterSplit = () => {
    let lowerIdx = 0;
    const nextSeats = currentSeats.map((s) => {
      if (s.deck === 'upper') {
        return { ...s, type: 'sleeper' };
      }
      const isFrontSeater = lowerIdx < 10;
      lowerIdx += 1;
      return { ...s, type: isFrontSeater ? 'seat' : 'sleeper' };
    });
    setLastStampedSeat('10 Front Seater + Rear & Upper Sleeper Applied');
    onChange({ seatConfiguration: nextSeats });
  };

  return (
    <div
      style={{
        backgroundColor: '#f8fafc',
        border: '1.5px solid #cbd5e1',
        borderRadius: '16px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
        <span style={{ fontSize: '11px', fontWeight: 900, color: '#1e1b4b', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Layers size={14} color="#4f46e5" />
          Bus Deck Layout & Seater / Sleeper Designer
        </span>
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#4338ca', backgroundColor: '#eef2ff', padding: '2px 8px', borderRadius: '99px' }}>
          🪑 {seaterCount} Seater • 🛏️ {sleeperCount} Sleeper
        </span>
      </div>

      {/* Layout Type Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '6px' }}>
        {COACH_LAYOUT_PRESETS.map((p) => {
          const active = p.id === preset.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePresetPick(p.id)}
              style={{
                padding: '7px 8px',
                borderRadius: '10px',
                border: active ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                backgroundColor: active ? '#eef2ff' : '#ffffff',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 900, color: active ? '#312e81' : '#0f172a' }}>
                {active ? '✓ ' : ''}{p.short}
              </div>
              <div style={{ fontSize: '9.5px', color: '#64748b' }}>
                {p.defaultSeats} {p.isDoubleDecker ? 'Seats/Berths' : 'Seats Only'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Default Deck Prices (Upper cheaper vs Lower higher) */}
      <div style={{ display: 'grid', gridTemplateColumns: preset.isDoubleDecker ? '1fr 1fr' : '1fr', gap: '8px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px' }}>
          <label style={{ fontSize: '10px', fontWeight: 800, color: '#475569', display: 'block' }}>
            Lower Deck Base Fare (₹ Higher)
          </label>
          <input
            type="number"
            value={lowerFare}
            onChange={(e) => handleApplyDeckDefaults(e.target.value, upperFare)}
            style={{ width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 800, marginTop: '3px', boxSizing: 'border-box' }}
          />
        </div>
        {preset.isDoubleDecker && (
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px' }}>
            <label style={{ fontSize: '10px', fontWeight: 800, color: '#059669', display: 'block' }}>
              Upper Deck Base Fare (₹ Cheaper)
            </label>
            <input
              type="number"
              value={upperFare}
              onChange={(e) => handleApplyDeckDefaults(lowerFare, e.target.value)}
              style={{ width: '100%', padding: '6px 8px', borderRadius: '8px', border: '1px solid #a7f3d0', fontSize: '12.5px', fontWeight: 800, marginTop: '3px', boxSizing: 'border-box' }}
            />
          </div>
        )}
      </div>

      {/* Single-Input Fare Painter Tool */}
      <div
        style={{
          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
          border: '1.5px solid #fcd34d',
          borderRadius: '12px',
          padding: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '7px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
          <span style={{ fontSize: '11px', fontWeight: 900, color: '#92400e', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <PaintBucket size={13} color="#d97706" />
            Single-Input Seat Price Tool: Enter Fare Once & Tap Any Seat!
          </span>
          {lastStampedSeat && (
            <span style={{ fontSize: '10px', fontWeight: 800, color: '#065f46', background: '#d1fae5', padding: '2px 7px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <CheckCircle2 size={10} /> {lastStampedSeat}
            </span>
          )}
        </div>

        {/* Dedicated Seater vs Sleeper Paint Mode Buttons (Tap button -> tap seats to convert between Chair & Pillowed Sleeper) */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setPaintSeatType((m) => (m === 'seat' ? 'keep' : 'seat'))}
            style={{
              flex: 1,
              minWidth: '105px',
              padding: '7px 10px',
              borderRadius: '10px',
              border: paintSeatType === 'seat' ? '2px solid #4338ca' : '1px solid #cbd5e1',
              backgroundColor: paintSeatType === 'seat' ? '#4f46e5' : '#ffffff',
              color: paintSeatType === 'seat' ? '#ffffff' : '#1e293b',
              fontSize: '11px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
            }}
          >
            <span>🪑</span>
            <span>{paintSeatType === 'seat' ? '✓ Marking SEATER' : 'Seater Seat'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPaintSeatType((m) => (m === 'sleeper' ? 'keep' : 'sleeper'))}
            style={{
              flex: 1,
              minWidth: '105px',
              padding: '7px 10px',
              borderRadius: '10px',
              border: paintSeatType === 'sleeper' ? '2px solid #047857' : '1px solid #cbd5e1',
              backgroundColor: paintSeatType === 'sleeper' ? '#059669' : '#ffffff',
              color: paintSeatType === 'sleeper' ? '#ffffff' : '#065f46',
              fontSize: '11px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
            }}
          >
            <span>🛏️</span>
            <span>{paintSeatType === 'sleeper' ? '✓ Marking SLEEPER (Pillow)' : 'Sleeper Berth'}</span>
          </button>

          <button
            type="button"
            onClick={handleApplyHybrid10SeaterSplit}
            style={{
              padding: '7px 9px',
              borderRadius: '10px',
              border: '1px solid #f59e0b',
              backgroundColor: '#ffffff',
              color: '#92400e',
              fontSize: '10px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            10 Front Seater + Rear Sleeper
          </button>
        </div>

        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '115px' }}>
            <IndianRupee size={13} color="#92400e" style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="number"
              value={paintFare}
              onChange={(e) => setPaintFare(e.target.value)}
              placeholder="600"
              style={{
                width: '100%',
                padding: '7px 8px 7px 24px',
                borderRadius: '9px',
                border: '1.5px solid #f59e0b',
                fontSize: '13px',
                fontWeight: 900,
                backgroundColor: '#ffffff',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', flex: 1 }}>
            {FARE_STAMP_PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setPaintFare(String(amt))}
                style={{
                  padding: '4px 8px',
                  borderRadius: '99px',
                  border: Number(paintFare) === amt ? '1.5px solid #b45309' : '1px solid #fcd34d',
                  backgroundColor: Number(paintFare) === amt ? '#d97706' : '#ffffff',
                  color: Number(paintFare) === amt ? '#ffffff' : '#92400e',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                ₹{amt}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePaintAllInActiveDeck}
            style={{
              backgroundColor: '#92400e',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '7px 9px',
              fontSize: '10.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Sparkles size={11} /> Apply All {preset.isDoubleDecker ? activeDeck : 'Seats'}
          </button>
        </div>
      </div>

      {/* Interactive 2D Seat Map */}
      <LuxuryCoachSeatMap
        lowerSeats={lowerSeats}
        upperSeats={upperSeats}
        activeDeck={activeDeck}
        onDeckChange={setActiveDeck}
        onSeatTap={handleTapSeatToPaint}
        isSeaterOnly={!preset.isDoubleDecker}
        layoutPreset={preset.id}
        showPrices
        compact
        mode="owner"
        coachTitle={`${busName || 'Coach'} • Tap any seat to stamp ₹${paintFare || 600}`}
      />
    </div>
  );
};

export default BusLayoutPricePainter;
