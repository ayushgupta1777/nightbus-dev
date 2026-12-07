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

const dedupeBookings = (list) => {
  const seen = new Set();
  return list.filter((item) => {
    if (!item) return false;
    const key = item.pnr || item._id || item.bookingRef;
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
      if (payload.isYatra) {
        state.yatraBookings = dedupeBookings([payload, ...state.yatraBookings]);
        saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
      } else {
        state.bookings = dedupeBookings([payload, ...state.bookings]);
        saveStoredList(BUS_BOOKINGS_STORAGE_KEY, state.bookings);
      }
    },
    addYatraBooking: (state, action) => {
      const payload = action.payload;
      if (!payload) return;
      state.yatraBookings = dedupeBookings([payload, ...state.yatraBookings]);
      saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
    },
    setBookings: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      state.bookings = dedupeBookings([...state.bookings, ...incoming]);
      saveStoredList(BUS_BOOKINGS_STORAGE_KEY, state.bookings);
    },
    setYatraBookings: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      state.yatraBookings = dedupeBookings([...state.yatraBookings, ...incoming]);
      saveStoredList(YATRA_BOOKINGS_STORAGE_KEY, state.yatraBookings);
    },
    cancelLocalBusBooking: (state, action) => {
      const { idOrPnr, reason, refundAmount, cancellationFee, refundPercent, policyName } = action.payload || {};
      state.bookings = state.bookings.map((b) => {
        if (!b) return b;
        if (b._id === idOrPnr || b.pnr === idOrPnr) {
          return {
            ...b,
            status: 'cancelled',
            cancellationReason: reason,
            refundAmount,
            cancellationFee,
            refundPercent,
            cancelledPolicyName: policyName,
            cancelledAt: new Date().toISOString(),
          };
        }
        return b;
      });
      saveStoredList(BUS_BOOKINGS_STORAGE_KEY, state.bookings);
    },
    cancelLocalYatraBooking: (state, action) => {
      const { idOrPnr, reason, refundAmount, cancellationFee, refundPercent, policyName } = action.payload || {};
      state.yatraBookings = state.yatraBookings.map((y) => {
        if (!y) return y;
        if (y._id === idOrPnr || y.pnr === idOrPnr) {
          return {
            ...y,
            status: 'cancelled',
            cancellationReason: reason,
            refundAmount,
            cancellationFee,
            refundPercent,
            cancelledPolicyName: policyName,
            cancelledAt: new Date().toISOString(),
          };
        }
        return y;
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
