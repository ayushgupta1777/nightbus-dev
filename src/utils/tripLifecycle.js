// ==================== src/utils/tripLifecycle.js ====================
// Shared Departure Cutoff, Boarding & Lifecycle Workflow Diagnostics

export const parseTripDateTime = (dateVal, timeVal = '21:30') => {
  if (!dateVal) return null;
  if (dateVal instanceof Date && !Number.isNaN(dateVal.getTime())) return dateVal;

  const rawTime = String(timeVal || '21:30').trim();

  if (typeof dateVal === 'string' && dateVal.includes('T')) {
    const d = new Date(dateVal);
    if (!Number.isNaN(d.getTime())) return d;
  }

  const cleanDate = String(dateVal).replace(/ at /i, ' ').trim();

  // YYYY-MM-DD local date + optional HH:MM AM/PM parsing
  const isoYmd = cleanDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoYmd) {
    const [, y, m, day] = isoYmd;
    let hh = 21;
    let mm = 30;
    const ampm = rawTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (ampm) {
      hh = Number(ampm[1]);
      mm = Number(ampm[2]);
      const mer = (ampm[3] || '').toUpperCase();
      if (mer === 'PM' && hh < 12) hh += 12;
      if (mer === 'AM' && hh === 12) hh = 0;
    }
    return new Date(Number(y), Number(m) - 1, Number(day), hh, mm, 0, 0);
  }

  let d = new Date(`${cleanDate} ${rawTime}`);
  if (!Number.isNaN(d.getTime())) return d;

  d = new Date(cleanDate);
  if (!Number.isNaN(d.getTime())) return d;

  const norm = cleanDate.replace(/Sept/i, 'Sep');
  d = new Date(`${norm} ${rawTime}`);
  if (!Number.isNaN(d.getTime())) return d;
  d = new Date(norm);
  if (!Number.isNaN(d.getTime())) return d;

  const parts = cleanDate.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (parts) {
    const [, day, month, year] = parts;
    const [hh, mm] = rawTime.split(':');
    return new Date(Number(year), Number(month) - 1, Number(day), Number(hh) || 0, Number(mm) || 0);
  }

  return null;
};

/**
 * Return local calendar YYYY-MM-DD (never off-by-one from UTC at midnight).
 */
