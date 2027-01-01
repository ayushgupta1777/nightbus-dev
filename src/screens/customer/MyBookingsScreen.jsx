// ==================== src/screens/customer/MyBookingsScreen.jsx (100% AUTHENTIC MOBILE APP REPLICA) ====================
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  setBookings,
  setYatraBookings,
  cancelLocalBusBooking,
  cancelLocalYatraBooking,
} from '../../store/slices/bookingSlice';
import { getUserBookings, cancelBooking } from '../../services/bookingService';
import { getMyYatraBookings, cancelYatraBooking } from '../../services/yatraService';
import { hasLiveBackendToken } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { getPolicyForEntity, calculateRefundBreakdown } from '../../utils/cancellationPolicies';
import CancellationPolicyHighlightCard from '../../components/CancellationPolicyCard';
import RefundTrackerBadge from '../../components/RefundTrackerBadge';
import { resolveBookingLifecycle, formatTourDate } from '../../utils/tripLifecycle';
import { 
  Bus, 
  MapPin, 
  Calendar, 
  Clock, 
  QrCode, 
  Radio, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  X,
  ChevronRight,
  Ticket,
  Users,
  Compass,
  FileText,
  Navigation,
  Bell,
  KeyRound,
  Utensils,
  Gauge,
  RefreshCw
} from 'lucide-react';

/**
 * Ensure Boarding OTP is always a clean 6-digit numeric code (never _id text like "emo_01" or hex)
 */
const resolveSixDigitOtp = (rawOtp, seedStr = '') => {
  const cleaned = rawOtp !== undefined && rawOtp !== null ? String(rawOtp).trim() : '';
  if (/^\d{6}$/.test(cleaned)) return cleaned;

  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length >= 6) return digitsOnly.slice(-6);

  const src = String(seedStr || cleaned || 'nightbus');
  let hash = 0;
  for (let i = 0; i < src.length; i++) {
    hash = (Math.imul(31, hash) + src.charCodeAt(i)) | 0;
  }
  const sixDigit = 100000 + (Math.abs(hash) % 900000);
  return String(sixDigit);
};

/**
 * Robust trip datetime parser for intercity sleeper schedules
 */
const parseTripDateTime = (dateVal, timeVal = '21:30') => {
  if (!dateVal) return null;
  if (dateVal instanceof Date && !isNaN(dateVal.getTime())) return dateVal;
  
  if (typeof dateVal === 'string' && dateVal.includes('T')) {
    const d = new Date(dateVal);
    if (!isNaN(d.getTime())) return d;
  }

  const cleanDate = String(dateVal).replace(/ at /i, ' ').trim();
  
  let d = new Date(`${cleanDate} ${timeVal}`);
  if (!isNaN(d.getTime())) return d;
  
  d = new Date(cleanDate);
  if (!isNaN(d.getTime())) return d;

  const norm = cleanDate.replace(/Sept/i, 'Sep');
  d = new Date(`${norm} ${timeVal}`);
  if (!isNaN(d.getTime())) return d;
  d = new Date(norm);
  if (!isNaN(d.getTime())) return d;

  const parts = cleanDate.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (parts) {
    const [_, day, month, year] = parts;
    const [hh, mm] = (timeVal || '21:30').split(':');
    return new Date(Number(year), Number(month) - 1, Number(day), Number(hh) || 0, Number(mm) || 0);
  }

  return null;
};

/**
 * Universal Normalizer to handle both Backend MongoDB Journey Documents
 * (with populated segments) and Local Redux / Client Bookings.
 * Automatically resolves past trips to 'completed' if journey date/time has passed.
 */
const normalizeBusBooking = (b) => {
  if (!b) return null;

  // 1. PNR / Pass ID
  let pnr = b.pnr || b.bookingRef || b.ticketNumber;
  if (!pnr && b._id) {
    pnr = `NB${b._id.toString().slice(-8).toUpperCase()}`;
  }
  if (!pnr) {
    pnr = 'NB' + Math.floor(10000000 + Math.random() * 90000000);
  }

  // 2. Segments handling (MongoDB Journey model stores stops & seats in segments)
  const segments = Array.isArray(b.segments) && b.segments.length > 0 ? b.segments : null;
  const firstSeg = segments ? segments[0] : null;
  const lastSeg = segments ? segments[segments.length - 1] : null;

  // 3. Origin & Destination
  const from = b.from || firstSeg?.fromStop?.name || 'Bhopal';
  const to = b.to || lastSeg?.toStop?.name || 'Indore';

  // 4. Bus Operator Name & Registration Number
  const busName = b.busName || firstSeg?.busId?.operatorName || firstSeg?.busId?.busName || b.bus?.operatorName || 'Night Bus Royal Star';
  const busNumber = b.busNumber || firstSeg?.busId?.registrationNumber || firstSeg?.busId?.chassisNumber || b.bus?.busNumber || 'MP-04-NB-1122';

  // 5. Travel Date & Time
  let rawDate = b.travelDate || firstSeg?.travelDate || b.bookingDate || b.createdAt;
  const departureTime = b.departureTime || firstSeg?.departureTime || b.bus?.departureTime || '21:30';
  let travelDate = '26 Oct 2026';
  
  const tripDateTime = parseTripDateTime(rawDate, departureTime);
  if (tripDateTime && !isNaN(tripDateTime.getTime())) {
    travelDate = tripDateTime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } else if (typeof rawDate === 'string' && rawDate.trim()) {
    travelDate = rawDate;
  }

  // 6. Seats / Berths
  let seats = [];
  if (Array.isArray(b.seats) && b.seats.length > 0) {
    seats = b.seats.map((s) => (typeof s === 'object' ? s.number || s.label || 'Berth' : String(s)));
  } else if (segments) {
    seats = segments.map((s) => s.seatNumber || (typeof s === 'string' ? s : null)).filter(Boolean);
  }
  if (seats.length === 0) {
    seats = ['L6'];
  }

  // 7. Passengers
  let passengers = [];
  if (Array.isArray(b.passengers) && b.passengers.length > 0) {
    passengers = b.passengers;
  } else if (segments) {
    passengers = segments.map((s) => s.passengerDetails).filter(Boolean);
  }
  if (passengers.length === 0) {
    passengers = [{ name: 'Passenger', age: '28', gender: 'male' }];
  }

  // 8. Amount & Lifecycle Status (Boarding-aware transition: Confirmed / In Transit / Missed / Completed / Cancelled)
  const amount = b.amount || b.totalAmount || 944;
  const boardingOtp = resolveSixDigitOtp(
    b.boardingOtp || b.otp || firstSeg?.boardingOtp,
    `${pnr}_${b._id || ''}`
  );
  const isBoarded = Boolean(b.isBoarded || firstSeg?.isBoarded);
  const lifecycle = resolveBookingLifecycle(
    {
      ...b,
      travelDate: rawDate || travelDate,
      departureTime,
      isBoarded,
    },
    false
  );
  const status = lifecycle.resolvedStatus;

  return {
    _id: b._id || pnr,
    pnr,
    boardingOtp,
    isBoarded,
    from,
    to,
    busName,
    busNumber,
    travelDate,
    departureTime,
    seats,
    passengers,
    amount,
    status,
    isPastTrip: lifecycle.isJourneyEnded,
    cancellationPolicyId: b.cancellationPolicyId,
    cancellationPolicy: b.cancellationPolicy,
    refundAmount: b.refundAmount,
    cancellationFee: b.cancellationFee,
    refundPercent: b.refundPercent,
    cancellationReason: b.cancellationReason,
    cancelledPolicyName: b.cancelledPolicyName,
    refundStatus: b.refundStatus,
    refundMethod: b.refundMethod,
    razorpayRefundId: b.razorpayRefundId,
    refundSpeed: b.refundSpeed,
    bankReferenceNumber: b.bankReferenceNumber,
    paymentMethod: b.paymentMethod,
    raw: b,
  };
};

const getOffsetDateIso = (offsetDays) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  return dt.toISOString().split('T')[0];
};

const SEEDED_DEFAULT_BOOKINGS = [
  {
    _id: 'bk_demo_01',
    pnr: 'NB88492019',
    busName: 'Night Bus Royal Star',
    busNumber: 'MP-04-NB-1122',
    from: 'Katni',
    to: 'Jabalpur',
    travelDate: getOffsetDateIso(5),
    departureTime: '21:30',
    seats: ['L6'],
    passengers: [{ name: 'Rajesh Verma', age: '28', gender: 'male', seatNumber: 'L6' }],
    amount: 944,
    boardingOtp: '482915',
    cancellationPolicyId: 'pol_flex_standard',
    status: 'confirmed',
  },
  {
    _id: 'bk_demo_02',
    pnr: 'NB55129031',
    busName: 'Night Bus Gold Line',
    busNumber: 'MP-09-NB-5544',
    from: 'Bhopal',
    to: 'Indore',
    travelDate: getOffsetDateIso(-6),
    departureTime: '22:00',
    seats: ['L1', 'L3'],
    passengers: [{ name: 'Rajesh Verma', age: '28', gender: 'male', seatNumber: 'L1' }],
    amount: 1888,
    boardingOtp: '739104',
    cancellationPolicyId: 'pol_flex_standard',
    status: 'completed',
  },
];

const SEEDED_DEFAULT_YATRA = [
  {
    _id: 'yt_demo_01',
    pnr: 'YT99214481',
    title: 'Char Dham Deluxe Pilgrimage',
    destinationCity: 'Badrinath & Kedarnath',
    startDate: getOffsetDateIso(9),
    endDate: getOffsetDateIso(19),
    pilgrimsCount: 2,
    selectedSeats: ['L1', 'L2'],
    passengers: [
      { name: 'Rajesh Sharma', age: 42 },
      { name: 'Sunita Sharma', age: 39 },
    ],
    amount: 37998,
    boardingOtp: '591842',
    cancellationPolicyId: 'pol_pilgrim_easy',
    status: 'confirmed',
    departureCity: 'Haridwar',
  },
  {
    _id: 'yt_demo_02',
    pnr: 'YT44120938',
    title: 'Jyotirlinga Darshan Corridor',
    destinationCity: 'Ujjain & Omkareshwar',
    startDate: getOffsetDateIso(-12),
    endDate: getOffsetDateIso(-8),
    pilgrimsCount: 1,
    amount: 8999,
    boardingOtp: '847291',
    cancellationPolicyId: 'pol_pilgrim_easy',
    status: 'completed',
    departureCity: 'Indore',
  },
];

