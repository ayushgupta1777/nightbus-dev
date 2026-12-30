// ==================== src/utils/fleetSyncStore.js ====================
// Shared client-side synchronization helpers connecting Owner Route Engine,
// Bus Management / Trip Rates, and Customer Search + Seat Selection across reloads.

export const FLEET_ROUTES_STORAGE_KEY = 'nightbus_fleet_routes';
export const OWNER_BUSES_STORAGE_KEY = 'nightbus_owner_buses';
export const SELECTED_BUS_CACHE_KEY = 'nightbus_selected_bus_cache';
export const COUNTER_BOOKINGS_STORAGE_KEY = 'nightbus_counter_bookings';
export const LOCAL_BOOKINGS_STORAGE_KEY = 'nightbus_local_bookings';
export const LOCAL_YATRA_BOOKINGS_STORAGE_KEY = 'nightbus_local_yatra_bookings';

export const loadLocalBusBookings = () => {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const loadLocalYatraBookings = () => {
  try {
    const raw = localStorage.getItem(LOCAL_YATRA_BOOKINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const normalizeMatchVal = (v) => String(v || '').trim().toLowerCase();

export const bookingMatchesBus = (booking = {}, busRef = {}) => {
  const bId = String(booking.busId?._id || booking.busId || booking.bus?._id || '');
  const refId = String(busRef._id || busRef.busId || '');
  if (bId && refId && bId === refId) return true;

  const bNum = String(booking.busNumber || booking.bus?.busNumber || '').trim().toUpperCase();
  const refNum = String(busRef.registrationNumber || busRef.chassisNumber || busRef.busNumber || '').trim().toUpperCase();
  if (bNum && refNum && bNum === refNum) return true;

  const bName = normalizeMatchVal(booking.busName || booking.bus?.operatorName || booking.bus?.busName);
  const refName = normalizeMatchVal(busRef.busName || busRef.operatorName);
  if (bName && refName && (bName === refName || bName.includes(refName) || refName.includes(bName))) return true;

  return false;
};

export const getLocalBookedSeatsForBus = (busRef = {}, dateStr = '') => {
  const bookings = loadLocalBusBookings();
  const matched = [];
  const targetDate = String(dateStr || '').slice(0, 10);

  bookings.forEach((b) => {
    if (!b || b.isYatra || String(b.status || '').toLowerCase() === 'cancelled') return;
    if (!bookingMatchesBus(b, busRef)) return;
    const bDate = String(b.travelDate || b.date || '').slice(0, 10);
    if (targetDate && bDate && bDate !== targetDate) return;

    const seats = Array.isArray(b.seats) ? b.seats : [];
    const paxList = Array.isArray(b.passengers) ? b.passengers : [];
    const perSeatFare = seats.length > 0 && Number(b.amount || b.totalAmount) > 0
      ? Math.round(Number(b.amount || b.totalAmount) / seats.length)
      : Number(b.amount || b.totalAmount || 0);

    seats.forEach((s, idx) => {
      const seatNumber = typeof s === 'object' ? (s.number || s.seatNumber || s.label) : String(s);
      if (!seatNumber) return;
      const pax = paxList[idx] || paxList[0] || {};
      matched.push({
        number: seatNumber,
        name: pax.name || 'Booked Passenger',
        phone: b.contact?.phone || pax.phone || '—',
        gender: String(pax.gender || 'M').toUpperCase().startsWith('F') ? 'F' : 'M',
        age: pax.age || 28,
        fare: Number(s?.price) > 0 ? Number(s.price) : perSeatFare,
        pnr: b.pnr || b.bookingRef || `NB-${seatNumber}`,
        otp: b.boardingOtp || '482915',
        fromStop: b.from,
        toStop: b.to,
        isBoarded: Boolean(b.isBoarded),
      });
    });
  });

  return matched;
};

export const buildLocalManifestEntries = () => {
  const busList = loadLocalBusBookings();
  const yatraList = loadLocalYatraBookings();
  const entries = [];

  busList.forEach((b) => {
    if (!b || String(b.status || '').toLowerCase() === 'cancelled') return;
    if (b.isYatra) return;
    const seats = Array.isArray(b.seats) && b.seats.length > 0
      ? b.seats.map((s) => (typeof s === 'object' ? s.number || s.label : String(s))).join(', ')
      : 'Seat';
    const firstPax = Array.isArray(b.passengers) && b.passengers.length > 0 ? b.passengers[0] : {};
    const paxNames = Array.isArray(b.passengers) && b.passengers.length > 0
      ? b.passengers.map((p) => p.name).filter(Boolean).join(', ')
      : (firstPax.name || 'Passenger');
    entries.push({
      _id: b._id || b.pnr,
      id: String(b._id || b.pnr || `loc_bus_${entries.length}`),
      entryType: 'bus',
      pnr: b.pnr || b.bookingRef || `NB${String(b._id || '').slice(-6).toUpperCase()}`,
      busId: b.busId || b.bus?._id || 'b1',
      busName: b.busName || b.bus?.operatorName || 'Night Bus Coach',
      busNumber: b.busNumber || b.bus?.busNumber || 'MP-04-NB-1122',
      routeOrTourTitle: `${b.from || 'Origin'} → ${b.to || 'Destination'}`,
      fromStop: { name: b.from || 'Origin' },
      toStop: { name: b.to || 'Destination' },
      seatNumber: seats,
      passengerDetails: {
        name: paxNames,
        phone: b.contact?.phone || firstPax.phone || '',
        age: firstPax.age,
        gender: firstPax.gender,
      },
      status: b.isBoarded ? 'boarded' : (b.status || 'confirmed'),
      isBoarded: Boolean(b.isBoarded),
      isDropped: Boolean(b.isDropped),
      boardingOtp: b.boardingOtp || null,
      exitOtp: b.exitOtp || null,
      travelDate: b.travelDate || b.createdAt,
      createdAt: b.createdAt || new Date().toISOString(),
      amount: b.amount || b.totalAmount || 0,
    });
  });

  yatraList.forEach((y) => {
    if (!y || String(y.status || '').toLowerCase() === 'cancelled') return;
    const firstPax = Array.isArray(y.passengers) && y.passengers.length > 0 ? y.passengers[0] : {};
    const paxNames = Array.isArray(y.passengers) && y.passengers.length > 0
      ? y.passengers.map((p) => p.name).filter(Boolean).join(', ')
      : 'Pilgrim Devotee';
    const seatLabel = Array.isArray(y.selectedSeats) && y.selectedSeats.length > 0
      ? y.selectedSeats.join(', ')
      : `${y.pilgrimsCount || y.seatsBooked || 1} Berth`;
    entries.push({
      _id: y._id || y.pnr,
      id: String(y._id || y.pnr || `loc_yt_${entries.length}`),
      entryType: 'yatra',
      packageId: y.packageId || y._id,
      pnr: y.pnr || y.bookingRef || `YT${String(y._id || '').slice(-6).toUpperCase()}`,
      busId: y.busId || null,
      busName: y.busName || 'Yatra Special Coach',
      busNumber: y.busNumber || 'YATRA-COACH',
      routeOrTourTitle: y.title || 'Pilgrimage Yatra Tour',
      fromStop: { name: y.departureCity || 'Origin' },
      toStop: { name: y.destinationCity || 'Holy Shrine' },
      seatNumber: seatLabel,
      passengerDetails: {
        name: paxNames,
        phone: y.contactPhone || firstPax.phone || '',
        age: firstPax.age,
        gender: firstPax.gender,
      },
      status: y.isBoarded ? 'boarded' : (y.status || 'confirmed'),
      isBoarded: Boolean(y.isBoarded),
      isDropped: Boolean(y.isDropped),
      boardingOtp: y.boardingOtp || null,
      exitOtp: y.exitOtp || null,
      travelDate: y.startDate || y.createdAt,
      createdAt: y.createdAt || new Date().toISOString(),
      amount: y.amount || y.totalAmount || 0,
    });
  });

  return entries.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const DEFAULT_SYNC_BUSES = [
  {
    _id: 'b1',
    chassisNumber: 'MP-04-NB-1122',
    registrationNumber: 'MP-04-NB-1122',
    busName: 'Night Bus Royal Star',
    busType: 'AC Sleeper 2+1',
    layoutPreset: '1x2_sleeper',
    totalSeats: 36,
    fare: 899,
    lowerFare: 899,
    upperFare: 799,
    isActive: true,
    amenities: ['WiFi', 'Charging Port', 'Water Bottle', 'Blanket', 'Pillow'],
    homeDepot: { city: 'Bhopal', pincode: '462001' },
    corridors: [
      {
        id: 'c1',
        name: 'Bhopal ⇄ Indore',
        outbound: { from: 'Bhopal ISBT', to: 'Indore Radisson', departureTime: '21:30', arrivalTime: '06:00', fare: 899 },
        return: { from: 'Indore Radisson', to: 'Bhopal ISBT', departureTime: '22:00', arrivalTime: '06:30', fare: 899 },
      },
    ],
  },
  {
    _id: 'b2',
    chassisNumber: 'MP-09-NB-5544',
    registrationNumber: 'MP-09-NB-5544',
    busName: 'Night Bus Gold Line',
    busType: 'Multi-Axle Volvo Sleeper',
    layoutPreset: '1x2_sleeper',
    totalSeats: 40,
    fare: 950,
    lowerFare: 950,
    upperFare: 850,
    isActive: true,
    amenities: ['WiFi', 'Charging Port', 'Blanket', 'Reading Light'],
    homeDepot: { city: 'Indore', pincode: '452010' },
    corridors: [
      {
        id: 'c1',
        name: 'Indore ⇄ Ujjain',
        outbound: { from: 'Indore Sarwate', to: 'Ujjain Mahakal', departureTime: '20:00', arrivalTime: '22:30', fare: 450 },
        return: { from: 'Ujjain Mahakal', to: 'Indore Sarwate', departureTime: '06:30', arrivalTime: '09:00', fare: 450 },
      },
    ],
  },
  {
    _id: 'b3',
    chassisNumber: 'MP-20-NB-7788',
    registrationNumber: 'MP-20-NB-7788',
    busName: 'Night Bus Express Cruiser',
    busType: 'Push-Back AC Sleeper',
    layoutPreset: '1x2_sleeper',
    totalSeats: 36,
    fare: 650,
    lowerFare: 650,
    upperFare: 550,
    isActive: true,
    amenities: ['Charging Port', 'Water Bottle', 'Blanket'],
    homeDepot: { city: 'Jabalpur', pincode: '482001' },
    corridors: [
      {
        id: 'c1',
        name: 'Jabalpur ⇄ Katni',
        outbound: { from: 'Jabalpur ISBT', to: 'Katni New Bus Stand', departureTime: '19:30', arrivalTime: '22:30', fare: 450 },
        return: { from: 'Katni New Bus Stand', to: 'Jabalpur ISBT', departureTime: '06:00', arrivalTime: '09:00', fare: 450 },
      },
    ],
  },
];

export const loadFleetRoutes = () => {
  try {
    const raw = localStorage.getItem(FLEET_ROUTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveFleetRoutes = (routes) => {
  try {
    localStorage.setItem(FLEET_ROUTES_STORAGE_KEY, JSON.stringify(routes));
  } catch {}
};

export const loadOwnerBusesStore = () => {
  try {
    const raw = localStorage.getItem(OWNER_BUSES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [];
};

export const saveOwnerBusesStore = (buses) => {
  try {
    localStorage.setItem(OWNER_BUSES_STORAGE_KEY, JSON.stringify(buses));
  } catch {}
};

export const upsertOwnerBusPricing = (busObj, patch) => {
  if (!busObj) return [];
  const targetId = String(busObj._id || '');
  const targetReg = String(busObj.registrationNumber || busObj.chassisNumber || busObj.busNumber || '').trim().toUpperCase();
  const existing = loadOwnerBusesStore();
  const baseList = existing.length > 0 ? existing : [...DEFAULT_SYNC_BUSES];

  const nextFare = Number(patch.lowerFare ?? patch.fare ?? busObj.lowerFare ?? busObj.fare);
  const hasValidFare = Number.isFinite(nextFare) && nextFare > 0;

  let matched = false;
  const updated = baseList.map((b) => {
    const bReg = String(b.registrationNumber || b.chassisNumber || b.busNumber || '').trim().toUpperCase();
    const isMatch =
      (targetId && String(b._id) === targetId) ||
      (targetReg && bReg && targetReg === bReg);
    if (!isMatch) return b;
    matched = true;
    const updatedCorridors = Array.isArray(b.corridors) && hasValidFare
      ? b.corridors.map((c, idx) =>
          idx === 0
            ? {
                ...c,
                outbound: { ...(c.outbound || {}), fare: nextFare },
                return: { ...(c.return || {}), fare: nextFare },
              }
            : c
        )
      : b.corridors;
    return {
      ...b,
      ...patch,
      ...(hasValidFare ? { fare: nextFare } : {}),
      ...(updatedCorridors ? { corridors: updatedCorridors } : {}),
      updatedAt: new Date().toISOString(),
    };
  });

  if (!matched && (targetId || targetReg)) {
    updated.unshift({
      ...busObj,
      ...patch,
      ...(hasValidFare ? { fare: nextFare } : {}),
      updatedAt: new Date().toISOString(),
    });
  }

  saveOwnerBusesStore(updated);

  // Sync fare to any linked routes in nightbus_fleet_routes if requested
  if (hasValidFare && patch.syncLinkedRoutes) {
    const routes = loadFleetRoutes();
    if (routes.length > 0) {
      const nextRoutes = routes.map((r) => {
        const sameBus =
          (targetId && String(r.busId) === targetId) ||
          (targetReg && String(r.busNumber || '').trim().toUpperCase() === targetReg);
        if (!sameBus) return r;
        return {
          ...r,
          baseFare: nextFare,
          updatedAt: new Date().toISOString(),
        };
      });
      saveFleetRoutes(nextRoutes);
    }
  }

  return updated;
};

export const syncRouteFareToBusStore = (routeObj) => {
  if (!routeObj) return;
  const parsedFare = Number(routeObj.baseFare);
  if (!Number.isFinite(parsedFare) || parsedFare <= 0) return;
  const busId = String(routeObj.busId || '');
  const busNum = String(routeObj.busNumber || '').trim().toUpperCase();
  if (!busId && !busNum) return;

  const existing = loadOwnerBusesStore();
  if (existing.length === 0) return;

  let changed = false;
  const next = existing.map((b) => {
    const bReg = String(b.registrationNumber || b.chassisNumber || b.busNumber || '').trim().toUpperCase();
    const isMatch = (busId && String(b._id) === busId) || (busNum && bReg === busNum);
    if (!isMatch) return b;
    changed = true;
    const nextSeats = Array.isArray(b.seatConfiguration)
      ? b.seatConfiguration.map((s) => ({ ...s, price: parsedFare }))
      : b.seatConfiguration;
    const nextCorridors = Array.isArray(b.corridors)
      ? b.corridors.map((c, idx) =>
          idx === 0
            ? {
                ...c,
                outbound: { ...(c.outbound || {}), fare: parsedFare },
                return: { ...(c.return || {}), fare: parsedFare },
              }
            : c
        )
      : b.corridors;
    return {
      ...b,
      fare: parsedFare,
      lowerFare: parsedFare,
      upperFare: parsedFare,
      ...(nextSeats ? { seatConfiguration: nextSeats } : {}),
      ...(nextCorridors ? { corridors: nextCorridors } : {}),
      updatedAt: new Date().toISOString(),
    };
  });

  if (changed) {
    saveOwnerBusesStore(next);
  }
};

export const findMatchingOwnerBus = (busRef = {}) => {
  const buses = loadOwnerBusesStore();
  const id = String(busRef.busId || busRef._id || '');
  const num = String(busRef.busNumber || busRef.regNumber || busRef.chassisNumber || '').trim().toUpperCase();
  const name = String(busRef.busName || busRef.operatorName || '').trim().toLowerCase();

  return (
    buses.find((b) => id && String(b._id) === id) ||
    buses.find((b) => {
      const bReg = String(b.registrationNumber || b.chassisNumber || b.busNumber || '').trim().toUpperCase();
      return num && bReg && bReg === num;
    }) ||
    buses.find((b) => name && String(b.busName || '').trim().toLowerCase() === name) ||
    null
  );
};

export const cacheSelectedBus = (busId, payload) => {
  try {
    if (!payload) return;
    localStorage.setItem(SELECTED_BUS_CACHE_KEY, JSON.stringify({ busId: String(busId || payload._id || ''), payload }));
  } catch {}
};

export const loadCachedSelectedBus = (busId) => {
  try {
    const raw = localStorage.getItem(SELECTED_BUS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.payload) return null;
    if (!busId || String(parsed.busId) === String(busId) || String(parsed.payload._id) === String(busId)) {
      return parsed.payload;
    }
    return null;
  } catch {
    return null;
  }
};

const cityTokensMatch = (a, b) => {
  const s1 = String(a || '').toLowerCase().trim();
  const s2 = String(b || '').toLowerCase().trim();
  if (!s1 || !s2) return false;
  if (s1 === s2 || s1.includes(s2) || s2.includes(s1)) return true;
  const t1 = s1.split(/[\s,]+/).filter((w) => w.length >= 3);
  const t2 = s2.split(/[\s,]+/).filter((w) => w.length >= 3);
  return t1.some((w1) => t2.some((w2) => w1.includes(w2) || w2.includes(w1)));
};

const calcDurationLabel = (dep, arr) => {
  try {
    const [dh, dm] = String(dep || '21:30').split(':').map(Number);
    const [ah, am] = String(arr || '06:00').split(':').map(Number);
    let mins = (ah * 60 + am) - (dh * 60 + dm);
    if (mins < 0) mins += 24 * 60;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  } catch {
    return '8h 00m';
  }
};

/**
 * Builds customer-visible journeys from the owner's configured Route Engine routes
 * and overlays any updated bus pricing/seatConfiguration from Bus Management.
 */
export const buildOwnerConfiguredJourneys = (from, to) => {
  const routes = loadFleetRoutes();
  const ownerBuses = loadOwnerBusesStore();
  const results = [];

  routes.forEach((route) => {
    if (route.status === 'paused' || route.isActive === false) return;

    const originName = route.source?.city || '';
    const destName = route.destination?.city || '';
    const stops = Array.isArray(route.intermediateStops) ? route.intermediateStops : [];

    // Build ordered stop timeline: [Origin, ...intermediateStops, Destination]
    const timeline = [
      { name: originName, terminal: route.source?.terminal || originName, fare: 0, isOrigin: true },
      ...stops.map((s) => ({
        name: s.stopName || s.name || '',
        terminal: s.stopName || s.name || '',
        fare: Number(s.fare) || 0,
      })),
      { name: destName, terminal: route.destination?.terminal || destName, fare: Number(route.baseFare) || 0, isDest: true },
    ];

    let fromIdx = -1;
    let toIdx = -1;
    for (let i = 0; i < timeline.length; i++) {
      if (fromIdx === -1 && cityTokensMatch(timeline[i].name, from)) {
        fromIdx = i;
      } else if (fromIdx !== -1 && cityTokensMatch(timeline[i].name, to)) {
        toIdx = i;
        break;
      }
    }

    if (fromIdx === -1 || toIdx === -1 || fromIdx >= toIdx) return;

    const linkedBus =
      ownerBuses.find((b) => route.busId && String(b._id) === String(route.busId)) ||
      ownerBuses.find((b) => {
        const reg = String(b.registrationNumber || b.chassisNumber || '').toUpperCase();
        return route.busNumber && reg === String(route.busNumber).toUpperCase();
      }) ||
      null;

    // Determine exact fare:
    // 1. If full route (origin -> destination), use route.baseFare (or bus fare if route baseFare wasn't lowered).
    // 2. If a specific stage has a positive stage fare, compute difference or stage fare cleanly.
    const routeBaseFare = Number(route.baseFare);
    let resolvedFare = Number.isFinite(routeBaseFare) && routeBaseFare > 0 ? routeBaseFare : 500;
    if (!timeline[toIdx].isDest && timeline[toIdx].fare > 0) {
      const fromStageFare = timeline[fromIdx].isOrigin ? 0 : (timeline[fromIdx].fare || 0);
      const diff = timeline[toIdx].fare - fromStageFare;
      resolvedFare = diff > 0 ? diff : timeline[toIdx].fare;
    } else if (!timeline[fromIdx].isOrigin && timeline[fromIdx].fare > 0 && resolvedFare > timeline[fromIdx].fare) {
      resolvedFare = resolvedFare - timeline[fromIdx].fare;
    }

    const depTime = route.departureTime || '21:30';
    const arrTime = route.arrivalTime || '06:00';
    const busId = linkedBus?._id || route.busId || `bus_${route._id}`;
    const busName = linkedBus?.busName || route.busName || 'Night Bus Express';
    const busNumber = linkedBus?.registrationNumber || linkedBus?.chassisNumber || route.busNumber || 'MP-04-NB-1122';
    const busType = linkedBus?.busType || 'AC Sleeper 2+1';

    // If bus has custom seatConfiguration AND route fare was updated, keep seat prices synced unless per-seat custom
    let seatConfig = Array.isArray(linkedBus?.seatConfiguration) && linkedBus.seatConfiguration.length > 0
      ? linkedBus.seatConfiguration
      : null;

    if (seatConfig && Number.isFinite(routeBaseFare) && routeBaseFare > 0) {
      // Check if bus fare differs from routeBaseFare; if route was updated more recently, reflect routeBaseFare
      const routeTs = Date.parse(route.updatedAt || '') || 0;
      const busTs = Date.parse(linkedBus?.updatedAt || '') || 0;
      if (routeTs >= busTs) {
        seatConfig = seatConfig.map((s) => ({ ...s, price: resolvedFare }));
      } else {
        const seatPrices = seatConfig.map((s) => Number(s.price)).filter((p) => Number.isFinite(p) && p > 0);
        if (seatPrices.length > 0) {
          resolvedFare = Math.min(...seatPrices);
        }
      }
    }

    results.push({
      _id: route._id,
      routeId: route._id,
      busId,
      type: 'direct',
      autoConfirm: !route.requiresManualApproval,
      availability: Number(linkedBus?.totalSeats) || 36,
      totalPrice: resolvedFare,
      totalDuration: calcDurationLabel(depTime, arrTime),
      updatedAt: route.updatedAt || linkedBus?.updatedAt || null,
      layoutPreset: linkedBus?.layoutPreset || '',
      totalSeats: Number(linkedBus?.totalSeats) || 36,
      lowerFare: resolvedFare,
      upperFare: linkedBus?.upperFare && Number(linkedBus.upperFare) > 0 && (Date.parse(linkedBus?.updatedAt || '') || 0) > (Date.parse(route.updatedAt || '') || 0)
        ? Number(linkedBus.upperFare)
        : resolvedFare,
      seatConfiguration: seatConfig,
      pickupPoints: linkedBus?.pickupPoints || [],
      dropPoints: linkedBus?.dropPoints || [],
      cancellationPolicyId: linkedBus?.cancellationPolicyId || '',
      legs: [
        {
          routeId: route._id,
          busId,
          busName,
          busType,
          busNumber,
          departureTime: depTime,
          arrivalTime: arrTime,
          duration: calcDurationLabel(depTime, arrTime),
          from: `${from} (${timeline[fromIdx].terminal || from})`,
          to: `${to} (${timeline[toIdx].terminal || to})`,
          pricePerPerson: resolvedFare,
          totalPrice: resolvedFare,
          totalSeats: Number(linkedBus?.totalSeats) || 36,
          layoutPreset: linkedBus?.layoutPreset || '',
          seatConfiguration: seatConfig,
          lowerFare: resolvedFare,
          upperFare: resolvedFare,
          amenities: linkedBus?.amenities || [],
        },
      ],
    });
  });

  return results;
};