export const getLocalYmd = (dateObj = new Date()) => {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * Format Yatra/Bus dates cleanly (e.g. "29 Dec 2026") for ISO strings or Date objects.
 */
export const formatTourDate = (val, fallback = 'Upcoming') => {
  if (!val) return fallback;
  const parsed = parseTripDateTime(val, '12:00');
  if (parsed && !Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return String(val);
};

/**
 * Evaluate Bus search card departure & booking cutoff window.
 */
export const getBusDepartureInfo = (travelDateStr, departureTimeStr = '21:30', cutoffMinutesBefore = 15) => {
  const departureDate = parseTripDateTime(travelDateStr, departureTimeStr);
  if (!departureDate) {
    return {
      departureDate: null,
      isDeparted: false,
      isBookingClosed: false,
      statusLabel: 'Booking Open',
      minutesRemaining: null,
    };
  }

  const nowMs = Date.now();
  const depMs = departureDate.getTime();
  const cutoffMs = depMs - cutoffMinutesBefore * 60 * 1000;
  const minutesRemaining = Math.round((depMs - nowMs) / 60000);
  const isDeparted = nowMs >= depMs;
  const isBookingClosed = nowMs >= cutoffMs;

  let statusLabel = 'Booking Open';
  if (isDeparted) statusLabel = 'Departed • Booking Closed';
  else if (isBookingClosed) statusLabel = 'Cutoff Passed • Boarding Closed';
  else if (minutesRemaining <= 60) statusLabel = `Departs in ${minutesRemaining}m`;

  return {
    departureDate,
    isDeparted,
    isBookingClosed,
    statusLabel,
    minutesRemaining,
  };
};

/**
 * Evaluate Yatra tour package availability & booking cutoff window.
 */
export const getYatraBookingWindowInfo = (pkg = {}) => {
  const startTime = pkg?.departurePoint?.time || '06:00 AM';
  const startDate = parseTripDateTime(pkg.startDate, startTime);
  const endDate = parseTripDateTime(pkg.endDate, '23:59');
  const nowMs = Date.now();

  const totalSeats = Number(pkg.totalSeats) || 40;
  const bookedSeats = Number(pkg.bookedSeats) || 0;
  const seatsLeft = Math.max(0, totalSeats - bookedSeats);
  const pkgStatus = String(pkg.status || 'active').toLowerCase();

  const isTourCompleted = pkgStatus === 'completed' || Boolean(endDate && nowMs > endDate.getTime());
  const isDeparted = Boolean(startDate && nowMs >= startDate.getTime());
  const isSoldOut = seatsLeft <= 0;
  const isCancelled = pkgStatus === 'cancelled';
  const isBookingClosed = isTourCompleted || isDeparted || isSoldOut || isCancelled;

  let statusLabel = 'Booking Open';
  if (isCancelled) statusLabel = 'Tour Cancelled';
  else if (isTourCompleted) statusLabel = 'Tour Completed';
  else if (isDeparted) statusLabel = 'Departed • Booking Closed';
  else if (isSoldOut) statusLabel = 'Sold Out';

  return {
    startDate,
    endDate,
    seatsLeft,
    isDeparted,
    isTourCompleted,
    isSoldOut,
    isBookingClosed,
    statusLabel,
  };
};

/**
 * Evaluate a single booked ticket's lifecycle state + workflow checklist + anomalies.
 */
export const resolveBookingLifecycle = (item = {}, isYatra = false) => {
  const rawStatus = String(item.status || 'confirmed').toLowerCase();
  const isBoarded = Boolean(item.isBoarded);
  const pkg = item.packageId || {};
  const nowMs = Date.now();

  const startDateObj = isYatra
    ? parseTripDateTime(item.startDate || pkg.startDate, pkg?.departurePoint?.time || '06:00 AM')
    : parseTripDateTime(item.travelDate || item.bookingDate, item.departureTime || '21:30');

  const endDateObj = isYatra
    ? parseTripDateTime(item.endDate || pkg.endDate || item.startDate || pkg.startDate, '23:59')
    : startDateObj
      ? new Date(startDateObj.getTime() + 6 * 60 * 60 * 1000)
      : null;

  const hasDeparted = Boolean(startDateObj && nowMs >= startDateObj.getTime());
  const isJourneyEnded = Boolean(endDateObj && nowMs > endDateObj.getTime());

  let resolvedStatus = rawStatus;
  if (rawStatus === 'cancelled') {
    resolvedStatus = 'cancelled';
  } else if (rawStatus === 'pending_approval' || rawStatus === 'rejected') {
    resolvedStatus = rawStatus;
  } else if (rawStatus === 'completed') {
    resolvedStatus = 'completed';
  } else if (isJourneyEnded) {
    resolvedStatus = isBoarded ? 'completed' : 'missed';
  } else if (hasDeparted) {
    resolvedStatus = isBoarded ? 'in_transit' : 'departed_not_boarded';
  } else {
    resolvedStatus = 'confirmed';
  }

  const anomalies = [];
  if (rawStatus === 'confirmed' && isJourneyEnded && !isBoarded) {
    anomalies.push('Trip end time passed without boarding verification (auto-flagged as Missed / No-Show).');
  } else if (rawStatus === 'confirmed' && hasDeparted && !isBoarded) {
    anomalies.push('Departure time has passed and passenger has not yet boarded.');
  }
  if (item.createdAt && startDateObj && new Date(item.createdAt).getTime() > startDateObj.getTime()) {
    anomalies.push('Booking timestamp occurred after scheduled trip departure (cutoff violation).');
  }

  const steps = [
    {
      key: 'booked',
      label: 'Ticket Booked',
      state: 'done',
      detail: item.createdAt ? `Booked at ${new Date(item.createdAt).toLocaleString()}` : 'Booking recorded',
    },
    {
      key: 'approval',
      label: rawStatus === 'pending_approval' ? 'Owner Approval Pending' : rawStatus === 'rejected' ? 'Owner Rejected' : 'Confirmed / Approved',
      state: rawStatus === 'rejected' ? 'error' : rawStatus === 'pending_approval' ? 'waiting' : 'done',
      detail:
        rawStatus === 'pending_approval'
          ? 'Waiting for Bus Owner manual accept/reject'
          : rawStatus === 'rejected'
            ? 'Booking rejected by Bus Owner'
            : 'Seat allocation verified',
    },
    {
      key: 'departure',
      label: 'Departure & Booking Cutoff',
      state: rawStatus === 'cancelled' ? 'skipped' : hasDeparted ? 'done' : 'pending',
      detail: startDateObj
        ? `${startDateObj.toLocaleString()} (${hasDeparted ? 'Departed' : 'Upcoming'})`
        : 'Schedule pending',
    },
    {
      key: 'boarding',
      label: 'Boarding OTP Verification',
      state:
        rawStatus === 'cancelled' || rawStatus === 'rejected'
          ? 'skipped'
          : isBoarded
            ? 'done'
            : hasDeparted
              ? 'warn'
              : 'pending',
      detail: isBoarded
        ? 'Passenger boarded & verified by crew'
        : hasDeparted
          ? 'Not boarded yet despite departure'
          : `OTP ${item.boardingOtp || 'ready'} for conductor scan`,
    },
    {
      key: 'completion',
      label:
        resolvedStatus === 'cancelled'
          ? 'Cancelled & Refunded'
          : resolvedStatus === 'missed'
            ? 'Missed Boarding'
            : resolvedStatus === 'completed'
              ? 'Journey Completed'
              : 'Final Outcome',
      state:
        resolvedStatus === 'cancelled'
          ? 'warn'
          : resolvedStatus === 'missed'
            ? 'error'
            : resolvedStatus === 'completed'
              ? 'done'
              : 'pending',
      detail:
        resolvedStatus === 'cancelled'
          ? `Refund ₹${Number(item.refundAmount || 0).toLocaleString()} (${item.refundPercent ?? 0}%)`
          : resolvedStatus === 'missed'
            ? 'Trip ended without boarding verification'
            : resolvedStatus === 'completed'
              ? 'Trip lifecycle completed cleanly'
              : 'Awaiting trip completion',
    },
  ];

  return {
    resolvedStatus,
    rawStatus,
    isBoarded,
    hasDeparted,
    isJourneyEnded,
    startDateObj,
    endDateObj,
    anomalies,
    steps,
    healthy: anomalies.length === 0,
  };
};
