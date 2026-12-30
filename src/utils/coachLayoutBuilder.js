// ==================== src/utils/coachLayoutBuilder.js ====================
// Builds standardized Indian bus layouts (2+3, 2+2, 1+1, 1+2, Double Decker, Single Decker Seater)
// with default Lower (higher) vs Upper (cheaper) pricing and single-click fare stamping.

export const COACH_LAYOUT_PRESETS = [
  {
    id: '2x3_seater',
    label: '2×3 Seater (Single Deck)',
    short: '2+3 Seater',
    busType: '2+3 Seater',
    isDoubleDecker: false,
    isSeaterOnly: true,
    lowerLeft: 2,
    lowerRight: 3,
    defaultSeats: 50,
    lowerFareDefault: 550,
    upperFareDefault: 500,
    badge: 'Single Decker • No Sleeper',
  },
  {
    id: '2x2_seater',
    label: '2×2 Seater (Single Deck)',
    short: '2+2 Seater',
    busType: '2+2 Seater',
    isDoubleDecker: false,
    isSeaterOnly: true,
    lowerLeft: 2,
    lowerRight: 2,
    defaultSeats: 44,
    lowerFareDefault: 600,
    upperFareDefault: 550,
    badge: 'Single Decker • No Sleeper',
  },
  {
    id: '1x1_sleeper',
    label: '1×1 Sleeper (1+1)',
    short: '1+1 Sleeper',
    busType: '1+1 Sleeper',
    isDoubleDecker: true,
    isSeaterOnly: false,
    lowerLeft: 1,
    lowerRight: 1,
    upperLeft: 1,
    upperRight: 1,
    defaultSeats: 28,
    lowerFareDefault: 950,
    upperFareDefault: 850,
    badge: 'Luxury Private Cabins',
  },
  {
    id: '1x2_sleeper',
    label: '1×2 Sleeper (2+1)',
    short: '1+2 Sleeper',
    busType: '1+2 Sleeper',
    isDoubleDecker: true,
    isSeaterOnly: false,
    lowerLeft: 1,
    lowerRight: 2,
    upperLeft: 1,
    upperRight: 2,
    defaultSeats: 36,
    lowerFareDefault: 800,
    upperFareDefault: 700,
    badge: 'Standard AC/Non-AC Sleeper',
  },
  {
    id: 'dd_hybrid',
    label: 'Double Decker (Lower Seater + Upper Sleeper)',
    short: 'Double Decker Hybrid',
    busType: 'Double Decker',
    isDoubleDecker: true,
    isSeaterOnly: false,
    lowerLeft: 2,
    lowerRight: 2,
    upperLeft: 1,
    upperRight: 2,
    defaultSeats: 54,
    lowerFareDefault: 600,
    upperFareDefault: 750,
    badge: '40 Seater Lower + Upper Berths',
  },
  {
    id: '2x2_hybrid_52',
    label: '2×2 Mix (10L+10R Seater + Sleeper • 52)',
    short: '2+2 Mix 52',
    busType: 'Double Decker',
    isDoubleDecker: true,
    isSeaterOnly: false,
    lowerLeft: 2,
    lowerRight: 2,
    upperLeft: 2,
    upperRight: 2,
    defaultSeats: 52,
    lowerFareDefault: 600,
    upperFareDefault: 750,
    badge: '20 Front Seater (10L+10R) + Rear & Upper Sleeper',
  },
  {
    id: 'dd_seater',
    label: 'Double Decker (Seater Lower + Seater Upper)',
    short: 'Double Decker Seater',
    busType: 'Double Decker',
    isDoubleDecker: true,
    isSeaterOnly: false,
    lowerLeft: 2,
    lowerRight: 2,
    upperLeft: 2,
    upperRight: 2,
    defaultSeats: 64,
    lowerFareDefault: 650,
    upperFareDefault: 550,
    badge: 'High-Capacity Double Decker',
  },
];

