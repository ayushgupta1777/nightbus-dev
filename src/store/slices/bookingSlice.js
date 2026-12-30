// ==================== src/store/slices/bookingSlice.js ====================
import { createSlice } from '@reduxjs/toolkit';

const BUS_BOOKINGS_STORAGE_KEY = 'nightbus_local_bookings';
const YATRA_BOOKINGS_STORAGE_KEY = 'nightbus_local_yatra_bookings';

const loadStoredList = (key) => {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveStoredList = (key, list) => {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
};

const getCanonicalBookingKeys = (item) => {
  if (!item) return [];
  const keys = [];
  if (item._id) keys.push(`id:${item._id}`);
  if (item.id && item.id !== item._id) keys.push(`id:${item.id}`);
  if (item.pnr) keys.push(`pnr:${item.pnr}`);
  if (item.bookingRef) keys.push(`ref:${item.bookingRef}`);
  return keys;
};

const dedupeBookings = (list) => {
  const seen = new Set();
  return list.filter((item) => {
    if (!item) return false;
    const keys = getCanonicalBookingKeys(item);
    if (keys.length === 0) return true;
    if (keys.some((k) => seen.has(k))) return false;
    keys.forEach((k) => seen.add(k));
    return true;
  });
};

const matchesBookingTarget = (item, payload = {}) => {
  if (!item || !payload) return false;
  const targetId = payload.id || payload._id || payload.idOrPnr;
  const targetPnr = payload.pnr || payload.idOrPnr;
  if (targetPnr && item.pnr && String(item.pnr) === String(targetPnr)) return true;
  if (targetId && item._id && String(item._id) === String(targetId)) return true;
  if (targetId && item.id && String(item.id) === String(targetId)) return true;
  return false;
};

const applyCancellationUpdate = (item, payload = {}, isYatra = false) => {
  const {
    cancellationReason,
    reason,
    refundAmount = 0,
    cancellationFee = 0,
    refundPercent = 0,
    cancelledPolicyName,
    policyName,
    cancelledMemberIndices,
  } = payload;

  const finalReason = cancellationReason || reason || 'Passenger requested cancellation';
  const finalPolicyName = cancelledPolicyName || policyName;
  const existingPassengers = Array.isArray(item.passengers) ? item.passengers : [];
  const totalMembers = Math.max(
    1,
    existingPassengers.length || Number(item.seatsBooked || item.pilgrimsCount || item.seats?.length || 1)
  );
  const fullMemberList = Array.from({ length: totalMembers }, (_, idx) => {
    const p = existingPassengers[idx] || {};
    return {
      ...p,
      name: p.name || `${isYatra ? 'Pilgrim' : 'Passenger'} #${idx + 1}`,
    };
  });
  const hasPartialIndices =
    Array.isArray(cancelledMemberIndices) &&
    cancelledMemberIndices.length > 0 &&
    cancelledMemberIndices.length < totalMembers;

  if (!hasPartialIndices) {
    return {
      ...item,
      status: 'cancelled',
      cancellationReason: finalReason,
      refundAmount: Number(refundAmount || 0) + Number(item.partialRefundAmount || 0),
      cancellationFee,
      refundPercent,
      cancelledPolicyName: finalPolicyName,
      cancelledAt: new Date().toISOString(),
    };
  }

  const cancelSet = new Set(cancelledMemberIndices.map(Number));
  const cancelCount = cancelSet.size;
  const remainingCount = Math.max(1, totalMembers - cancelCount);
  const currentAmt = Number(item.totalAmount || item.amount || 0);
  const perMemberAmt = totalMembers > 0 ? currentAmt / totalMembers : currentAmt;
  const cancelledAmt = Math.round(perMemberAmt * cancelCount);
  const remainingAmt = Math.max(0, Math.round(currentAmt - cancelledAmt));

  const nextPassengers = fullMemberList.filter((_, idx) => !cancelSet.has(idx));
  const nextSeats = Array.isArray(item.seats)
    ? item.seats.filter((_, idx) => !cancelSet.has(idx))
    : item.seats;
  const nextSelectedSeats = Array.isArray(item.selectedSeats)
    ? item.selectedSeats.filter((_, idx) => !cancelSet.has(idx))
    : item.selectedSeats;

  const cancelledNames = fullMemberList
    .filter((_, idx) => cancelSet.has(idx))
    .map((p) => p.name || 'Member')
    .join(', ');

  return {
    ...item,
    ...(isYatra
      ? {
          pilgrimsCount: remainingCount,
          seatsBooked: remainingCount,
          amount: remainingAmt,
          totalAmount: remainingAmt,
          selectedSeats: nextSelectedSeats,
        }
      : {
          seats: Array.isArray(nextSeats) && nextSeats.length > 0 ? nextSeats : item.seats,
          amount: remainingAmt,
          totalAmount: remainingAmt,
        }),
    passengers: nextPassengers.length > 0 ? nextPassengers : item.passengers,
    partialRefundAmount: Number(item.partialRefundAmount || 0) + Number(refundAmount || 0),
    lastPartialCancellation: {
      count: cancelCount,
      members: cancelledNames || `${cancelCount} Member(s)`,
      refundAmount: Number(refundAmount || 0),
      cancellationFee: Number(cancellationFee || 0),
      refundPercent,
      policyName: finalPolicyName,
      reason: finalReason,
      cancelledAt: new Date().toISOString(),
    },
  };
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    selectedSeats: [],
    bookingDetails: null,
    bookings: loadStoredList(BUS_BOOKINGS_STORAGE_KEY),
    yatraBookings: loadStoredList(YATRA_BOOKINGS_STORAGE_KEY),
    isLoading: false,
    error: null,
  },
  reducers: {
    selectSeats: (state, action) => {
      state.selectedSeats = action.payload;
    },
    toggleSeat: (state, action) => {
      const seat = action.payload;
      const index = state.selectedSeats.findIndex((s) => s.seatNumber === seat.seatNumber);
      if (index > -1) {
        state.selectedSeats.splice(index, 1);
      } else {
        state.selectedSeats.push(seat);
      }
    },
    setBookingDetails: (state, action) => {
      state.bookingDetails = action.payload;
    },
    addBooking: (state, action) => {
      const payload = action.payload;
      if (!payload) return;
      const safePayload = {
        ...payload,
        _id: payload._id || `${payload.isYatra ? 'yt' : 'bk'}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      };
      if (safePayload.isYatra) {
        state.yatraBookings = dedupeBookings([safePayload, ...state.yatraBookings]);
        saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
      } else {
        state.bookings = dedupeBookings([safePayload, ...state.bookings]);
        saveStoredList(BUS_BOOKINGS_STORAGE_KEY, state.bookings);
      }
    },
    addYatraBooking: (state, action) => {
      const payload = action.payload;
      if (!payload) return;
      const safePayload = {
        ...payload,
        _id: payload._id || `yt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      };
      state.yatraBookings = dedupeBookings([safePayload, ...state.yatraBookings]);
      saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
    },
    setBookings: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const nowMs = Date.now();
      // Preserve non-Mongo local bookings AND recently created bookings (<10 min) in case backend read lags behind write
      const localOrRecent = state.bookings.filter((b) => {
        if (!/^[0-9a-fA-F]{24}$/.test(String(b?._id || ''))) return true;
        const createdMs = Date.parse(b?.createdAt || '') || 0;
        return createdMs > 0 && nowMs - createdMs < 10 * 60 * 1000;
      });
      state.bookings = dedupeBookings([...incoming, ...localOrRecent]);
      saveStoredList(BUS_BOOKINGS_STORAGE_KEY, state.bookings);
    },
    setYatraBookings: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const nowMs = Date.now();
      // Preserve non-Mongo local yatra bookings AND recently created bookings (<10 min)
      const localOrRecent = state.yatraBookings.filter((y) => {
        if (!/^[0-9a-fA-F]{24}$/.test(String(y?._id || ''))) return true;
        const createdMs = Date.parse(y?.createdAt || '') || 0;
        return createdMs > 0 && nowMs - createdMs < 10 * 60 * 1000;
      });
      state.yatraBookings = dedupeBookings([...incoming, ...localOrRecent]);
      saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
    },
    cancelLocalBusBooking: (state, action) => {
      const payload = action.payload || {};
      state.bookings = state.bookings.map((b) => {
        if (!b || !matchesBookingTarget(b, payload)) return b;
        return applyCancellationUpdate(b, payload, false);
      });
      saveStoredList(BUS_BOOKINGS_STORAGE_KEY, state.bookings);
    },
    cancelLocalYatraBooking: (state, action) => {
      const payload = action.payload || {};
      state.yatraBookings = state.yatraBookings.map((y) => {
        if (!y || !matchesBookingTarget(y, payload)) return y;
        return applyCancellationUpdate(y, payload, true);
      });
      saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearBooking: (state) => {
      state.selectedSeats = [];
      state.bookingDetails = null;
      state.error = null;
    },
  },
});

export const {
  selectSeats,
  toggleSeat,
  setBookingDetails,
  addBooking,
  addYatraBooking,
  setBookings,
  setYatraBookings,
  cancelLocalBusBooking,
  cancelLocalYatraBooking,
  setLoading,
  setError,
  clearBooking,
} = bookingSlice.actions;

export default bookingSlice.reducer;