const mergeUniqueBookings = (...lists) => {
  const seen = new Set();
  const merged = [];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item) continue;
      const keys = [];
      if (item._id) keys.push(`id:${item._id}`);
      if (item.id && item.id !== item._id) keys.push(`id:${item.id}`);
      if (item.pnr) keys.push(`pnr:${item.pnr}`);
      if (item.bookingRef) keys.push(`ref:${item.bookingRef}`);
      if (keys.length > 0 && keys.some((k) => seen.has(k))) continue;
      keys.forEach((k) => seen.add(k));
      merged.push(item);
    }
  }
  return merged.sort((a, b) => {
    const tA = new Date(a.createdAt || a.bookingDate || 0).getTime() || 0;
    const tB = new Date(b.createdAt || b.bookingDate || 0).getTime() || 0;
    return tB - tA;
  });
};

const MyBookingsScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { t } = useLanguage();

  const user = useSelector((state) => state.auth.user);
  const reduxBookings = useSelector((state) => state.booking.bookings) || [];
  const reduxYatraBookings = useSelector((state) => state.booking.yatraBookings) || [];

  const [activeTab, setActiveTab] = useState(location.state?.defaultTab || 'bus'); // 'bus' or 'yatra'
  const [filter, setFilter] = useState('all'); // 'all', 'confirmed', 'completed', 'cancelled'
  const [rawBookings, setRawBookings] = useState([]);
  const [backendYatraBookings, setBackendYatraBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedQRBooking, setSelectedQRBooking] = useState(null);
  const [liveTrackingTour, setLiveTrackingTour] = useState(null);
  const [selectedYatraDetails, setSelectedYatraDetails] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelMemberIndices, setCancelMemberIndices] = useState([]);
  const [cancelReason, setCancelReason] = useState('Change of travel plans');
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelToast, setCancelToast] = useState('');

  const SEEDED_OVERRIDE_KEY = 'nightbus_seeded_booking_overrides';
  const [seededOverrides, setSeededOverrides] = useState(() => {
    try {
      const raw = localStorage.getItem('nightbus_seeded_booking_overrides');
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  const buildMemberList = (item, isYatra) => {
    const rawList = Array.isArray(item.passengers) && item.passengers.length > 0 ? item.passengers : [];
    const expectedCount = isYatra
      ? Math.max(rawList.length, Number(item.seatsBooked || item.pilgrimsCount || 1))
      : Math.max(rawList.length, Array.isArray(item.seats) ? item.seats.length : 1);
    const list = [];
    for (let i = 0; i < expectedCount; i++) {
      const p = rawList[i] || {};
      const seatLabel = isYatra
        ? item.selectedSeats?.[i] || null
        : (Array.isArray(item.seats) ? item.seats[i] : p.seatNumber) || null;
      list.push({
        index: i,
        name: p.name || `${isYatra ? 'Pilgrim' : 'Passenger'} #${i + 1}`,
        seat: seatLabel,
      });
    }
    return list;
  };

  const computeBreakdownForTarget = (item, isYatra, selectedIndices) => {
    const policy = getPolicyForEntity(item, isYatra);
    const depDate = isYatra
      ? (item.startDate || item.packageId?.startDate || getOffsetDateIso(5))
      : (item.travelDate || getOffsetDateIso(5));
    const depTime = isYatra
      ? (item.departurePoint?.time || '06:00')
      : (item.departureTime || '21:30');
    const members = buildMemberList(item, isYatra);
    const totalMembers = Math.max(1, members.length);
    const cancelCount = Math.max(1, selectedIndices.length);
    const totalPaid = Number(item.totalAmount || item.amount || 0);
    const proratedAmount = Math.round((totalPaid / totalMembers) * cancelCount);
    const breakdown = calculateRefundBreakdown(policy, depDate, depTime, proratedAmount);
    return { policy, members, totalMembers, cancelCount, totalPaid, proratedAmount, breakdown };
  };

  const handleOpenCancelModal = (item, isYatra) => {
    const members = buildMemberList(item, isYatra);
    const allIndices = members.map((m) => m.index);
    // Default to single-member cancellation when multiple members exist so customer doesn't accidentally cancel everyone at once
    const initialSelection = allIndices.length > 1 ? [allIndices[0]] : allIndices;
    const computed = computeBreakdownForTarget(item, isYatra, initialSelection);
    setCancelMemberIndices(initialSelection);
    setCancelReason('Change of travel plans');
    setCancelTarget({
      item,
      isYatra,
      policy: computed.policy,
      members: computed.members,
      totalMembers: computed.totalMembers,
      breakdown: computed.breakdown,
    });
  };

  const toggleCancelMember = (memberIdx) => {
    if (!cancelTarget) return;
    setCancelMemberIndices((prev) =>
      prev.includes(memberIdx)
        ? prev.filter((i) => i !== memberIdx)
        : [...prev, memberIdx].sort((a, b) => a - b)
    );
  };

  const activeCancelBreakdown = cancelTarget
    ? computeBreakdownForTarget(
        cancelTarget.item,
        cancelTarget.isYatra,
        cancelMemberIndices
      )
    : null;

  const handleConfirmCancellation = async () => {
    if (!cancelTarget || !activeCancelBreakdown || cancelMemberIndices.length === 0) return;
    setCancelLoading(true);
    const { item, isYatra, members: targetMembers } = cancelTarget;
    const { policy, totalMembers, cancelCount, breakdown } = activeCancelBreakdown;
    const isFullCancel = cancelCount >= totalMembers;
    const cancelSet = new Set(cancelMemberIndices.map(Number));
    const fullPassengerPool = Array.isArray(item.passengers) && item.passengers.length >= totalMembers
      ? item.passengers
      : targetMembers.map((m) => ({ name: m.name }));
    const remainingPassengers = fullPassengerPool.filter((_, idx) => !cancelSet.has(idx));
    const remainingSelectedSeats = Array.isArray(item.selectedSeats)
      ? item.selectedSeats.filter((_, idx) => !cancelSet.has(idx))
      : item.selectedSeats;
    const remainingBusSeats = Array.isArray(item.seats)
      ? item.seats.filter((_, idx) => !cancelSet.has(idx))
      : item.seats;
    const targetPnr = item.pnr || item.bookingRef || item.displayPnr || undefined;
    const targetOverrideKey = item._id || targetPnr;
    const cancelId = item._id || targetPnr;
    const origPaid = Number(item.amount || item.totalAmount || breakdown.refundAmount || 0);
    const refundPayload = {
      id: item._id,
      pnr: targetPnr,
      cancellationReason: cancelReason.trim() || 'Passenger requested cancellation',
      refundAmount: breakdown.refundAmount,
      cancellationFee: breakdown.cancellationFee,
      refundPercent: breakdown.refundPercent,
      cancelledPolicyName: policy.name,
      cancelledMemberIndices: isFullCancel ? undefined : cancelMemberIndices,
      cancelledAt: new Date().toISOString(),
      cancelledBy: 'customer',
      refundProcessedBy: 'NightBus Automated Refund Desk',
      originalPaidAmount: origPaid,
      refundMethod: item.paymentMethod === 'wallet' ? 'wallet' : 'razorpay_original_source',
      refundDestination: item.paymentMethod === 'wallet'
        ? 'NightBus App Wallet (Instant Credit)'
        : 'Original Bank / UPI Account (via Razorpay)',
    };

    try {
      if (isYatra) {
        const isLiveMongoYatra =
          hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(cancelId || ''));
        if (isLiveMongoYatra) {
          const cancelRes = await cancelYatraBooking(
            cancelId,
            refundPayload.cancellationReason,
            isFullCancel ? undefined : cancelMemberIndices
          );
          if (!cancelRes?.success) {
            throw new Error(cancelRes?.message || 'Cancellation failed on server');
          }
          if (typeof cancelRes.refundAmount === 'number') {
            refundPayload.refundAmount = cancelRes.refundAmount;
          }
          if (typeof cancelRes.cancellationFee === 'number') {
            refundPayload.cancellationFee = cancelRes.cancellationFee;
          }
          if (typeof cancelRes.refundPercent === 'number') {
            refundPayload.refundPercent = cancelRes.refundPercent;
          }
          if (cancelRes.policyName) {
            refundPayload.cancelledPolicyName = cancelRes.policyName;
          }
          if (cancelRes.refundStatus) refundPayload.refundStatus = cancelRes.refundStatus;
          if (cancelRes.refundMethod) refundPayload.refundMethod = cancelRes.refundMethod;
          if (cancelRes.razorpayRefundId) refundPayload.razorpayRefundId = cancelRes.razorpayRefundId;
          if (cancelRes.bankTransactionId) refundPayload.bankReferenceNumber = cancelRes.bankTransactionId;
          if (cancelRes.estimatedSettlementText) refundPayload.estimatedSettlementText = cancelRes.estimatedSettlementText;
        }
        dispatch(cancelLocalYatraBooking(refundPayload));
        dispatch(cancelLocalBusBooking(refundPayload));
        setBackendYatraBookings((prev) =>
          prev.map((y) => {
            const matches =
              (targetPnr && (y.pnr === targetPnr || y.bookingRef === targetPnr)) ||
              (item._id && y._id && String(y._id) === String(item._id));
            if (!matches) return y;
            if (isFullCancel) return { ...y, ...refundPayload, status: 'cancelled' };
            const remCount = Math.max(1, totalMembers - cancelCount);
            const curAmt = Number(y.totalAmount || y.amount || 0);
            const remAmt = Math.max(0, curAmt - Math.round((curAmt / totalMembers) * cancelCount));
            return {
              ...y,
              pilgrimsCount: remCount,
              seatsBooked: remCount,
              passengers: remainingPassengers,
              selectedSeats: remainingSelectedSeats,
              amount: remAmt,
              totalAmount: remAmt,
              partialRefundAmount: Number(y.partialRefundAmount || 0) + Number(breakdown.refundAmount || 0),
            };
          })
        );
      } else {
        const isLiveMongoBus =
          hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(cancelId || ''));
        if (isFullCancel && isLiveMongoBus) {
          const cancelRes = await cancelBooking(cancelId, refundPayload.cancellationReason);
          if (!cancelRes?.success) {
            throw new Error(cancelRes?.message || 'Bus cancellation failed on server');
          }
          if (typeof cancelRes.refundAmount === 'number') refundPayload.refundAmount = cancelRes.refundAmount;
          if (typeof cancelRes.cancellationFee === 'number') refundPayload.cancellationFee = cancelRes.cancellationFee;
          if (typeof cancelRes.refundPercent === 'number') refundPayload.refundPercent = cancelRes.refundPercent;
          if (cancelRes.policyName) refundPayload.cancelledPolicyName = cancelRes.policyName;
          if (cancelRes.refundStatus) refundPayload.refundStatus = cancelRes.refundStatus;
          if (cancelRes.refundMethod) refundPayload.refundMethod = cancelRes.refundMethod;
          if (cancelRes.razorpayRefundId) refundPayload.razorpayRefundId = cancelRes.razorpayRefundId;
          if (cancelRes.bankTransactionId) refundPayload.bankReferenceNumber = cancelRes.bankTransactionId;
          if (cancelRes.estimatedSettlementText) refundPayload.estimatedSettlementText = cancelRes.estimatedSettlementText;
        } else if (isFullCancel) {
          try {
            await cancelBooking(cancelId, refundPayload.cancellationReason);
          } catch (err) {}
        }
        dispatch(cancelLocalBusBooking(refundPayload));
        setRawBookings((prev) =>
          prev.map((b) => {
            const matches =
              (targetPnr && b.pnr === targetPnr) ||
              (item._id && b._id && String(b._id) === String(item._id));
            if (!matches) return b;
            if (isFullCancel) return { ...b, ...refundPayload, status: 'cancelled' };
            const curAmt = Number(b.totalAmount || b.amount || 0);
            const remAmt = Math.max(0, curAmt - Math.round((curAmt / totalMembers) * cancelCount));
            return {
              ...b,
              seats: remainingBusSeats,
              passengers: remainingPassengers,
              amount: remAmt,
              totalAmount: remAmt,
              partialRefundAmount: Number(b.partialRefundAmount || 0) + Number(breakdown.refundAmount || 0),
            };
          })
        );
      }

      if (targetOverrideKey) {
        const nextOverrides = {
          ...seededOverrides,
          [targetOverrideKey]: isFullCancel
            ? {
                ...(seededOverrides[targetOverrideKey] || {}),
                status: 'cancelled',
                refundAmount:
                  Number(breakdown.refundAmount || 0) + Number(item.partialRefundAmount || 0),
                refundPercent: breakdown.refundPercent,
                cancellationReason: refundPayload.cancellationReason,
              }
            : {
                ...(seededOverrides[targetOverrideKey] || {}),
                pilgrimsCount: Math.max(1, totalMembers - cancelCount),
                seatsBooked: Math.max(1, totalMembers - cancelCount),
                passengers: remainingPassengers,
                selectedSeats: remainingSelectedSeats,
                seats: isYatra ? item.seats : remainingBusSeats,
                amount: Math.max(0, Number(item.totalAmount || item.amount || 0) - Math.round((Number(item.totalAmount || item.amount || 0) / totalMembers) * cancelCount)),
                partialRefundAmount:
                  Number(item.partialRefundAmount || 0) + Number(breakdown.refundAmount || 0),
                lastPartialCount: cancelCount,
              },
        };
        setSeededOverrides(nextOverrides);
        try {
          localStorage.setItem(SEEDED_OVERRIDE_KEY, JSON.stringify(nextOverrides));
        } catch {}
      }

      setCancelToast(
        refundPayload.estimatedSettlementText
          ? `${isYatra ? 'Yatra' : 'Bus'} ticket ${item.displayPnr || targetPnr || ''} cancelled. Refund ₹${refundPayload.refundAmount.toLocaleString()} (${refundPayload.refundPercent}%) • ${refundPayload.estimatedSettlementText}`
          : isFullCancel
            ? `${isYatra ? 'Yatra' : 'Bus'} ticket ${item.displayPnr || targetPnr || ''} cancelled. Refund ₹${refundPayload.refundAmount.toLocaleString()} (${refundPayload.refundPercent}%) initiated.`
            : `Cancelled ${cancelCount} of ${totalMembers} member(s) on ${item.displayPnr || targetPnr || ''}. Refund ₹${refundPayload.refundAmount.toLocaleString()} initiated.`
      );
      setTimeout(() => setCancelToast(''), 5500);
    } catch (cancelErr) {
      const errMsg = cancelErr?.message || 'Cancellation failed. Please try again.';
      setCancelToast(`⚠️ ${errMsg}`);
      setTimeout(() => setCancelToast(''), 7000);
    } finally {
      setCancelLoading(false);
      setCancelTarget(null);
    }
  };

  useEffect(() => {
    if (location.state?.defaultTab) {
      setActiveTab(location.state.defaultTab);
    }
  }, [location.state?.defaultTab]);

  useEffect(() => {
    loadAllBookings();
  }, [user]);

  const loadAllBookings = async () => {
    setLoading(true);
    const userId = user?._id || user?.id;

    // 1. Fetch Bus Bookings from backend
    if (userId && hasLiveBackendToken()) {
      try {
        const res = await getUserBookings(userId);
        const fetchedBus = res?.bookings || res?.data?.bookings || (Array.isArray(res?.data) ? res.data : []);
        if (Array.isArray(fetchedBus) && fetchedBus.length > 0) {
          setRawBookings(fetchedBus);
          dispatch(setBookings(fetchedBus));
        }
      } catch (e) {
        console.warn('Backend booking sync note:', e);
      }

      // 2. Fetch Yatra Bookings from backend
      try {
        const yRes = await getMyYatraBookings();
        const fetchedYatra = Array.isArray(yRes?.data) ? yRes.data : [];
        if (yRes?.success) {
          setBackendYatraBookings(fetchedYatra);
          dispatch(setYatraBookings(fetchedYatra));
        }
      } catch (e) {}
    }

    setLoading(false);
  };

  // Combine backend + local/Redux bookings (live backend data MUST win over stale Redux/localStorage cache)
  const localBusOnly = reduxBookings.filter((b) => !b?.isYatra);
  const localYatraFromBusSlice = reduxBookings.filter((b) => b?.isYatra);
  const mergedBusBookings = mergeUniqueBookings(rawBookings, localBusOnly);
  const combinedList = (mergedBusBookings.length > 0 ? mergedBusBookings : SEEDED_DEFAULT_BOOKINGS).map((b) => {
    const key = b?._id || b?.pnr;
    const ov = (b?.pnr && seededOverrides[b.pnr]) || (key && seededOverrides[key]) || null;
    return ov && !b._isLocalEdited ? { ...b, ...ov } : b;
  });

  const isActiveGroupStatus = (s) =>
    ['confirmed', 'pending_approval', 'in_transit', 'departed_not_boarded'].includes(s);
  const isPastGroupStatus = (s) => ['completed', 'missed'].includes(s);

  const normalizedBusBookings = combinedList
    .map(normalizeBusBooking)
    .filter(Boolean);

  const filteredBus = normalizedBusBookings.filter((b) => {
    if (filter === 'all') return true;
    if (filter === 'confirmed') return isActiveGroupStatus(b.status);
    if (filter === 'completed') return isPastGroupStatus(b.status);
    return b.status === filter;
  });

  const mergedYatraList = mergeUniqueBookings(backendYatraBookings, reduxYatraBookings, localYatraFromBusSlice);
  const effectiveYatraList = (mergedYatraList.length > 0 ? mergedYatraList : SEEDED_DEFAULT_YATRA).map((y) => {
    const key = y?._id || y?.pnr || y?.bookingRef;
    const ov = (key && seededOverrides[key]) || (y?.pnr && seededOverrides[y.pnr]) || null;
    return ov ? { ...y, ...ov } : y;
  });

  const normalizedYatraBookings = effectiveYatraList.map((y) => {
    const lifecycle = resolveBookingLifecycle(y, true);
    return { ...y, status: lifecycle.resolvedStatus, lifecycle };
  });

  const filteredYatra = normalizedYatraBookings.filter((y) => {
    if (filter === 'all') return true;
    if (filter === 'confirmed') return isActiveGroupStatus(y.status);
    if (filter === 'completed') return isPastGroupStatus(y.status);
    return y.status === filter;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#f1f5f9', minHeight: '100%' }}>
      {/* ── Native Purple Header (Matching Mobile Screen) ──────────────── */}
      <div style={{
        backgroundColor: '#4f46e5',
        padding: '22px 20px 26px',
        borderBottomLeftRadius: '26px',
        borderBottomRightRadius: '26px',
        color: '#ffffff',
        boxShadow: '0 4px 15px rgba(79, 70, 229, 0.25)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <div>
            <div style={{ fontSize: '20px', fontWeight: 900, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
              {t('bookings.title', 'My Bookings & Tickets')}
            </div>
            {user && (
              <div style={{ fontSize: '11px', color: '#e0e7ff', fontWeight: 700, marginTop: '3px' }}>
                Account: {user.name || 'Traveller'} ({user.phone || user.role || 'customer'})
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={loadAllBookings}
            disabled={loading}
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.35)',
              borderRadius: '10px',
              padding: '6px 10px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <RefreshCw size={12} />
            <span>{loading ? 'Syncing' : 'Refresh'}</span>
          </button>
        </div>

        {/* Primary Type Toggle: Bus Bookings vs Yatra Tours */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          backgroundColor: 'rgba(255, 255, 255, 0.18)',
          borderRadius: '14px',
          padding: '4px',
          gap: '4px',
        }}>
          <button
            onClick={() => setActiveTab('bus')}
            style={{
              backgroundColor: activeTab === 'bus' ? '#ffffff' : 'transparent',
              color: activeTab === 'bus' ? '#4f46e5' : '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Bus size={15} />
            <span>{t('bookings.busTab', 'Bus Bookings')} ({normalizedBusBookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('yatra')}
            style={{
              backgroundColor: activeTab === 'yatra' ? '#ffffff' : 'transparent',
              color: activeTab === 'yatra' ? '#4f46e5' : '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <Sparkles size={15} />
            <span>{t('bookings.yatraTab', 'Yatra Tours')} ({normalizedYatraBookings.length})</span>
          </button>
        </div>
      </div>

      {/* ── Filter Chips Row (Resilient Un-squashable Native Row) ───────── */}
      <div style={{
        display: 'flex',
        gap: '8px',
        padding: '14px 16px 6px',
        overflowX: 'auto',
        scrollbarWidth: 'none',
        flexShrink: 0,
        WebkitOverflowScrolling: 'touch',
      }}>
        {[
          { 
            id: 'all', 
            label: t('bookings.allTab', 'All'), 
            icon: Ticket, 
            count: activeTab === 'bus' ? normalizedBusBookings.length : normalizedYatraBookings.length 
          },
          { 
            id: 'confirmed', 
            label: t('bookings.upcoming', 'Confirmed'), 
            icon: CheckCircle2, 
            count: activeTab === 'bus' 
              ? normalizedBusBookings.filter(b => isActiveGroupStatus(b.status)).length 
              : normalizedYatraBookings.filter(y => isActiveGroupStatus(y.status)).length 
          },
          { 
            id: 'completed', 
            label: t('bookings.completed', 'Completed'), 
            icon: Clock, 
            count: activeTab === 'bus' 
              ? normalizedBusBookings.filter(b => isPastGroupStatus(b.status)).length 
              : normalizedYatraBookings.filter(y => isPastGroupStatus(y.status)).length 
          },
          { 
            id: 'cancelled', 
            label: t('bookings.cancelled', 'Cancelled'), 
            icon: X, 
            count: activeTab === 'bus' 
              ? normalizedBusBookings.filter(b => b.status === 'cancelled').length 
              : normalizedYatraBookings.filter(y => y.status === 'cancelled').length 
          },
        ].map((tab) => {
          const isActive = filter === tab.id;
          const IconComponent = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                minHeight: '36px',
                height: '36px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 800,
                border: isActive ? '1.5px solid #4f46e5' : '1.5px solid #e2e8f0',
                cursor: 'pointer',
                backgroundColor: isActive ? '#4f46e5' : '#ffffff',
                color: isActive ? '#ffffff' : '#334155',
                boxShadow: isActive ? '0 3px 10px rgba(79, 70, 229, 0.25)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <IconComponent size={13} color={isActive ? '#ffffff' : '#64748b'} />
              <span>{tab.label}</span>
              <span style={{
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : '#f1f5f9',
                color: isActive ? '#ffffff' : '#64748b',
                padding: '1px 6px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 800,
                marginLeft: '2px',
              }}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Bookings List ──────────────────────────────────────────────── */}
      <div style={{ padding: '10px 16px 100px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        
        {/* BUS BOOKINGS TAB */}
        {activeTab === 'bus' && (
          filteredBus.length === 0 ? (
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '36px 20px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}>
              <Ticket size={42} color="#cbd5e1" style={{ margin: '0 auto 10px' }} />
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{t('bookings.noBookings', 'No Bus Bookings Found')}</div>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 16px' }}>
                You have no {filter !== 'all' ? filter : ''} bus reservations.
              </p>
              <button
                onClick={() => navigate('/')}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Search Overnight Buses
              </button>
            </div>
          ) : (
            filteredBus.map((booking) => (
              <div
                key={booking._id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '20px',
                  padding: '16px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  border: '1px solid #f1f5f9',
                }}
              >
                {/* Header: PNR + Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                      PNR NUMBER
                    </span>
                    <div style={{ fontSize: '15px', fontWeight: 900, color: '#4f46e5' }}>
                      {booking.pnr}
                    </div>
                  </div>

                  <span style={{
                    backgroundColor:
                      booking.status === 'confirmed' || booking.status === 'in_transit'
                        ? '#ecfdf5'
                        : booking.status === 'missed' || booking.status === 'departed_not_boarded'
                          ? '#fffbeb'
                          : booking.status === 'completed'
                            ? '#f1f5f9'
                            : '#fef2f2',
                    color:
                      booking.status === 'confirmed' || booking.status === 'in_transit'
                        ? '#059669'
                        : booking.status === 'missed' || booking.status === 'departed_not_boarded'
                          ? '#b45309'
                          : booking.status === 'completed'
                            ? '#475569'
                            : '#dc2626',
                    border:
                      booking.status === 'confirmed' || booking.status === 'in_transit'
                        ? '1px solid #a7f3d0'
                        : booking.status === 'missed' || booking.status === 'departed_not_boarded'
                          ? '1px solid #fcd34d'
                          : booking.status === 'completed'
                            ? '1px solid #cbd5e1'
                            : '1px solid #fecaca',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}>
                    {(booking.status === 'confirmed' || booking.status === 'in_transit') && (
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                    )}
                    {booking.status === 'completed' && <CheckCircle2 size={12} color="#475569" />}
                    {booking.status === 'cancelled' && <span>✕</span>}
                    {booking.status === 'in_transit'
                      ? 'In Transit'
                      : booking.status === 'departed_not_boarded'
                        ? 'Departed • Not Boarded'
                        : booking.status === 'missed'
                          ? 'Missed / No-Show'
                          : booking.status}
                  </span>
                </div>

                {/* Route */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 0',
                  borderTop: '1px solid #f1f5f9',
                  borderBottom: '1px solid #f1f5f9',
                }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '12px',
                    backgroundColor: '#eef2ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6366f1',
                  }}>
                    <Bus size={20} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>{booking.from}</span>
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>→</span>
                      <span style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>{booking.to}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                      <span style={{ fontSize: '12px', color: '#475569', fontWeight: 700 }}>{booking.busName}</span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          backgroundColor: '#fef3c7',
                          color: '#92400e',
                          border: '1px solid #f59e0b',
                          borderRadius: '6px',
                          padding: '2px 7px',
                          fontSize: '11px',
                          fontWeight: 900,
                          fontFamily: 'monospace',
                          letterSpacing: '0.4px',
                        }}
                      >
                        🚌 {booking.busNumber || 'MP-04-NB-1122'}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>FARE</div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#059669' }}>₹{booking.amount}</div>
                  </div>
                </div>

                {/* Schedule & Berths */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                    <Calendar size={14} color="#6366f1" />
                    <span>{booking.travelDate} at {booking.departureTime}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Berths:</span>
                    {booking.seats.map((s) => (
                      <span
                        key={s}
                        style={{
                          backgroundColor: '#e0e7ff',
                          color: '#4338ca',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 800,
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {booking.passengers?.[0]?.name && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#475569', fontWeight: 600 }}>
                    <Users size={13} color="#6366f1" />
                    <span>
                      {booking.passengers.map((p) => `${p.name}${p.age ? ` (${p.age})` : ''}`).join(', ')}
                    </span>
                  </div>
                )}

                {isActiveGroupStatus(booking.status) && (
                  <div style={{
                    backgroundColor: booking.isBoarded ? '#ecfdf5' : '#fffbeb',
                    border: `1px dashed ${booking.isBoarded ? '#6ee7b7' : '#fcd34d'}`,
                    borderRadius: '12px',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <KeyRound size={14} color={booking.isBoarded ? '#059669' : '#d97706'} />
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: booking.isBoarded ? '#065f46' : '#92400e' }}>
                        {booking.isBoarded ? 'Boarded & Verified' : 'Boarding OTP'}
                      </span>
                    </div>
                    <span style={{
                      backgroundColor: '#ffffff',
                      color: booking.isBoarded ? '#059669' : '#4f46e5',
                      border: `1px solid ${booking.isBoarded ? '#a7f3d0' : '#c7d2fe'}`,
                      padding: '3px 10px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 900,
                      fontFamily: 'monospace',
                      letterSpacing: '2px',
                    }}>
                      {booking.boardingOtp}
                    </span>
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  {isActiveGroupStatus(booking.status) ? (
                    <>
                      <button
                        onClick={() => setSelectedQRBooking(booking)}
                        style={{
                          flex: 1,
                          backgroundColor: '#4f46e5',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '10px',
                          fontSize: '12px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 8px rgba(79, 70, 229, 0.25)',
                        }}
                      >
                        <QrCode size={15} />
                        <span>{t('bookings.viewQr', 'QR Boarding Pass')}</span>
                      </button>

                      <button
                        onClick={() => navigate(`/live-tracking/${booking.pnr}`, { state: { booking } })}
                        style={{
                          backgroundColor: '#eef2ff',
                          color: '#4338ca',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '10px 12px',
                          fontSize: '12px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          cursor: 'pointer',
                        }}
                      >
                        <Radio size={14} />
                        <span>{t('bookings.trackLive', 'Live Track')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenCancelModal(booking, false)}
                        style={{
                          backgroundColor: '#fef2f2',
                          color: '#dc2626',
                          border: '1px solid #fecaca',
                          borderRadius: '12px',
                          padding: '10px 12px',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {t('bookings.cancelBtn', 'Cancel')}
                      </button>
                    </>
                  ) : isPastGroupStatus(booking.status) ? (
                    <>
                      <button
                        onClick={() => setSelectedQRBooking(booking)}
                        style={{
                          flex: 1,
                          backgroundColor: '#f8fafc',
                          color: '#334155',
                          border: '1px solid #cbd5e1',
                          borderRadius: '12px',
                          padding: '10px',
                          fontSize: '12px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <FileText size={15} color="#475569" />
                        <span>E-Ticket & Receipt</span>
                      </button>

                      <button
                        onClick={() => navigate(`/results?from=${booking.from}&to=${booking.to}`)}
                        style={{
                          backgroundColor: '#eef2ff',
                          color: '#4338ca',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '10px 14px',
                          fontSize: '12px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          cursor: 'pointer',
                        }}
                      >
                        <RefreshCw size={14} />
                        <span>Book Again</span>
                      </button>
                    </>
                  ) : (
                    <RefundTrackerBadge
                      booking={booking}
                      bookingType="bus"
                      onRefundUpdated={(updated) => {
                        setRawBookings((prev) =>
                          prev.map((row) =>
                            String(row._id) === String(booking._id)
                              ? { ...row, refundStatus: updated.status, bankReferenceNumber: updated.bankTransactionId }
                              : row
                          )
                        );
                      }}
                    />
                  )}
                </div>
              </div>
            ))
          )
        )}

        {/* YATRA TOURS TAB */}
        {activeTab === 'yatra' && (
          filteredYatra.length === 0 ? (
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '36px 20px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}>
              <Sparkles size={42} color="#cbd5e1" style={{ margin: '0 auto 10px' }} />
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>No Pilgrimage Tours Booked</div>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 16px' }}>
                Explore spiritual corridor tours with VIP darshan and sleeper berths.
              </p>
              <button
                onClick={() => navigate('/yatra')}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Explore Yatra Packages 🛕
              </button>
            </div>
          ) : (
            filteredYatra.map((yatra) => {
              const pnr = yatra.pnr || yatra.bookingRef || (yatra._id ? `YTR${yatra._id.toString().slice(-6).toUpperCase()}` : 'YT-PASS');
              const title = yatra.title || yatra.packageId?.title || 'Char Dham Pilgrimage';
              const city = yatra.destinationCity || yatra.packageId?.destinationCity || 'Holy Shrines';
              const fromCity = yatra.departureCity || yatra.packageId?.departurePoint?.city || 'Origin';
              const count = yatra.seatsBooked || yatra.pilgrimsCount || yatra.passengers?.length || 1;
              const amount = yatra.totalAmount || yatra.amount || 8999;
              const status = (yatra.status || 'confirmed').toLowerCase();
              const isBoarded = yatra.isBoarded || false;
              const boardingOtp = resolveSixDigitOtp(yatra.boardingOtp, `${pnr}_${yatra._id || ''}`);
              const pkg = yatra.packageId || {};
              const tourStatus = (pkg.status || 'active').toLowerCase();
              const currentLocation = pkg.currentLocation || yatra.currentLocation || {
                currentCity: fromCity,
                nextStop: city,
                speed: 0,
                eta: 'Scheduled',
                lastUpdated: new Date()
              };
              const announcements = pkg.announcements || yatra.announcements || [];
              const yatraDetailPayload = {
                ...yatra,
                pnr,
                title,
                city,
                fromCity,
                count,
                amount,
                status,
                isBoarded,
                boardingOtp,
                pkg,
                tourStatus,
                currentLocation,
                announcements,
              };

              return (
                <div
                  key={yatra._id || pnr}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '20px',
                    padding: '16px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    border: '1px solid #f1f5f9',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                        YATRA PNR
                      </span>
                      <div style={{ fontSize: '15px', fontWeight: 900, color: '#4f46e5' }}>
                        {pnr}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{
                        backgroundColor:
                          status === 'cancelled'
                            ? '#fef2f2'
                            : status === 'pending_approval' || status === 'missed' || status === 'departed_not_boarded'
                              ? '#fffbeb'
                              : status === 'rejected'
                                ? '#fee2e2'
                                : isBoarded || tourStatus === 'in_progress' || status === 'in_transit' || status === 'completed'
                                  ? '#ecfdf5'
                                  : '#eef2ff',
                        color:
                          status === 'cancelled' || status === 'rejected'
                            ? '#dc2626'
                            : status === 'pending_approval' || status === 'missed' || status === 'departed_not_boarded'
                              ? '#b45309'
                              : isBoarded || tourStatus === 'in_progress' || status === 'in_transit' || status === 'completed'
                                ? '#059669'
                                : '#4338ca',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}>
                        {status === 'cancelled'
                          ? 'Cancelled'
                          : status === 'pending_approval'
                            ? '⏳ Owner Approval'
                            : status === 'rejected'
                              ? 'Rejected'
                              : status === 'completed'
                                ? '✓ Completed'
                                : isBoarded
                                  ? (
                                      <>
                                        <CheckCircle2 size={12} />
                                        <span>{tourStatus === 'in_progress' || status === 'in_transit' ? 'Boarded • In Transit' : 'Boarded'}</span>
                                      </>
                                    )
                                  : status === 'missed'
                                    ? 'Missed / No-Show'
                                    : status === 'departed_not_boarded'
                                      ? 'Departed • Not Boarded'
                                      : status === 'in_transit'
                                        ? '● In Transit'
                                        : tourStatus === 'in_progress'
                                          ? '● In Progress'
                                          : 'Confirmed'}
                      </span>
                    </div>
                  </div>

                  <div
                    onClick={() => setSelectedYatraDetails(yatraDetailPayload)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 0',
                      borderTop: '1px solid #f1f5f9',
                      borderBottom: '1px solid #f1f5f9',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '12px',
                      backgroundColor: '#fef3c7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#d97706',
                    }}>
                      <Sparkles size={20} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>
                        {title}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                        {city} • {count} Pilgrim{count > 1 ? 's' : ''} ({yatra.mealPreference ? yatra.mealPreference.toUpperCase() : 'SATVIK VEG'})
                      </div>
                      {Array.isArray(yatra.selectedSeats) && yatra.selectedSeats.length > 0 && (
                        <div style={{ fontSize: '11px', color: '#4338ca', fontWeight: 800, marginTop: '3px' }}>
                          🪑 Selected Berths: {yatra.selectedSeats.join(', ')}
                        </div>
                      )}
                      {yatra.partialRefundAmount > 0 && status !== 'cancelled' && (
                        <div style={{ fontSize: '10.5px', color: '#b45309', fontWeight: 800, marginTop: '3px', backgroundColor: '#fffbeb', padding: '2px 7px', borderRadius: '6px', display: 'inline-block' }}>
                          Partial cancel refund initiated: ₹{Number(yatra.partialRefundAmount).toLocaleString()}
                        </div>
                      )}
                      {Array.isArray(yatra.passengers) && yatra.passengers.length > 0 && (
                        <div style={{ fontSize: '11px', color: '#475569', fontWeight: 600, marginTop: '3px' }}>
                          {yatra.passengers.map((p) => `${p.name}${p.age ? ` (${p.age})` : ''}`).join(', ')}
                        </div>
                      )}
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>TOTAL</div>
                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#059669' }}>₹{amount.toLocaleString()}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                      <Calendar size={14} color="#6366f1" />
                      <span>
                        {formatTourDate(yatra.startDate || pkg.startDate)} → {formatTourDate(yatra.endDate || pkg.endDate)}
                      </span>
                    </div>

                    <span style={{ fontSize: '11px', color: '#4f46e5', fontWeight: 800 }}>
                      ✓ Satvik Meals Included
                    </span>
                  </div>

                  {status !== 'cancelled' && (
                    <div style={{
                      backgroundColor: isBoarded ? '#ecfdf5' : '#fffbeb',
                      border: `1px dashed ${isBoarded ? '#6ee7b7' : '#fcd34d'}`,
                      borderRadius: '12px',
                      padding: '8px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <KeyRound size={14} color={isBoarded ? '#059669' : '#d97706'} />
                          <span style={{ fontSize: '11.5px', fontWeight: 800, color: isBoarded ? '#065f46' : '#92400e' }}>
                            {isBoarded ? 'Pilgrim Boarded & Verified' : 'Yatra Boarding OTP'}
                          </span>
                        </div>
                        <span style={{
                          backgroundColor: '#ffffff',
                          color: isBoarded ? '#059669' : '#4f46e5',
                          border: `1px solid ${isBoarded ? '#a7f3d0' : '#c7d2fe'}`,
                          padding: '3px 10px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: 900,
                          fontFamily: 'monospace',
                          letterSpacing: '2px',
                        }}>
                          {boardingOtp}
                        </span>
                      </div>
                      {isBoarded && (
                        <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#047857', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px' }}>
                          <span>
                            Verified by: {yatra.boardedBy?.staffName || 'Assigned Crew'}
                            {yatra.boardedBy?.staffRole ? ` (${yatra.boardedBy.staffRole})` : ''}
                            {yatra.boardedBy?.method ? ` • ${String(yatra.boardedBy.method).toUpperCase().replace('_', ' ')}` : ''}
                          </span>
                          {yatra.boardedAt && (
                            <span>{new Date(yatra.boardedAt).toLocaleString()}</span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                    {status === 'cancelled' || status === 'rejected' ? (
                      <>
                        <RefundTrackerBadge
                          booking={yatra}
                          bookingType="yatra"
                          onRefundUpdated={(updated) => {
                            setBackendYatraBookings((prev) =>
                              prev.map((row) =>
                                String(row._id) === String(yatra._id)
                                  ? { ...row, refundStatus: updated.status, bankReferenceNumber: updated.bankTransactionId }
                                  : row
                              )
                            );
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedYatraDetails(yatraDetailPayload)}
                          style={{
                            flexBasis: '100%',
                            backgroundColor: '#eef2ff',
                            color: '#4338ca',
                            border: '1px solid #c7d2fe',
                            borderRadius: '12px',
                            padding: '9px 12px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          Details & Refund Log
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setSelectedQRBooking({
                            pnr,
                            busName: title,
                            busNumber: pkg.busId?.busNumber || 'YATRA-COACH',
                            from: fromCity,
                            to: city,
                            seats: [`${count} Pilgrims (${yatra.mealPreference || 'Satvik Veg'})`],
                            amount,
                            boardingOtp,
                            isBoarded,
                            isYatra: true,
                          })}
                          style={{
                            flex: 1,
                            backgroundColor: '#4f46e5',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '12px',
                            padding: '10px',
                            fontSize: '12px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <QrCode size={15} />
                          <span>Pass & OTP</span>
                        </button>

                        <button
                          onClick={() => setLiveTrackingTour({
                            pnr,
                            title,
                            fromCity,
                            city,
                            tourStatus,
                            currentLocation,
                            announcements,
                            boardingOtp,
                            isBoarded,
                            count,
                            mealPreference: yatra.mealPreference || 'Satvik Veg',
                            busNumber: pkg.busId?.busNumber || 'YATRA-COACH',
                            packageId: pkg._id || yatra.packageId,
                          })}
                          style={{
                            flex: 1,
                            backgroundColor: '#0f172a',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '12px',
                            padding: '10px',
                            fontSize: '12px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <Radio size={14} color="#10b981" />
                          <span>Live GPS & Chat</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedYatraDetails(yatraDetailPayload)}
                          style={{
                            backgroundColor: '#eef2ff',
                            color: '#4338ca',
                            border: '1px solid #c7d2fe',
                            borderRadius: '12px',
                            padding: '10px 12px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          Details
                        </button>

                        {!isBoarded &&
                          tourStatus !== 'completed' &&
                          tourStatus !== 'in_progress' &&
                          status !== 'cancelled' &&
                          status !== 'rejected' &&
                          status !== 'completed' &&
                          status !== 'missed' ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenCancelModal(
                                {
                                  ...yatra,
                                  displayPnr: pnr,
                                  title,
                                  amount,
                                  startDate: yatra.startDate || pkg.startDate,
                                },
                                true
                              )
                            }
                            style={{
                              flexBasis: '100%',
                              backgroundColor: '#fef2f2',
                              color: '#dc2626',
                              border: '1.5px solid #fca5a5',
                              borderRadius: '12px',
                              padding: '10px 14px',
                              fontSize: '12.5px',
                              fontWeight: 900,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                            }}
                          >
                            <X size={14} />
                            <span>
                              {count > 1
                                ? `Cancel Ticket (Select Member • ${count} Pilgrims)`
                                : 'Cancel Ticket'}
                            </span>
                          </button>
                        ) : (isBoarded || tourStatus === 'in_progress') && status !== 'cancelled' && status !== 'rejected' && (
                          <div style={{
                            flexBasis: '100%',
                            backgroundColor: '#f8fafc',
                            color: '#475569',
                            border: '1px solid #e2e8f0',
                            borderRadius: '10px',
                            padding: '7px 10px',
                            fontSize: '11px',
                            fontWeight: 700,
                            textAlign: 'center',
                          }}>
                            🔒 Cancel locked — {isBoarded ? `Already boarded (verified by ${yatra.boardedBy?.staffName || 'crew'})` : 'Tour already in progress'}. Tap Details for full log.
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )
        )}

      </div>

      {/* ── QR Code Boarding Pass Modal ──────────────────────────────────── */}
      {selectedQRBooking && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '24px',
            width: '100%',
            maxWidth: '360px',
            textAlign: 'center',
            position: 'relative',
          }}>
            <button
              onClick={() => setSelectedQRBooking(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <X size={20} color="#0f172a" />
            </button>

            <div style={{ fontSize: '18px', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
              Digital Boarding Pass
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '18px' }}>
              Show this QR code to bus conductor upon boarding
            </div>

            {/* High Quality Rendered QR */}
            <div style={{
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '20px',
              display: 'inline-block',
              border: '2px dashed #cbd5e1',
              marginBottom: '16px',
            }}>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(selectedQRBooking.isYatra ? `YATRA:${selectedQRBooking.pnr}|OTP:${selectedQRBooking.boardingOtp || ''}|SEATS:${selectedQRBooking.seats?.join(',')}` : `TICKET:${selectedQRBooking.pnr}|ROUTE:${selectedQRBooking.from}-${selectedQRBooking.to}|SEATS:${selectedQRBooking.seats?.join(',')}`)}`}
                alt="Boarding QR"
                style={{ width: '180px', height: '180px', display: 'block' }}
              />
            </div>

            {selectedQRBooking.boardingOtp && (
              <div style={{
                margin: '8px 0 16px',
                padding: '12px',
                backgroundColor: '#f8fafc',
                borderRadius: '16px',
                border: '1.5px dashed #cbd5e1',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Boarding Check-in OTP
                </div>
                <div style={{ fontSize: '26px', fontWeight: 900, color: '#4f46e5', letterSpacing: '4px', margin: '4px 0' }}>
                  {selectedQRBooking.boardingOtp}
                </div>
                <div style={{
                  display: 'inline-block',
                  padding: '3px 10px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontWeight: 800,
                  backgroundColor: selectedQRBooking.isBoarded ? '#ecfdf5' : '#fef3c7',
                  color: selectedQRBooking.isBoarded ? '#059669' : '#d97706',
                  marginTop: '2px'
                }}>
                  {selectedQRBooking.isBoarded ? '✓ Boarded & Verified' : '⏳ Show OTP at Boarding Point'}
                </div>
              </div>
            )}

            <div style={{ fontSize: '15px', fontWeight: 900, color: '#4f46e5' }}>
              PNR: {selectedQRBooking.pnr}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
              {selectedQRBooking.from} → {selectedQRBooking.to}
            </div>
            <div style={{
              margin: '8px auto 4px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#fef3c7',
              border: '1.5px solid #f59e0b',
              borderRadius: '10px',
              padding: '5px 12px',
              fontSize: '13px',
              fontWeight: 900,
              color: '#78350f',
              fontFamily: 'monospace',
            }}>
              🚌 VEHICLE NO: {selectedQRBooking.busNumber || 'MP-04-NB-1122'}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              Berths: {selectedQRBooking.seats?.join(', ')} • {selectedQRBooking.busName}
            </div>

            <button
              onClick={() => setSelectedQRBooking(null)}
              style={{
                marginTop: '20px',
                width: '100%',
                backgroundColor: '#0f172a',
                color: '#ffffff',
                padding: '12px',
                borderRadius: '12px',
                border: 'none',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Close Pass
            </button>
          </div>
        </div>
      )}

      {/* ── Live Yatra Tour Tracking & Announcements Modal ─────────────────── */}
      {liveTrackingTour && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(8px)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '480px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
            position: 'relative',
          }}>
            {/* Header */}
            <div style={{
              padding: '20px',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontWeight: 800,
                    backgroundColor: liveTrackingTour.tourStatus === 'in_progress' ? '#10b981' : '#f59e0b',
                    color: '#ffffff',
                    letterSpacing: '0.5px',
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ffffff', display: 'inline-block' }} />
                    {liveTrackingTour.tourStatus === 'in_progress' ? 'LIVE ON ROUTE' : liveTrackingTour.tourStatus.toUpperCase()}
                  </span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>PNR: {liveTrackingTour.pnr}</span>
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#ffffff', margin: 0 }}>
                  {liveTrackingTour.title}
                </h3>
                <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '2px' }}>
                  {liveTrackingTour.fromCity} ➔ {liveTrackingTour.city} • Coach: {liveTrackingTour.busNumber}
                </div>
              </div>

              <button
                onClick={() => setLiveTrackingTour(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#ffffff',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* GPS Telemetry Grid */}
              <div style={{
                background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
                borderRadius: '18px',
                padding: '16px',
                border: '1px solid #e2e8f0',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: '#4f46e5' }}>
                    <Navigation size={15} />
                    <span>Live GPS Telemetry</span>
                  </div>
                  <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600 }}>
                    Updated {liveTrackingTour.currentLocation?.lastUpdated ? new Date(liveTrackingTour.currentLocation.lastUpdated).toLocaleTimeString() : 'Just now'}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ backgroundColor: '#ffffff', padding: '10px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>CURRENT CITY / HALT</div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                      {liveTrackingTour.currentLocation?.currentCity || liveTrackingTour.fromCity}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#ffffff', padding: '10px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>NEXT MILESTONE / TEMPLE</div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#4f46e5', marginTop: '2px' }}>
                      {liveTrackingTour.currentLocation?.nextStop || liveTrackingTour.city}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#ffffff', padding: '10px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>SPEED</div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#10b981', marginTop: '2px' }}>
                      {liveTrackingTour.currentLocation?.speed || 0} km/h
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#ffffff', padding: '10px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>ESTIMATED ARRIVAL (ETA)</div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#d97706', marginTop: '2px' }}>
                      {liveTrackingTour.currentLocation?.eta || 'On Schedule'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Boarding OTP Quick Banner */}
              <div style={{
                backgroundColor: liveTrackingTour.isBoarded ? '#ecfdf5' : '#fffbeb',
                border: `1.5px solid ${liveTrackingTour.isBoarded ? '#a7f3d0' : '#fde68a'}`,
                borderRadius: '16px',
                padding: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: liveTrackingTour.isBoarded ? '#065f46' : '#92400e' }}>
                    {liveTrackingTour.isBoarded ? '✓ You Are Boarded & Verified' : 'Boarding Check-in OTP'}
                  </div>
                  <div style={{ fontSize: '12px', color: liveTrackingTour.isBoarded ? '#047857' : '#b45309', marginTop: '2px' }}>
                    {liveTrackingTour.count} Pilgrims • {liveTrackingTour.mealPreference}
                  </div>
                </div>

                {!liveTrackingTour.isBoarded && (
                  <div style={{
                    backgroundColor: '#ffffff',
                    padding: '6px 14px',
                    borderRadius: '10px',
                    border: '1px solid #f59e0b',
                    fontSize: '18px',
                    fontWeight: 900,
                    letterSpacing: '2px',
                    color: '#d97706',
                  }}>
                    {liveTrackingTour.boardingOtp}
                  </div>
                )}
              </div>

              {/* Tour Captain Announcements & Chat Feed */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <Bell size={16} color="#4f46e5" />
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                    Tour Captain Broadcasts & Announcements
                  </span>
                </div>

                {liveTrackingTour.announcements && liveTrackingTour.announcements.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                    {liveTrackingTour.announcements.map((ann, idx) => (
                      <div key={idx} style={{
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '14px',
                        padding: '12px',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#4f46e5' }}>
                            📢 {ann.senderName || 'Tour Captain'}
                          </span>
                          <span style={{ fontSize: '10px', color: '#94a3b8' }}>
                            {ann.createdAt ? new Date(ann.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today'}
                          </span>
                        </div>
                        <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.4' }}>
                          {ann.message}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{
                    textAlign: 'center',
                    padding: '24px 16px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '14px',
                    border: '1px dashed #cbd5e1',
                  }}>
                    <Radio size={22} color="#94a3b8" style={{ marginBottom: '6px' }} />
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#475569' }}>
                      No announcements posted yet
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                      Your Tour Captain will post meal breaks, temple timings, and darshan queue alerts here in real-time.
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Footer Actions */}
            <div style={{
              padding: '16px 20px',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              gap: '10px',
              backgroundColor: '#ffffff',
            }}>
              <button
                onClick={() => {
                  setSelectedQRBooking({
                    pnr: liveTrackingTour.pnr,
                    busName: liveTrackingTour.title,
                    busNumber: liveTrackingTour.busNumber,
                    from: liveTrackingTour.fromCity,
                    to: liveTrackingTour.city,
                    seats: [`${liveTrackingTour.count} Pilgrims (${liveTrackingTour.mealPreference})`],
                    amount: 0,
                    boardingOtp: liveTrackingTour.boardingOtp,
                    isBoarded: liveTrackingTour.isBoarded,
                    isYatra: true,
                  });
                  setLiveTrackingTour(null);
                }}
                style={{
                  flex: 1,
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '13px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <QrCode size={16} />
                <span>Show QR Pass & OTP</span>
              </button>

              <button
                onClick={loadAllBookings}
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#0f172a',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  fontSize: '13px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── Yatra Booking Full Details Modal ─────────────────────────────── */}
      {selectedYatraDetails && (
        <div
          onClick={() => setSelectedYatraDetails(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            zIndex: 999990,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: '12px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '22px',
              width: '100%',
              maxWidth: '460px',
              maxHeight: '88vh',
              overflowY: 'auto',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 20px 48px rgba(15, 23, 42, 0.35)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#6366f1', textTransform: 'uppercase' }}>
                  YATRA BOOKING RECEIPT • {selectedYatraDetails.pnr}
                </div>
                <h3 style={{ margin: '2px 0 0', fontSize: '17px', fontWeight: 900, color: '#0f172a' }}>
                  {selectedYatraDetails.title}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                  {selectedYatraDetails.fromCity} → {selectedYatraDetails.city} • {formatTourDate(selectedYatraDetails.startDate || selectedYatraDetails.pkg?.startDate)} → {formatTourDate(selectedYatraDetails.endDate || selectedYatraDetails.pkg?.endDate)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedYatraDetails(null)}
                style={{ backgroundColor: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={16} color="#475569" />
              </button>
            </div>

            {/* Single Clean Status + Verifier Audit Box */}
            <div style={{
              backgroundColor: selectedYatraDetails.status === 'cancelled' || selectedYatraDetails.status === 'rejected' ? '#fef2f2' : selectedYatraDetails.isBoarded ? '#ecfdf5' : '#eef2ff',
              border: `1px solid ${selectedYatraDetails.status === 'cancelled' || selectedYatraDetails.status === 'rejected' ? '#fecaca' : selectedYatraDetails.isBoarded ? '#a7f3d0' : '#c7d2fe'}`,
              borderRadius: '14px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155' }}>Current Ticket Status</span>
                <span style={{ fontSize: '12px', fontWeight: 900, color: selectedYatraDetails.status === 'cancelled' ? '#dc2626' : selectedYatraDetails.isBoarded ? '#059669' : '#4338ca', textTransform: 'uppercase' }}>
                  {selectedYatraDetails.status === 'cancelled'
                    ? 'Cancelled'
                    : selectedYatraDetails.status === 'completed'
                      ? '✓ Completed'
                      : selectedYatraDetails.isBoarded
                        ? '✓ Boarded & Verified'
                        : selectedYatraDetails.status}
                </span>
              </div>
              {selectedYatraDetails.isBoarded && (
                <div style={{ fontSize: '11.5px', color: '#065f46', fontWeight: 600 }}>
                  <div>
                    <strong>Verified By:</strong> {selectedYatraDetails.boardedBy?.staffName || 'Assigned Crew'}
                    {selectedYatraDetails.boardedBy?.staffRole ? ` (${selectedYatraDetails.boardedBy.staffRole})` : ''}
                    {selectedYatraDetails.boardedBy?.method ? ` via ${String(selectedYatraDetails.boardedBy.method).toUpperCase().replace('_', ' ')}` : ''}
                  </div>
                  {selectedYatraDetails.boardedAt && (
                    <div><strong>Boarded At:</strong> {new Date(selectedYatraDetails.boardedAt).toLocaleString()}</div>
                  )}
                  {selectedYatraDetails.exitOtp && (
                    <div><strong>Exit / Drop OTP:</strong> <code style={{ fontWeight: 900 }}>{selectedYatraDetails.exitOtp}</code></div>
                  )}
                </div>
              )}
              {selectedYatraDetails.isDropped && (
                <div style={{ fontSize: '11.5px', color: '#047857', fontWeight: 600 }}>
                  <strong>Drop Verified By:</strong> {selectedYatraDetails.droppedBy?.staffName || 'Crew'}
                  {selectedYatraDetails.droppedAt ? ` at ${new Date(selectedYatraDetails.droppedAt).toLocaleString()}` : ''}
                </div>
              )}
            </div>

            {/* Pilgrims & Selected Berths */}
            <div style={{ backgroundColor: '#f8fafc', borderRadius: '14px', padding: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                Pilgrims & Assigned Berths ({selectedYatraDetails.count})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {(selectedYatraDetails.passengers || []).map((p, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#334155', fontWeight: 600 }}>
                    <span>{idx + 1}. {p.name} ({p.age || '—'}y, {p.gender || 'Pilgrim'})</span>
                    <span style={{ fontWeight: 800, color: '#4338ca' }}>
                      {p.seatNumber || selectedYatraDetails.selectedSeats?.[idx] || `Seat ${idx + 1}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Breakdown */}
            <div style={{ backgroundColor: '#f8fafc', borderRadius: '14px', padding: '12px', border: '1px solid #e2e8f0', fontSize: '12px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>Payment & Verification</div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Payment Mode</span>
                <strong style={{ textTransform: 'uppercase' }}>{selectedYatraDetails.paymentMethod || 'Razorpay'} ({selectedYatraDetails.paymentStatus || 'paid'})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Amount</span>
                <strong style={{ color: '#059669' }}>₹{Number(selectedYatraDetails.amount || 0).toLocaleString()}</strong>
              </div>
              {(selectedYatraDetails.razorpayPaymentId || selectedYatraDetails.transactionId) && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span>Payment / Txn ID</span>
                  <code style={{ fontSize: '11px' }}>{selectedYatraDetails.razorpayPaymentId || selectedYatraDetails.transactionId}</code>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Coach Number</span>
                <strong>{selectedYatraDetails.pkg?.busId?.busNumber || 'YATRA-COACH'}</strong>
              </div>
            </div>

            {/* Pickup / Drop Points & Inclusions */}
            {((Array.isArray(selectedYatraDetails.pkg?.pickupPoints) && selectedYatraDetails.pkg.pickupPoints.length > 0) ||
              (Array.isArray(selectedYatraDetails.pkg?.dropPoints) && selectedYatraDetails.pkg.dropPoints.length > 0) ||
              (Array.isArray(selectedYatraDetails.pkg?.highlights) && selectedYatraDetails.pkg.highlights.length > 0) ||
              (Array.isArray(selectedYatraDetails.pkg?.inclusions) && selectedYatraDetails.pkg.inclusions.length > 0)) && (
              <div style={{ backgroundColor: '#f8fafc', borderRadius: '14px', padding: '12px', border: '1px solid #e2e8f0', fontSize: '12px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>Pickup, Drop & Inclusions</div>
                {Array.isArray(selectedYatraDetails.pkg?.pickupPoints) && selectedYatraDetails.pkg.pickupPoints.length > 0 && (
                  <div><strong>Pickup:</strong> {selectedYatraDetails.pkg.pickupPoints.map((pt) => (typeof pt === 'string' ? pt : `${pt.city || pt.name || ''} ${pt.time ? `(${pt.time})` : ''}`)).join(', ')}</div>
                )}
                {Array.isArray(selectedYatraDetails.pkg?.dropPoints) && selectedYatraDetails.pkg.dropPoints.length > 0 && (
                  <div><strong>Drop:</strong> {selectedYatraDetails.pkg.dropPoints.join(', ')}</div>
                )}
                {((selectedYatraDetails.pkg?.inclusions?.length || 0) > 0 || (selectedYatraDetails.pkg?.highlights?.length || 0) > 0) && (
                  <div><strong>Included:</strong> {(selectedYatraDetails.pkg.inclusions?.length ? selectedYatraDetails.pkg.inclusions : selectedYatraDetails.pkg.highlights).join(' • ')}</div>
                )}
              </div>
            )}

            <CancellationPolicyHighlightCard policy={getPolicyForEntity(selectedYatraDetails, true)} compact />

            {/* Action Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  const d = selectedYatraDetails;
                  setSelectedYatraDetails(null);
                  setSelectedQRBooking({
                    pnr: d.pnr,
                    busName: d.title,
                    busNumber: d.pkg?.busId?.busNumber || 'YATRA-COACH',
                    from: d.fromCity,
                    to: d.city,
                    seats: [`${d.count} Pilgrims (${d.mealPreference || 'Satvik Veg'})`],
                    amount: d.amount,
                    boardingOtp: d.boardingOtp,
                    isBoarded: d.isBoarded,
                    isYatra: true,
                  });
                }}
                style={{ backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '12px', padding: '10px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
              >
                QR Pass & OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = selectedYatraDetails;
                  setSelectedYatraDetails(null);
                  setLiveTrackingTour({
                    pnr: d.pnr,
                    title: d.title,
                    fromCity: d.fromCity,
                    city: d.city,
                    tourStatus: d.tourStatus,
                    currentLocation: d.currentLocation,
                    announcements: d.announcements,
                    boardingOtp: d.boardingOtp,
                    isBoarded: d.isBoarded,
                    count: d.count,
                    mealPreference: d.mealPreference || 'Satvik Veg',
                    busNumber: d.pkg?.busId?.busNumber || 'YATRA-COACH',
                    packageId: d.pkg?._id || d.packageId,
                  });
                }}
                style={{ backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '12px', padding: '10px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
              >
                Live GPS & Chat
              </button>
              <button
                type="button"
                onClick={() => {
                  const pkgIdTarget = selectedYatraDetails.pkg?._id;
                  setSelectedYatraDetails(null);
                  navigate(pkgIdTarget ? `/yatra/${pkgIdTarget}` : '/yatra');
                }}
                style={{ backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '10px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
              >
                View Tour Page
              </button>
              {!selectedYatraDetails.isBoarded &&
              selectedYatraDetails.tourStatus !== 'completed' &&
              selectedYatraDetails.tourStatus !== 'in_progress' &&
              selectedYatraDetails.status !== 'cancelled' &&
              selectedYatraDetails.status !== 'rejected' &&
              selectedYatraDetails.status !== 'completed' &&
              selectedYatraDetails.status !== 'missed' ? (
                <button
                  type="button"
                  onClick={() => {
                    const d = selectedYatraDetails;
                    setSelectedYatraDetails(null);
                    handleOpenCancelModal(
                      { ...d, displayPnr: d.pnr, title: d.title, amount: d.amount, startDate: d.startDate || d.pkg?.startDate },
                      true
                    );
                  }}
                  style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1.5px solid #fca5a5', borderRadius: '12px', padding: '10px', fontSize: '12px', fontWeight: 900, cursor: 'pointer' }}
                >
                  Cancel Ticket
                </button>
              ) : (
                <div style={{ backgroundColor: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px', fontSize: '11px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                  {selectedYatraDetails.status === 'cancelled'
                    ? 'Already Cancelled'
                    : selectedYatraDetails.isBoarded
                      ? '🔒 Cancel Locked (Boarded)'
                      : '🔒 Cancel Unavailable'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom clearance spacer + Cancel Toast + Cancel Modal */}
      <div style={{ height: '100px', flexShrink: 0 }} />

      {cancelToast && (
        <div style={{
          position: 'fixed',
          bottom: '84px',
          left: '16px',
          right: '16px',
          maxWidth: '420px',
          margin: '0 auto',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '12px 16px',
          borderRadius: '14px',
          fontSize: '12.5px',
          fontWeight: 700,
          zIndex: 999999,
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
        }}>
          {cancelToast}
        </div>
      )}

      {cancelTarget && activeCancelBreakdown && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(4px)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            width: '100%',
            maxWidth: '440px',
            maxHeight: '88vh',
            overflowY: 'auto',
            padding: '20px 18px 88px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: '#0f172a' }}>
                  Cancel {cancelTarget.isYatra ? 'Yatra Package' : 'Bus Ticket'}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  PNR: <strong>{cancelTarget.item.displayPnr || cancelTarget.item.pnr || cancelTarget.item._id}</strong> •{' '}
                  {cancelTarget.isYatra ? cancelTarget.item.title : `${cancelTarget.item.from} → ${cancelTarget.item.to}`}
                </div>
                <div style={{ fontSize: '10.5px', color: '#059669', fontWeight: 700, marginTop: '2px' }}>
                  ✓ Only this single ticket will be cancelled — other bookings remain unchanged.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}
              >
                <X size={18} color="#475569" />
              </button>
            </div>

            {/* Manual Member-wise Tick Selection (always shown so customer explicitly chooses which single ticket/member(s) to cancel) */}
            {activeCancelBreakdown.members.length >= 1 && (
              <div style={{
                backgroundColor: '#eef2ff',
                border: '1px solid #c7d2fe',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#3730a3', textTransform: 'uppercase' }}>
                    Tick Member(s) to Cancel ({cancelMemberIndices.length}/{activeCancelBreakdown.totalMembers})
                  </span>
                  {activeCancelBreakdown.totalMembers > 1 && (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => setCancelMemberIndices([activeCancelBreakdown.members[0].index])}
                        style={{
                          background: cancelMemberIndices.length === 1 ? '#4f46e5' : '#ffffff',
                          color: cancelMemberIndices.length === 1 ? '#ffffff' : '#4338ca',
                          border: '1px solid #c7d2fe',
                          borderRadius: '6px',
                          padding: '3px 8px',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Single Ticket (1)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelMemberIndices(activeCancelBreakdown.members.map((m) => m.index))}
                        style={{
                          background: cancelMemberIndices.length === activeCancelBreakdown.totalMembers ? '#4f46e5' : '#ffffff',
                          color: cancelMemberIndices.length === activeCancelBreakdown.totalMembers ? '#ffffff' : '#4338ca',
                          border: '1px solid #c7d2fe',
                          borderRadius: '6px',
                          padding: '3px 8px',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Full Ticket ({activeCancelBreakdown.totalMembers})
                      </button>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {activeCancelBreakdown.members.map((m) => {
                    const checked = cancelMemberIndices.includes(m.index);
                    return (
                      <label
                        key={m.index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          backgroundColor: checked ? '#ffffff' : 'rgba(255,255,255,0.6)',
                          border: checked ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                          borderRadius: '10px',
                          padding: '8px 10px',
                          cursor: 'pointer',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: '#0f172a',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCancelMember(m.index)}
                            style={{ accentColor: '#4f46e5', width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <span>{m.name}</span>
                        </span>
                        {m.seat && (
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#4338ca', background: '#e0e7ff', padding: '2px 7px', borderRadius: '6px' }}>
                            Berth {m.seat}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
                {cancelMemberIndices.length === 0 && (
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#dc2626' }}>
                    Please tick at least 1 member checkbox to proceed with cancellation.
                  </div>
                )}
              </div>
            )}

            <CancellationPolicyHighlightCard policy={activeCancelBreakdown.policy} compact />

            {/* Live Policy-Enforced Refund Calculation */}
            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '12.5px',
            }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase' }}>
                Refund Breakdown ({activeCancelBreakdown.cancelCount} of {activeCancelBreakdown.totalMembers} member{activeCancelBreakdown.totalMembers > 1 ? 's' : ''} • {activeCancelBreakdown.breakdown.hoursRemaining >= 24 ? `${Math.floor(activeCancelBreakdown.breakdown.hoursRemaining / 24)}d ${activeCancelBreakdown.breakdown.hoursRemaining % 24}h` : `${activeCancelBreakdown.breakdown.hoursRemaining}h`} left)
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Applied Rule Slab</span>
                <strong>{activeCancelBreakdown.breakdown.matchedSlab?.label || 'Active Policy Slab'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                <span>Ticket Share for {activeCancelBreakdown.cancelCount} Member(s)</span>
                <strong>₹{activeCancelBreakdown.breakdown.originalAmount.toLocaleString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dc2626' }}>
                <span>Cancellation Deduction ({100 - activeCancelBreakdown.breakdown.refundPercent}%)</span>
                <strong>-₹{activeCancelBreakdown.breakdown.cancellationFee.toLocaleString()}</strong>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '8px',
                borderTop: '1px solid #cbd5e1',
                fontSize: '15px',
                fontWeight: 900,
                color: '#059669',
              }}>
                <span>Refundable Amount ({activeCancelBreakdown.breakdown.refundPercent}%)</span>
                <span>₹{activeCancelBreakdown.breakdown.refundAmount.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Cancellation Reason
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 600 }}
              >
                <option value="Change of travel plans">Change of travel plans</option>
                <option value="Medical or family emergency">Medical or family emergency</option>
                <option value="Booked wrong date or boarding point">Booked wrong date or boarding point</option>
                <option value="Found alternative transport">Found alternative transport</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                style={{
                  flex: 1,
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelLoading || cancelMemberIndices.length === 0}
                onClick={handleConfirmCancellation}
                style={{
                  flex: 1.3,
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: cancelLoading || cancelMemberIndices.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: cancelLoading || cancelMemberIndices.length === 0 ? 0.7 : 1,
                }}
              >
                {cancelLoading
                  ? 'Cancelling...'
                  : cancelMemberIndices.length === 0
                    ? 'Select at least 1 member'
                    : activeCancelBreakdown.cancelCount < activeCancelBreakdown.totalMembers
                      ? `Cancel ${activeCancelBreakdown.cancelCount} Member(s) • ₹${activeCancelBreakdown.breakdown.refundAmount.toLocaleString()}`
                      : `Confirm Cancel • ₹${activeCancelBreakdown.breakdown.refundAmount.toLocaleString()} Refund`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookingsScreen;