export const getLayoutPresetById = (id) =>
  COACH_LAYOUT_PRESETS.find((p) => p.id === id) || COACH_LAYOUT_PRESETS[3];

export const inferPresetIdFromBusType = (busType = '', layoutPreset = '') => {
  if (layoutPreset && COACH_LAYOUT_PRESETS.some((p) => p.id === layoutPreset)) {
    return layoutPreset;
  }
  const s = String(busType || '').toLowerCase();
  if (s.includes('2+3') || s.includes('2x3')) return '2x3_seater';
  if (s.includes('1+1') || s.includes('1x1')) return '1x1_sleeper';
  if (s.includes('double') || s.includes('hybrid')) return 'dd_hybrid';
  if (s.includes('seater') && !s.includes('sleeper')) return '2x2_seater';
  return '1x2_sleeper';
};

export const buildSeatConfigFromPreset = ({
  layoutPreset = '1x2_sleeper',
  totalSeats,
  lowerFare = 700,
  upperFare = 600,
  existingSeats = null,
} = {}) => {
  const preset = getLayoutPresetById(layoutPreset);
  const safeTotal = Math.max(12, Math.min(80, Number(totalSeats) || preset.defaultSeats));
  const existingMap = new Map(
    Array.isArray(existingSeats)
      ? existingSeats.map((s) => [s.seatNumber || s.number, s])
      : []
  );

  const lFare = Number(lowerFare) || preset.lowerFareDefault;
  const uFare = Number(upperFare) || preset.upperFareDefault;

  if (!preset.isDoubleDecker) {
    const perRow = preset.lowerLeft + preset.lowerRight;
    const seats = [];
    for (let i = 0; i < safeTotal; i++) {
      const code = `S${i + 1}`;
      const row = Math.floor(i / perRow) + 1;
      const column = (i % perRow) + 1;
      const prev = existingMap.get(code);
      seats.push({
        seatNumber: code,
        number: code,
        row,
        column,
        position: column === 1 || column === perRow ? 'window' : 'aisle',
        type: prev?.type || 'seat',
        deck: 'lower',
        price: prev?.price ?? lFare,
        isLadies: Boolean(prev?.isLadies),
        isAvailable: true,
      });
    }
    return seats;
  }

  const lowerCount = preset.id === 'dd_hybrid' ? Math.min(40, Math.ceil(safeTotal * 0.55)) : Math.ceil(safeTotal / 2);
  const upperCount = Math.max(4, safeTotal - lowerCount);

  const buildDeck = (count, prefix, deckName, leftCols, rightCols, defaultFare, seatTypeResolver) => {
    const perRow = leftCols + rightCols;
    return Array.from({ length: count }, (_, i) => {
      const code = `${prefix}${i + 1}`;
      const row = Math.floor(i / perRow) + 1;
      const column = (i % perRow) + 1;
      const prev = existingMap.get(code);
      const resolvedType = typeof seatTypeResolver === 'function' ? seatTypeResolver(i) : seatTypeResolver;
      return {
        seatNumber: code,
        number: code,
        row,
        column,
        position: column === 1 || column === perRow ? 'window' : 'aisle',
        type: prev?.type || resolvedType,
        deck: deckName,
        price: prev?.price ?? defaultFare,
        isLadies: Boolean(prev?.isLadies),
        isAvailable: true,
      };
    });
  };

  const lowerType =
    preset.id === '2x2_hybrid_52'
      ? (idx) => (idx < 20 ? 'seat' : 'sleeper')
      : preset.id === 'dd_hybrid' || preset.id === 'dd_seater'
      ? 'seat'
      : 'sleeper';
  const upperType = preset.id === 'dd_seater' ? 'seat' : 'sleeper';

  return [
    ...buildDeck(lowerCount, 'L', 'lower', preset.lowerLeft, preset.lowerRight, lFare, lowerType),
    ...buildDeck(upperCount, 'U', 'upper', preset.upperLeft || 1, preset.upperRight || 2, uFare, upperType),
  ];
};
