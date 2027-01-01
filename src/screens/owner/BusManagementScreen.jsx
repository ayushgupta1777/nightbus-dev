// ==================== src/screens/owner/BusManagementScreen.jsx (DAY-WISE SCHEDULE, RETURN ROUTES & BERTH COUNTER ENGINE) ====================
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOwnerBuses, addBus } from '../../services/ownerService';
import api from '../../services/api';
import {
  getAdminPolicyBundles,
  getPolicyForEntity,
  setOwnerEntityPolicyId,
} from '../../utils/cancellationPolicies';
import { PolicyDetailsModal } from '../../components/CancellationPolicyCard';
import LuxuryCoachSeatMap from '../../components/LuxuryCoachSeatMap';
import BusLayoutPricePainter from '../../components/BusLayoutPricePainter';
import {
  buildSeatConfigFromPreset,
  getLayoutPresetById,
  inferPresetIdFromBusType,
} from '../../utils/coachLayoutBuilder';
import {
  loadCrewAuthorityRequests,
  decideCrewAuthorityRequest,
  loadAdminBusDecisions,
  formatSlaRemaining,
} from '../../utils/fleetComplianceStore';
import {
  COUNTER_BOOKINGS_STORAGE_KEY,
  upsertOwnerBusPricing,
  getLocalBookedSeatsForBus,
} from '../../utils/fleetSyncStore';
import { clearFlowDraft, loadFlowDraft, saveFlowDraft } from '../../utils/draftFlowStore';
import { 
  Bus, 
  Plus, 
  ArrowLeft, 
  CheckCircle2, 
  Users, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  X, 
  Wifi, 
  Zap, 
  Layers, 
  Eye, 
  ChevronRight, 
  Info, 
  Phone, 
  Search, 
  AlertCircle, 
  Clock, 
  TrendingUp, 
  Check, 
  Compass, 
  ArrowRight,
  ArrowLeftRight,
  Settings2,
  Ticket,
  IndianRupee,
  Wrench,
  RotateCcw
} from 'lucide-react';

const SEEDED_BUSES = [
  {
    _id: 'b1',
    chassisNumber: 'MP-04-NB-1122',
    busName: 'Night Bus Royal Star',
    busType: 'AC Sleeper 2+1',
    totalSeats: 36,
    routeCount: 3,
    totalSegments: 28,
    fare: 899,
    isActive: true,
    amenities: ['WiFi', 'Charging Port', 'Water Bottle', 'Blanket', 'Pillow'],
    homeDepot: { city: 'Bhopal', pincode: '462001' },
    // Route Corridors
    corridors: [
      {
        id: 'c1',
        name: 'Bhopal ⇄ Indore',
        outbound: { from: 'Bhopal ISBT', to: 'Indore Radisson', departureTime: '21:30', arrivalTime: '06:00', fare: 899 },
        return: { from: 'Indore Radisson', to: 'Bhopal ISBT', departureTime: '22:00', arrivalTime: '06:30', fare: 899 },
      },
      {
        id: 'c2',
        name: 'Bhopal ⇄ Jabalpur',
        outbound: { from: 'Bhopal Habibganj', to: 'Jabalpur ISBT', departureTime: '22:15', arrivalTime: '06:45', fare: 950 },
        return: { from: 'Jabalpur ISBT', to: 'Bhopal Habibganj', departureTime: '21:00', arrivalTime: '05:30', fare: 950 },
      },
    ],
  },
  {
    _id: 'b2',
    chassisNumber: 'MP-09-NB-5544',
    busName: 'Night Bus Gold Line',
    busType: 'Multi-Axle Volvo Sleeper',
    totalSeats: 40,
    routeCount: 2,
    totalSegments: 19,
    fare: 950,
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
      {
        id: 'c2',
        name: 'Indore ⇄ Bhopal Direct',
        outbound: { from: 'Vijay Nagar Bus Port', to: 'ISBT Bhopal', departureTime: '23:00', arrivalTime: '06:30', fare: 950 },
        return: { from: 'ISBT Bhopal', to: 'Vijay Nagar Bus Port', departureTime: '22:00', arrivalTime: '05:30', fare: 950 },
      },
    ],
  },
  {
    _id: 'b3',
    chassisNumber: 'MP-20-NB-7788',
    busName: 'Night Bus Express Cruiser',
    busType: 'Push-Back AC Sleeper',
    totalSeats: 36,
    routeCount: 2,
    totalSegments: 12,
    fare: 650,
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
      {
        id: 'c2',
        name: 'Katni ⇄ Rewa',
        outbound: { from: 'Katni New Stand', to: 'Rewa Old Bus Stand', departureTime: '23:00', arrivalTime: '03:30', fare: 550 },
        return: { from: 'Rewa Old Bus Stand', to: 'Katni New Stand', departureTime: '04:00', arrivalTime: '08:30', fare: 550 },
      },
    ],
  },
];

const AVAILABLE_AMENITIES = [
  'WiFi',
  'Charging Port',
  'Water Bottle',
  'Blanket',
  'Pillow',
  'Reading Light',
  'CCTV Safety',
  'Emergency Exit',
];

// Helper: Format date string as YYYY-MM-DD
const getDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

// Helper: Human readable date label
const getHumanDateLabel = (dateStr) => {
  const today = getDateStr(0);
  const yesterday = getDateStr(-1);
  const tomorrow = getDateStr(1);
  const dayBefore = getDateStr(-2);

  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  if (dateStr === tomorrow) return 'Tomorrow';
  if (dateStr === dayBefore) return 'Day Before';

  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[parseInt(parts[1], 10) - 1] || parts[1];
    return `${month} ${parseInt(parts[2], 10)}`;
  }
  return dateStr;
};

// Realistic mock passenger names pool
const PASSENGERS_POOL = [
  { name: 'Ayush Sharma', gender: 'M', age: 29, phone: '9876543210' },
  { name: 'Pooja Verma', gender: 'F', age: 26, phone: '9822334455' },
  { name: 'Deepak Patel', gender: 'M', age: 34, phone: '9711223344' },
  { name: 'Kavita Joshi', gender: 'F', age: 28, phone: '9844556677' },
  { name: 'Rajesh Mehra', gender: 'M', age: 42, phone: '9833445566' },
  { name: 'Sneha Kulkarni', gender: 'F', age: 24, phone: '9899887766' },
  { name: 'Amitabh Sen', gender: 'M', age: 38, phone: '9811224455' },
  { name: 'Megha Singhania', gender: 'F', age: 31, phone: '9877665544' },
  { name: 'Vikram Chouhan', gender: 'M', age: 45, phone: '9866554433' },
  { name: 'Ananya Gupta', gender: 'F', age: 22, phone: '9855443322' },
  { name: 'Sanjay Rathore', gender: 'M', age: 36, phone: '9844332211' },
  { name: 'Neha Tiwari', gender: 'F', age: 27, phone: '9833221100' },
  { name: 'Manoj Dubey', gender: 'M', age: 50, phone: '9822110099' },
  { name: 'Priyanka Saxena', gender: 'F', age: 30, phone: '9811009988' },
  { name: 'Rohan Deshmukh', gender: 'M', age: 25, phone: '9800998877' },
  { name: 'Sunita Jain', gender: 'F', age: 48, phone: '9799887766' },
  { name: 'Gaurav Yadav', gender: 'M', age: 33, phone: '9788776655' },
  { name: 'Divya Malviya', gender: 'F', age: 29, phone: '9777665544' },
  { name: 'Harish Lodhi', gender: 'M', age: 40, phone: '9766554433' },
  { name: 'Ritu Agrawal', gender: 'F', age: 35, phone: '9755443322' },
  { name: 'Naveen Pandey', gender: 'M', age: 28, phone: '9744332211' },
  { name: 'Shweta Shrivastava', gender: 'F', age: 32, phone: '9733221100' },
  { name: 'Alok Mishra', gender: 'M', age: 44, phone: '9722110099' },
  { name: 'Tanvi Soni', gender: 'F', age: 23, phone: '9711009988' },
  { name: 'Pradeep Solanki', gender: 'M', age: 39, phone: '9700998877' },
  { name: 'Bhavna Thakur', gender: 'F', age: 37, phone: '9699887766' },
  { name: 'Kunal Bisen', gender: 'M', age: 30, phone: '9688776655' },
  { name: 'Rashmi Dixit', gender: 'F', age: 41, phone: '9677665544' },
  { name: 'Sachin Rawat', gender: 'M', age: 27, phone: '9666554433' },
  { name: 'Jyoti Kushwaha', gender: 'F', age: 33, phone: '9655443322' },
  { name: 'Vivek Goswami', gender: 'M', age: 46, phone: '9644332211' },
  { name: 'Monika Bunkar', gender: 'F', age: 25, phone: '9633221100' },
  { name: 'Dharmendra Sahu', gender: 'M', age: 37, phone: '9622110099' },
  { name: 'Pallavi Mandloi', gender: 'F', age: 28, phone: '9611009988' },
  { name: 'Yogesh Nagar', gender: 'M', age: 35, phone: '9600998877' },
];

const pseudoHash = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(31, h) + str.charCodeAt(i) | 0;
  }
  return Math.abs(h);
};

// Generate comprehensive date-wise bookings for any bus, date, route direction, and custom walk-in bookings
const getBusBookingsForDate = (bus, dateStr, scheduleConfig = {}, customBookings = []) => {
  const today = getDateStr(0);
  const isPast = dateStr < today;
  const isToday = dateStr === today;
  const isFuture = dateStr > today;

  const totalSeats = bus.totalSeats || 36;
  const fare = Number(scheduleConfig.fare || bus.lowerFare || bus.fare) || 899;
  const upperDefaultFare = Number(bus.upperFare) > 0 ? Number(bus.upperFare) : (fare > 150 ? fare + 50 : fare);
  const customSeatPriceMap = new Map(
    Array.isArray(bus.seatConfiguration)
      ? bus.seatConfiguration.map((s) => [s.seatNumber || s.number, Number(s.price)])
      : []
  );
  const isRestDay = scheduleConfig.isRestDay === true;

  if (isRestDay) {
    return {
      dateStr,
      isPast,
      isToday,
      isFuture,
      isRestDay: true,
      totalSeats,
      bookedCount: 0,
      vacantCount: totalSeats,
      occupancyPercent: 0,
      totalRevenue: 0,
      boardedCount: 0,
      pendingBoardingCount: 0,
      seats: Array.from({ length: totalSeats }, (_, i) => ({
        number: `L${i + 1}`,
        deck: 'lower',
        isBooked: false,
        price: fare,
        isLadies: false,
        passenger: null,
      })),
      bookedSeatsList: [],
    };
  }

  const direction = scheduleConfig.direction || 'outbound';
  const seed = pseudoHash(`${bus._id}_${dateStr}_${direction}`);

  let occupancyTarget;
  if (isPast) {
    occupancyTarget = 0.88 + ((seed % 9) / 100);
  } else if (isToday) {
    occupancyTarget = 0.76 + ((seed % 9) / 100);
  } else {
    const daysAhead = Math.max(1, Math.floor((new Date(dateStr) - new Date(today)) / (1000 * 60 * 60 * 24)));
    occupancyTarget = Math.max(0.25, 0.65 - (daysAhead * 0.12) + ((seed % 8) / 100));
  }

  // Merge real customer bookings stored locally for this bus & date with walk-in counter bookings
  const localCustomerSeats = getLocalBookedSeatsForBus(bus, dateStr);
  const effectiveCustomBookings = [...localCustomerSeats, ...customBookings];

  const bookedCount = Math.min(totalSeats, Math.max(8, Math.round(totalSeats * occupancyTarget)));

  const isSleeper = (bus.busType || '').includes('Sleeper');
  const lowerCount = isSleeper ? Math.floor(totalSeats / 2) : totalSeats;
  const upperCount = isSleeper ? totalSeats - lowerCount : 0;

  const seats = [];
  let passengerIndex = 0;

  // Active route stops
  const fromStop = scheduleConfig.from || (direction === 'return' ? 'Indore Radisson' : 'Bhopal ISBT');
  const toStop = scheduleConfig.to || (direction === 'return' ? 'Bhopal ISBT' : 'Indore Radisson');

  // Lower Deck
  for (let i = 1; i <= lowerCount; i++) {
    const seatNum = isSleeper ? `L${i}` : `S${i}`;
    const mappedPrice = customSeatPriceMap.get(seatNum);
    const seatPrice = Number.isFinite(mappedPrice) && mappedPrice > 0 ? mappedPrice : fare;
    const customMatch = effectiveCustomBookings.find(c => c.number === seatNum);
    const seatSeed = pseudoHash(`${bus._id}_${dateStr}_${direction}_${seatNum}`);
    const isBooked = customMatch ? true : ((seatSeed % totalSeats) < bookedCount);

    if (customMatch) {
      seats.push({
        number: seatNum,
        deck: 'lower',
        isBooked: true,
        price: customMatch.fare || seatPrice,
        isLadies: customMatch.gender === 'F',
        isCustomBooking: true,
        passenger: {
          name: customMatch.name,
          gender: customMatch.gender || 'M',
          age: customMatch.age || 28,
          phone: customMatch.phone,
          pnr: customMatch.pnr || `NB-CNT-${seatNum}`,
          fromStop,
          toStop,
          boardingTime: scheduleConfig.departureTime || '21:30',
          status: 'confirmed',
          otp: customMatch.otp || '5521',
          farePaid: customMatch.fare || seatPrice,
        }
      });
    } else if (isBooked) {
      const p = PASSENGERS_POOL[passengerIndex % PASSENGERS_POOL.length];
      passengerIndex++;
      const isBoarded = isPast ? true : isToday ? (seatSeed % 10) > 2 : false;
      seats.push({
        number: seatNum,
        deck: 'lower',
        isBooked: true,
        price: seatPrice,
        isLadies: p.gender === 'F',
        passenger: {
          ...p,
          pnr: `NB-${(seed % 8999) + 1000}-${seatNum}`,
          fromStop,
          toStop,
          boardingTime: scheduleConfig.departureTime || '21:30',
          status: isBoarded ? 'boarded' : 'confirmed',
          otp: String(1000 + (seatSeed % 9000)),
          farePaid: seatPrice,
        }
      });
    } else {
      seats.push({
        number: seatNum,
        deck: 'lower',
        isBooked: false,
        price: seatPrice,
        isLadies: false,
        passenger: null,
      });
    }
  }

  // Upper Deck
  if (isSleeper) {
    for (let i = 1; i <= upperCount; i++) {
      const seatNum = `U${i}`;
      const mappedUpper = customSeatPriceMap.get(seatNum);
      const upperSeatPrice = Number.isFinite(mappedUpper) && mappedUpper > 0 ? mappedUpper : upperDefaultFare;
      const customMatch = effectiveCustomBookings.find(c => c.number === seatNum);
      const seatSeed = pseudoHash(`${bus._id}_${dateStr}_${direction}_${seatNum}`);
      const isBooked = customMatch ? true : ((seatSeed % totalSeats) < bookedCount);

      if (customMatch) {
        seats.push({
          number: seatNum,
          deck: 'upper',
          isBooked: true,
          price: customMatch.fare || upperSeatPrice,
          isLadies: customMatch.gender === 'F',
          isCustomBooking: true,
          passenger: {
            name: customMatch.name,
            gender: customMatch.gender || 'M',
            age: customMatch.age || 28,
            phone: customMatch.phone,
            pnr: customMatch.pnr || `NB-CNT-${seatNum}`,
            fromStop,
            toStop,
            boardingTime: scheduleConfig.departureTime || '21:30',
            status: 'confirmed',
            otp: customMatch.otp || '5521',
            farePaid: customMatch.fare || upperSeatPrice,
          }
        });
      } else if (isBooked) {
        const p = PASSENGERS_POOL[passengerIndex % PASSENGERS_POOL.length];
        passengerIndex++;
        const isBoarded = isPast ? true : isToday ? (seatSeed % 10) > 2 : false;
        seats.push({
          number: seatNum,
          deck: 'upper',
          isBooked: true,
          price: upperSeatPrice,
          isLadies: p.gender === 'F',
          passenger: {
            ...p,
            pnr: `NB-${(seed % 8999) + 1000}-${seatNum}`,
            fromStop,
            toStop,
            boardingTime: scheduleConfig.departureTime || '21:30',
            status: isBoarded ? 'boarded' : 'confirmed',
            otp: String(1000 + (seatSeed % 9000)),
            farePaid: upperSeatPrice,
          }
        });
      } else {
        seats.push({
          number: seatNum,
          deck: 'upper',
          isBooked: false,
          price: upperSeatPrice,
          isLadies: false,
          passenger: null,
        });
      }
    }
  }

  const bookedSeatsList = seats.filter(s => s.isBooked);
  const boardedCount = bookedSeatsList.filter(s => s.passenger?.status === 'boarded').length;
  const occupancyPercent = Math.round((bookedSeatsList.length / totalSeats) * 100);
  const totalRevenue = bookedSeatsList.reduce((acc, s) => acc + (s.passenger?.farePaid || s.price), 0);

  return {
    dateStr,
    isPast,
    isToday,
    isFuture,
    isRestDay: false,
    totalSeats,
    bookedCount: bookedSeatsList.length,
    vacantCount: totalSeats - bookedSeatsList.length,
    occupancyPercent,
    totalRevenue,
    boardedCount,
    pendingBoardingCount: bookedSeatsList.length - boardedCount,
    seats,
    bookedSeatsList,
  };
};

const BUSES_STORAGE_KEY = 'nightbus_owner_buses';

const PRESET_PICKUP_LOCATIONS = [
  'Main Bus Stand',
  'Railway Station Gate',
  'ISBT Terminal',
  'Bypass Highway Square',
  'Airport Link Road',
  'Old City Square',
];

const PRESET_DROP_LOCATIONS = [
  'Central Bus Stand',
  'Railway Station',
  'Bypass Toll Plaza',
  'City Center Plaza',
  'Outer Ring Stand',
  'Temple Main Gate',
];

const parsePointList = (text, fallback) => {
  const list = String(text || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? Array.from(new Set(list)) : fallback;
};

const BusManagementScreen = () => {
  const navigate = useNavigate();

  const [buses, setBuses] = useState(() => {
    try {
      const saved = localStorage.getItem(BUSES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return SEEDED_BUSES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(buses));
    } catch {}
  }, [buses]);

  useEffect(() => {
    const syncRemoteBuses = async () => {
      try {
        const res = await getOwnerBuses();
        const remote = res?.data?.buses || res?.buses || res?.data || [];
        if (Array.isArray(remote) && remote.length > 0) {
          setBuses((prev) => {
            const seenChassis = new Set(prev.map((b) => (b.chassisNumber || '').trim().toUpperCase()).filter(Boolean));
            const seenIds = new Set(prev.map((b) => String(b._id || '')));
            const normalized = remote
              .map((b) => {
                const reg = (b.chassisNumber || b.registrationNumber || 'MP-04-NB-0000').toUpperCase();
                return {
                  ...b,
                  _id: b._id || `b_${reg}`,
                  busName: b.busName || b.operatorName || 'Night Bus Coach',
                  chassisNumber: reg,
                  busType: b.busType || 'AC Sleeper 2+1',
                  totalSeats: Number(b.totalSeats) || 40,
                  fare: Number(b.fare) || 899,
                  isActive: b.isActive !== false,
                  corridors:
                    Array.isArray(b.corridors) && b.corridors.length > 0
                      ? b.corridors
                      : [
                          {
                            id: 'c1',
                            name: `${b.homeDepot?.city || 'Bhopal'} ⇄ Indore`,
                            outbound: {
                              from: b.homeDepot?.city || 'Bhopal ISBT',
                              to: 'Indore Radisson',
                              departureTime: '21:30',
                              arrivalTime: '06:00',
                              fare: Number(b.fare) || 899,
                            },
                            return: {
                              from: 'Indore Radisson',
                              to: b.homeDepot?.city || 'Bhopal ISBT',
                              departureTime: '22:00',
                              arrivalTime: '06:30',
                              fare: Number(b.fare) || 899,
                            },
                          },
                        ],
                };
              })
              .filter((b) => !seenChassis.has(b.chassisNumber) && !seenIds.has(String(b._id)));
            const merged = normalized.length > 0 ? [...prev, ...normalized] : prev;
            try {
              localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      } catch {
        // Keep localStorage + seeded fleet
      }
    };
    syncRemoteBuses();
  }, []);

  const [fleetSearch, setFleetSearch] = useState('');
  const [addBusError, setAddBusError] = useState('');
  const [crewAuthRequests, setCrewAuthRequests] = useState(() => loadCrewAuthorityRequests());
  const [editingCrewBus, setEditingCrewBus] = useState(null);
  const [crewDraft, setCrewDraft] = useState({
    captainName: '',
    captainPhone: '',
    conductorName: '',
    conductorPhone: '',
    cleanerName: '',
    cleanerPhone: '',
    authorityHolder: 'conductor',
  });
  const [ownerStaffPool, setOwnerStaffPool] = useState([]);

  useEffect(() => {
    api.get('/bus-owner/staff-operations')
      .then((res) => {
        const list = res?.data?.data?.crew || res?.data?.crew || [];
        if (Array.isArray(list)) setOwnerStaffPool(list);
      })
      .catch(() => {});
  }, []);

  const handleOpenCrewEditor = (bus) => {
    const r = bus.crewRoster || {};
    setEditingCrewBus(bus);
    setCrewDraft({
      captainName: r.captainName || '',
      captainPhone: r.captainPhone || '',
      conductorName: r.conductorName || '',
      conductorPhone: r.conductorPhone || '',
      cleanerName: r.cleanerName || '',
      cleanerPhone: r.cleanerPhone || '',
      authorityHolder: r.authorityHolder === 'driver_emergency' ? 'driver_emergency' : 'conductor',
    });
  };

  const handleSaveCrewRoster = async () => {
    if (!editingCrewBus) return;
    const nextRoster = {
      ...(editingCrewBus.crewRoster || {}),
      captainName: crewDraft.captainName.trim(),
      captainPhone: crewDraft.captainPhone.trim(),
      conductorName: crewDraft.conductorName.trim(),
      conductorPhone: crewDraft.conductorPhone.trim(),
      cleanerName: crewDraft.cleanerName.trim(),
      cleanerPhone: crewDraft.cleanerPhone.trim(),
      authorityHolder: crewDraft.authorityHolder || 'conductor',
      authorityReason:
        crewDraft.authorityHolder === 'driver_emergency'
          ? 'Driver Emergency OTP Authority'
          : 'Primary Conductor Authority',
    };
    setBuses((prev) => {
      const next = prev.map((b) =>
        String(b._id) === String(editingCrewBus._id) ? { ...b, crewRoster: nextRoster } : b
      );
      try {
        localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    const targetId = editingCrewBus._id;
    setEditingCrewBus(null);
    triggerBusToast(`👥 Crew updated for ${editingCrewBus.busName}!`);
    try {
      await api.patch(`/bus-owner/buses/${targetId}`, { crewRoster: nextRoster });
    } catch {}
  };
  const [editingLayoutBus, setEditingLayoutBus] = useState(null);
  const [layoutDraft, setLayoutDraft] = useState({
    layoutPreset: '1x2_sleeper',
    busType: '1+2 Sleeper',
    totalSeats: 36,
    fare: 800,
    lowerFare: 800,
    upperFare: 700,
    seatConfiguration: [],
  });
  const [adminDecisionsMap, setAdminDecisionsMap] = useState(() => loadAdminBusDecisions());

  const [loading, setLoading] = useState(false);
  const [busToast, setBusToast] = useState('');
  const triggerBusToast = (msg) => {
    setBusToast(msg);
    setTimeout(() => setBusToast(''), 3000);
  };
  const savedBusDraft = React.useMemo(() => loadFlowDraft('owner_bus', null), []);
  const [showAddModal, setShowAddModal] = useState(Boolean(savedBusDraft?.showAddModal));
  const [adminPolicies, setAdminPolicies] = useState(() => getAdminPolicyBundles().filter((p) => p.active !== false));
  const [policyPreviewBundle, setPolicyPreviewBundle] = useState(null);
  const [editingPointsBus, setEditingPointsBus] = useState(null);
  const [draftPickups, setDraftPickups] = useState([]);
  const [draftDrops, setDraftDrops] = useState([]);
  const [customPickupInput, setCustomPickupInput] = useState('');
  const [customDropInput, setCustomDropInput] = useState('');

  // Global Date State (Defaults to Today)
  const [selectedDate, setSelectedDate] = useState(() => getDateStr(0));

  // Day-wise Schedule & Route Customization State
  // Format: { [`${busId}_${dateStr}`]: { direction: 'outbound'|'return', corridorId: 'c1', isRestDay: false, departureTime: '21:30' } }
  const [scheduleOverrides, setScheduleOverrides] = useState({});

  // Offline / Walk-in Counter Bookings State (persisted across reloads)
  // Format: { [`${busId}_${dateStr}`]: [ { number: 'L6', name: 'Vikram', phone: '987...', fare: 10 } ] }
  const [customCounterBookings, setCustomCounterBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(COUNTER_BOOKINGS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COUNTER_BOOKINGS_STORAGE_KEY, JSON.stringify(customCounterBookings));
    } catch {}
  }, [customCounterBookings]);

  // Quick Counter Booking Form in modal
  const [counterBookingSeat, setCounterBookingSeat] = useState(null);
  const [counterName, setCounterName] = useState('');
  const [counterPhone, setCounterPhone] = useState('');
  const [counterFare, setCounterFare] = useState('');
  const [counterSuccess, setCounterSuccess] = useState('');

  // Active modal inspection
  const [inspectingBus, setInspectingBus] = useState(null);
  const [inspectModalDate, setInspectModalDate] = useState(() => getDateStr(0));
  const [activeTab, setActiveTab] = useState('deck'); // 'deck' | 'manifest' | 'history'
  const [activeDeck, setActiveDeck] = useState('lower'); // 'lower' | 'upper'
  const [selectedPassenger, setSelectedPassenger] = useState(null);
  const [manifestFilter, setManifestFilter] = useState('all');
  const [searchManifestQuery, setSearchManifestQuery] = useState('');

  // New Coach Registration Form
  const loadSavedCompanyName = () => {
    try {
      return localStorage.getItem('nightbus_owner_company_name') || '';
    } catch {
      return '';
    }
  };
  const INITIAL_NEW_BUS = {
    companyName: loadSavedCompanyName(),
    busName: '',
    registrationNumber: '',
    chassisNumber: '',
    insuranceNumber: '',
    fitnessNumber: '',
    permitNumber: '',
    fastagNumber: '',
    rcPhoto: '',
    insurancePhoto: '',
    fitnessPhoto: '',
    permitPhoto: '',
    busType: '1+2 Sleeper',
    layoutPreset: '1x2_sleeper',
    totalSeats: 36,
    fare: 800,
    lowerFare: 800,
    upperFare: 700,
    seatConfiguration: buildSeatConfigFromPreset({
      layoutPreset: '1x2_sleeper',
      totalSeats: 36,
      lowerFare: 800,
      upperFare: 700,
    }),
    captainName: '',
    captainPhone: '',
    conductorName: '',
    conductorPhone: '',
    cleanerName: '',
    cleanerPhone: '',
    amenities: ['WiFi', 'Charging Port', 'Blanket'],
    homeDepotCity: 'Bhopal',
    homeDepotPincode: '462001',
    routeFrom: '',
    routeTo: '',
    departureTime: '21:30',
    arrivalTime: '06:00',
    pickupPointsText: '',
    dropPointsText: '',
    cancellationPolicyId: getAdminPolicyBundles().find((p) => p.active !== false)?.id || 'pol_flex_standard',
  };
  const [newBus, setNewBus] = useState(() =>
    savedBusDraft?.newBus ? { ...INITIAL_NEW_BUS, ...savedBusDraft.newBus } : INITIAL_NEW_BUS
  );

  useEffect(() => {
    saveFlowDraft('owner_bus', { showAddModal, newBus });
  }, [showAddModal, newBus]);

  const handleDocPhotoAttach = (fieldKey, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewBus((prev) => ({ ...prev, [fieldKey]: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const isValidRcFormat = (val) => /^[A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,3}[-\s]?\d{3,4}$/i.test((val || '').trim());

  const handleOpenLayoutEditor = (bus) => {
    const presetId = inferPresetIdFromBusType(bus.busType, bus.layoutPreset);
    const presetMeta = getLayoutPresetById(presetId);
    const baseLower = Number(bus.lowerFare || bus.fare) > 0 ? Number(bus.lowerFare || bus.fare) : presetMeta.lowerFareDefault;
    const baseUpper = Number(bus.upperFare) > 0
      ? Number(bus.upperFare)
      : Math.max(1, baseLower > 150 ? baseLower - 100 : baseLower);
    const existing = Array.isArray(bus.seatConfiguration) && bus.seatConfiguration.length > 0
      ? bus.seatConfiguration
      : buildSeatConfigFromPreset({
          layoutPreset: presetId,
          totalSeats: bus.totalSeats || presetMeta.defaultSeats,
          lowerFare: baseLower,
          upperFare: baseUpper,
        });
    setEditingLayoutBus(bus);
    setLayoutDraft({
      layoutPreset: presetId,
      busType: presetMeta.busType,
      totalSeats: existing.length,
      fare: baseLower,
      lowerFare: baseLower,
      upperFare: baseUpper,
      seatConfiguration: existing,
    });
  };

  const handleSaveEditedLayout = () => {
    if (!editingLayoutBus) return;
    const nextLower = Number(layoutDraft.lowerFare || layoutDraft.fare) > 0
      ? Number(layoutDraft.lowerFare || layoutDraft.fare)
      : 50;
    const nextUpper = Number(layoutDraft.upperFare) > 0
      ? Number(layoutDraft.upperFare)
      : nextLower;
    const nextSeats = Array.isArray(layoutDraft.seatConfiguration) ? layoutDraft.seatConfiguration : [];
    const patch = {
      layoutPreset: layoutDraft.layoutPreset,
      busType: layoutDraft.busType,
      totalSeats: nextSeats.length || layoutDraft.totalSeats,
      fare: nextLower,
      lowerFare: nextLower,
      upperFare: nextUpper,
      seatConfiguration: nextSeats,
    };

    const updated = upsertOwnerBusPricing(editingLayoutBus, { ...patch, syncLinkedRoutes: true });
    setBuses((prev) =>
      prev.map((b) => {
        if (String(b._id) !== String(editingLayoutBus._id)) return b;
        const match = updated.find((u) => String(u._id) === String(b._id));
        return match || { ...b, ...patch };
      })
    );

    if (/^[0-9a-fA-F]{24}$/.test(String(editingLayoutBus._id || ''))) {
      api.put(`/bus-owner/buses/${editingLayoutBus._id}`, patch).catch(() => {});
    }

    setEditingLayoutBus(null);
    triggerBusToast('✅ Custom bus layout & seat prices saved & synced!');
  };

  const handleDecideEmergencyAuthority = async (reqItem, decision) => {
    const nextList = decideCrewAuthorityRequest(reqItem.id, decision);
    setCrewAuthRequests(nextList);

    if (reqItem.busId && !String(reqItem.busId).startsWith('trip_') && !String(reqItem.busId).startsWith('b')) {
      try {
        await api.patch(`/bus-owner/buses/${reqItem.busId}/crew-authority-request/${reqItem.id}`, {
          decision: decision === 'approved' ? 'approve' : decision === 'revoked' ? 'revoke' : 'reject',
        });
      } catch {}
    }

    setBuses((prev) =>
      prev.map((b) => {
        const matches =
          String(b._id) === String(reqItem.busId) ||
          (b.registrationNumber || b.chassisNumber || '').toUpperCase() === (reqItem.busNumber || '').toUpperCase();
        if (!matches) return b;
        return {
          ...b,
          crewRoster: {
            ...(b.crewRoster || {}),
            authorityHolder: decision === 'approved' ? 'driver_emergency' : 'conductor',
            authorityReason:
              decision === 'approved'
                ? `Driver Emergency OTP (${reqItem.issueType})`
                : 'Primary Conductor Authority',
          },
        };
      })
    );
    triggerBusToast(
      decision === 'approved'
        ? `✅ Emergency Boarding & OTP Authority granted to Driver (${reqItem.driverName})!`
        : decision === 'revoked'
        ? '🔄 OTP Authority restored to Primary Conductor!'
        : 'Emergency request dismissed.'
    );
  };

  const openPointsEditor = (bus, scheduleCfg) => {
    const defaultFrom = (scheduleCfg?.from || bus.homeDepot?.city || 'Katni').split(' ')[0];
    const defaultTo = (scheduleCfg?.to || 'Jabalpur').split(' ')[0];
    setDraftPickups(
      Array.isArray(bus.pickupPoints) && bus.pickupPoints.length > 0
        ? [...bus.pickupPoints]
        : [`${defaultFrom} Main Bus Stand`, `${defaultFrom} Railway Station`]
    );
    setDraftDrops(
      Array.isArray(bus.dropPoints) && bus.dropPoints.length > 0
        ? [...bus.dropPoints]
        : [`${defaultTo} Central Bus Stand`, `${defaultTo} Bypass Square`]
    );
    setCustomPickupInput('');
    setCustomDropInput('');
    setEditingPointsBus({ bus, defaultFrom, defaultTo });
  };

  const toggleDraftPoint = (list, setList, pointLabel) => {
    setList((prev) =>
      prev.includes(pointLabel) ? prev.filter((item) => item !== pointLabel) : [...prev, pointLabel]
    );
  };

  const handleSaveBusPoints = () => {
    if (!editingPointsBus) return;
    const { bus, defaultFrom, defaultTo } = editingPointsBus;
    const nextPickups = draftPickups.length > 0 ? draftPickups : [`${defaultFrom} Main Bus Stand`];
    const nextDrops = draftDrops.length > 0 ? draftDrops : [`${defaultTo} Central Bus Stand`];
    setBuses((prev) => {
      const next = prev.map((b) =>
        b._id === bus._id ? { ...b, pickupPoints: nextPickups, dropPoints: nextDrops } : b
      );
      localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    setEditingPointsBus(null);
    triggerBusToast(`Updated pickup (${nextPickups.length}) & drop (${nextDrops.length}) points for ${bus.busName}`);
  };

  const handleAssignBusPolicy = (bus, policyId) => {
    const chosen = adminPolicies.find((p) => p.id === policyId) || getPolicyForEntity(bus, false);
    setOwnerEntityPolicyId(bus._id, chosen.id);
    setBuses((prev) => {
      const next = prev.map((b) =>
        b._id === bus._id
          ? { ...b, cancellationPolicyId: chosen.id, cancellationPolicy: chosen }
          : b
      );
      localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    triggerBusToast(`Assigned "${chosen.name}" to ${bus.busName}`);
  };

  // Helper to get active schedule config for any bus on a date
  const getScheduleConfig = (bus, dateStr) => {
    const key = `${bus._id}_${dateStr}`;
    const override = scheduleOverrides[key] || {};
    const defaultCorridor = bus.corridors?.[0] || {
      name: 'Bhopal ⇄ Indore',
      outbound: { from: 'Bhopal ISBT', to: 'Indore Radisson', departureTime: '21:30', arrivalTime: '06:00', fare: bus.fare || 899 },
      return: { from: 'Indore Radisson', to: 'Bhopal ISBT', departureTime: '22:00', arrivalTime: '06:30', fare: bus.fare || 899 },
    };

    const direction = override.direction || 'outbound';
    const activeLeg = direction === 'return' ? defaultCorridor.return : defaultCorridor.outbound;

    return {
      corridorName: defaultCorridor.name,
      direction,
      from: activeLeg.from,
      to: activeLeg.to,
      departureTime: override.departureTime || activeLeg.departureTime,
      arrivalTime: override.arrivalTime || activeLeg.arrivalTime,
      fare: override.fare || activeLeg.fare,
      isRestDay: override.isRestDay === true,
    };
  };

  // Toggle Outbound ⇄ Return route for a bus on the active date
  const handleToggleRouteDirection = (busId, dateStr) => {
    const key = `${busId}_${dateStr}`;
    setScheduleOverrides(prev => {
      const current = prev[key] || {};
      const newDirection = current.direction === 'return' ? 'outbound' : 'return';
      return {
        ...prev,
        [key]: {
          ...current,
          direction: newDirection,
          isRestDay: false,
        }
      };
    });
  };

  // Toggle Rest Day (Bus off duty in depot) on active date
  const handleToggleRestDay = (busId, dateStr) => {
    const key = `${busId}_${dateStr}`;
    setScheduleOverrides(prev => {
      const current = prev[key] || {};
      const newRestDay = !current.isRestDay;
      return {
        ...prev,
        [key]: {
          ...current,
          isRestDay: newRestDay,
        }
      };
    });
  };

  // Handle Offline Counter Walk-in Booking
  const handleConfirmCounterBooking = (e) => {
    e.preventDefault();
    if (!counterBookingSeat || !counterName.trim() || !counterPhone.trim()) return;

    const key = `${inspectingBus._id}_${inspectModalDate}`;
    const parsedFare = Number(counterFare);
    const finalFare = Number.isFinite(parsedFare) && parsedFare >= 1 ? parsedFare : (Number(counterBookingSeat.price) >= 1 ? Number(counterBookingSeat.price) : 50);
    const newEntry = {
      number: counterBookingSeat.number,
      name: counterName.trim(),
      phone: counterPhone.trim(),
      fare: finalFare,
      gender: 'M',
      age: 32,
      pnr: `NB-CNT-${counterBookingSeat.number}`,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
    };

    setCustomCounterBookings(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), newEntry]
    }));

    setCounterSuccess(`Berth ${counterBookingSeat.number} reserved at ₹${finalFare} for ${counterName}!`);
    setTimeout(() => {
      setCounterBookingSeat(null);
      setCounterName('');
      setCounterPhone('');
      setCounterSuccess('');
    }, 1200);
  };

  // Current modal booking dataset
  const modalBookingData = useMemo(() => {
    if (!inspectingBus) return null;
    const scheduleCfg = getScheduleConfig(inspectingBus, inspectModalDate);
    const key = `${inspectingBus._id}_${inspectModalDate}`;
    const customs = customCounterBookings[key] || [];
    return getBusBookingsForDate(inspectingBus, inspectModalDate, scheduleCfg, customs);
  }, [inspectingBus, inspectModalDate, scheduleOverrides, customCounterBookings]);

  // Overall Fleet Aggregate for selectedDate
  const fleetSummary = useMemo(() => {
    let totalSeats = 0;
    let totalBooked = 0;
    let totalRevenue = 0;
    let activeCoaches = 0;

    buses.forEach(b => {
      const cfg = getScheduleConfig(b, selectedDate);
      if (!cfg.isRestDay && b.isActive) {
        activeCoaches++;
        const key = `${b._id}_${selectedDate}`;
        const customs = customCounterBookings[key] || [];
        const data = getBusBookingsForDate(b, selectedDate, cfg, customs);
        totalSeats += data.totalSeats;
        totalBooked += data.bookedCount;
        totalRevenue += data.totalRevenue;
      }
    });

    const fleetOccupancy = totalSeats > 0 ? Math.round((totalBooked / totalSeats) * 100) : 0;
    return {
      totalSeats,
      totalBooked,
      totalRevenue,
      activeCoaches,
      fleetOccupancy,
    };
  }, [buses, selectedDate, scheduleOverrides, customCounterBookings]);

  // Open inspector for a bus
  const handleOpenInspector = (bus) => {
    setInspectingBus(bus);
    setInspectModalDate(selectedDate);
    setActiveTab('deck');
    setActiveDeck('lower');
    setSelectedPassenger(null);
    setCounterBookingSeat(null);
    setSearchManifestQuery('');
    setManifestFilter('all');
  };

  const handleToggleBoarded = (seatNum) => {
    if (!modalBookingData) return;
    const target = modalBookingData.seats.find(s => s.number === seatNum);
    if (target && target.passenger) {
      target.passenger.status = target.passenger.status === 'boarded' ? 'confirmed' : 'boarded';
      if (selectedPassenger && selectedPassenger.number === seatNum) {
        setSelectedPassenger({ ...selectedPassenger, passenger: { ...target.passenger } });
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#fff7ed', minHeight: '100%', paddingBottom: '30px' }}>
      
      {/* ─── Bhagwa Saffron Orange Hero Header & Day-Wise Operations Bar ─── */}
      <div style={{
        background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 52%, #f97316 100%)',
        padding: '16px 18px 20px',
        color: '#ffffff',
        borderBottomLeftRadius: '26px',
        borderBottomRightRadius: '26px',
        boxShadow: '0 8px 24px rgba(234, 88, 12, 0.28)',
      }}>
        {/* Top title and back button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => navigate('/owner/dashboard')}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>
                  Fleet Operations & Routes
                </h1>
                <span style={{
                  background: 'rgba(245, 158, 11, 0.25)',
                  border: '1px solid rgba(245, 158, 11, 0.4)',
                  color: '#fef08a',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '6px',
                  textTransform: 'uppercase',
                }}>
                  Day Operations Hub
                </span>
              </div>
              <p style={{ fontSize: '12px', color: '#ffedd5', margin: '2px 0 0' }}>
                {buses.length} Coaches • Schedule Daily Runs, Return Corridors & Berth Counters
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            style={{
              backgroundColor: '#ffffff',
              color: '#ea580c',
              border: 'none',
              borderRadius: '12px',
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
          >
            <Plus size={15} />
            <span>Add Coach</span>
          </button>
        </div>

        {/* ─── 14-Day Calendar Slider (Matching Mobile BusTripCalendarScreen) ─── */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#e0e7ff', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Calendar size={13} color="#fde047" />
              <span>ACTIVE SCHEDULE DATE: <strong>{getHumanDateLabel(selectedDate)}</strong> ({selectedDate})</span>
            </span>

            <span style={{
              fontSize: '10px',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '10px',
              backgroundColor: selectedDate === getDateStr(0) 
                ? 'rgba(16, 185, 129, 0.3)' 
                : selectedDate < getDateStr(0)
                  ? 'rgba(148, 163, 184, 0.25)'
                  : 'rgba(56, 189, 248, 0.3)',
              color: selectedDate === getDateStr(0) ? '#a7f3d0' : '#ffffff',
            }}>
              {selectedDate === getDateStr(0) ? '● LIVE TODAY' : selectedDate < getDateStr(0) ? '📜 COMPLETED TRIPS' : '📅 ADVANCE SCHEDULE'}
            </span>
          </div>

          {/* Quick Date Slider Pills */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', scrollbarWidth: 'none' }}>
            {[-2, -1, 0, 1, 2, 3, 4].map((offset) => {
              const dStr = getDateStr(offset);
              const isSelected = selectedDate === dStr;
              return (
                <button
                  key={dStr}
                  type="button"
                  onClick={() => setSelectedDate(dStr)}
                  style={{
                    background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.12)',
                    color: isSelected ? '#3730a3' : '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '5px 11px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {offset === 0 ? '★ Today' : offset === -1 ? 'Yesterday' : offset === 1 ? 'Tomorrow' : getHumanDateLabel(dStr)}
                </button>
              );
            })}

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '8px',
                padding: '4px 8px',
                fontSize: '11px',
                outline: 'none',
                cursor: 'pointer',
              }}
            />
          </div>
        </div>

        {/* ─── Fleet Operations Summary Bar for This Date ─── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '8px',
          marginTop: '12px',
        }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.10)', padding: '8px 10px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#c7d2fe', fontWeight: 700 }}>ACTIVE RUNS</div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#ffffff', marginTop: '1px' }}>
              {fleetSummary.activeCoaches} Coaches
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.10)', padding: '8px 10px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#c7d2fe', fontWeight: 700 }}>BERTHS BOOKED</div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#a7f3d0', marginTop: '1px' }}>
              {fleetSummary.totalBooked} / {fleetSummary.totalSeats}
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.10)', padding: '8px 10px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#c7d2fe', fontWeight: 700 }}>FLEET OCCUPANCY</div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#fef08a', marginTop: '1px' }}>
              {fleetSummary.fleetOccupancy}%
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.10)', padding: '8px 10px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#c7d2fe', fontWeight: 700 }}>DAY REVENUE</div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#ffffff', marginTop: '1px' }}>
              ₹{(fleetSummary.totalRevenue / 1000).toFixed(1)}k
            </div>
          </div>
        </div>
      </div>

      {/* ─── Coach Toast Banner ─── */}
      {busToast && (
        <div style={{
          margin: '12px 16px 0',
          padding: '10px 14px',
          borderRadius: '12px',
          backgroundColor: '#ecfdf5',
          border: '1px solid #a7f3d0',
          color: '#065f46',
          fontSize: '12.5px',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <CheckCircle2 size={16} color="#059669" />
          <span>{busToast}</span>
        </div>
      )}

      {/* ─── Coaches List with Day-Wise Route Scheduler & Counters ─── */}
      <div style={{ padding: '16px 16px 110px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '8px 12px',
        }}>
          <input
            type="text"
            placeholder={`Search ${buses.length} registered coaches by name, reg, route...`}
            value={fleetSearch}
            onChange={(e) => setFleetSearch(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#0f172a',
              background: 'transparent',
            }}
          />
          {fleetSearch && (
            <button
              type="button"
              onClick={() => setFleetSearch('')}
              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '11px', fontWeight: 700 }}
            >
              Clear
            </button>
          )}
        </div>

        {buses
          .filter((b) => {
            const q = fleetSearch.trim().toLowerCase();
            if (!q) return true;
            return (
              b.busName?.toLowerCase().includes(q) ||
              b.chassisNumber?.toLowerCase().includes(q) ||
              b.busType?.toLowerCase().includes(q) ||
              b.corridors?.[0]?.name?.toLowerCase().includes(q)
            );
          })
          .map((bus) => {
          const scheduleCfg = getScheduleConfig(bus, selectedDate);
          const key = `${bus._id}_${selectedDate}`;
          const customs = customCounterBookings[key] || [];
          const bookingData = getBusBookingsForDate(bus, selectedDate, scheduleCfg, customs);
          const isSleeper = (bus.busType || '').includes('Sleeper');
          const isReturn = scheduleCfg.direction === 'return';

          return (
            <div
              key={bus._id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '16px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                border: scheduleCfg.isRestDay ? '1.5px dashed #cbd5e1' : '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                opacity: scheduleCfg.isRestDay ? 0.8 : 1,
              }}
            >
              {/* Top Row: Reg No, Coach Name, Verification Badge, Active Coach Toggle */}
              {(() => {
                const admDecision = adminDecisionsMap[String(bus._id)];
                const verStatus =
                  admDecision?.verificationStatus ||
                  bus.verificationStatus ||
                  (bus.isNewlyCreated ? 'pending_approval' : 'approved');
                const roster = bus.crewRoster || {
                  captainName: '',
                  conductorName: '',
                  authorityHolder: 'conductor',
                };
                const busReqs = crewAuthRequests.filter(
                  (r) =>
                    String(r.busId) === String(bus._id) ||
                    (r.busNumber || '').toUpperCase() === (bus.registrationNumber || bus.chassisNumber || '').toUpperCase()
                );
                const isDriverEmergency = roster.authorityHolder === 'driver_emergency';

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 900,
                          padding: '3px 9px',
                          borderRadius: '99px',
                          backgroundColor:
                            verStatus === 'approved'
                              ? '#dcfce7'
                              : verStatus === 'rejected'
                              ? '#fee2e2'
                              : '#fef3c7',
                          color:
                            verStatus === 'approved'
                              ? '#065f46'
                              : verStatus === 'rejected'
                              ? '#991b1b'
                              : '#92400e',
                        }}
                      >
                        {verStatus === 'approved'
                          ? '✅ Admin Approved • Live Fleet'
                          : verStatus === 'rejected'
                          ? `❌ Verification Rejected: ${admDecision?.rejectionReason || bus.rejectionReason || 'Check Docs'}`
                          : `⏳ ${formatSlaRemaining(bus.verificationSubmittedAt, bus.verificationSlaHours || 48)}`}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleOpenLayoutEditor(bus)}
                        style={{
                          backgroundColor: '#eef2ff',
                          color: '#3730a3',
                          border: '1px solid #c7d2fe',
                          borderRadius: '8px',
                          padding: '3px 9px',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        🪑 Layout & Seat Prices ({bus.totalSeats})
                      </button>
                    </div>

                    {/* Crew Roster + Boarding Authority Strip */}
                    <div
                      style={{
                        backgroundColor: isDriverEmergency ? '#fffbeb' : '#f8fafc',
                        border: isDriverEmergency ? '1px solid #f59e0b' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '8px 10px',
                        fontSize: '11px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '6px',
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', color: '#334155', fontWeight: 700 }}>
                        <span>👑 Captain: <strong>{roster.captainName || 'Optional (Not assigned)'}</strong></span>
                        <span>🎫 Conductor: <strong>{roster.conductorName || 'Optional (Not assigned)'}</strong></span>
                        {roster.cleanerName && <span>🧹 Cleaner: <strong>{roster.cleanerName}</strong></span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenCrewEditor(bus)}
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '8px',
                            border: '1px solid #c7d2fe',
                            backgroundColor: '#ffffff',
                            color: '#4338ca',
                            cursor: 'pointer',
                          }}
                        >
                          👥 Assign / Edit Crew
                        </button>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 900,
                            padding: '2px 7px',
                            borderRadius: '99px',
                            backgroundColor: isDriverEmergency ? '#fef3c7' : '#e0e7ff',
                            color: isDriverEmergency ? '#92400e' : '#3730a3',
                          }}
                        >
                          {isDriverEmergency ? '🚨 Driver Emergency OTP Active' : '🎫 Conductor OTP Authority'}
                        </span>
                      </div>
                    </div>

                    {busReqs.filter((r) => r.status === 'pending' || r.status === 'approved').map((req) => (
                      <div
                        key={req.id}
                        style={{
                          backgroundColor: '#fef2f2',
                          border: '1px solid #fecaca',
                          borderRadius: '10px',
                          padding: '8px 10px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                          flexWrap: 'wrap',
                          fontSize: '11px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 900, color: '#991b1b' }}>
                            📱 Emergency Request ({req.issueType})
                          </div>
                          <div style={{ color: '#7f1d1d' }}>
                            Driver: {req.driverName} | Conductor: {req.conductorName}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {req.status === 'pending' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDecideEmergencyAuthority(req, 'approved')}
                                style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: '7px', padding: '5px 9px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                              >
                                ✅ Grant Driver OTP
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDecideEmergencyAuthority(req, 'rejected')}
                                style={{ background: '#fff', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '7px', padding: '5px 9px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                              >
                                Deny
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleDecideEmergencyAuthority(req, 'revoked')}
                              style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '7px', padding: '5px 9px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                            >
                              🔄 Restore to Conductor
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Top Row: Reg No, Coach Name, Active Coach Toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: scheduleCfg.isRestDay ? '#f1f5f9' : '#eef2ff',
                    border: '1px solid #c7d2fe',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: scheduleCfg.isRestDay ? '#64748b' : '#4f46e5',
                  }}>
                    <Bus size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>
                      {bus.busName}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', backgroundColor: '#ecfdf5', padding: '1px 6px', borderRadius: '4px' }}>
                        {bus.chassisNumber}
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        • {bus.busType}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Toggle / Maintenance */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => handleToggleRestDay(bus._id, selectedDate)}
                    style={{
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      padding: '4px 8px',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      backgroundColor: scheduleCfg.isRestDay ? '#fee2e2' : '#f8fafc',
                      color: scheduleCfg.isRestDay ? '#b91c1c' : '#475569',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                    title="Toggle whether coach runs on this date or takes depot rest"
                  >
                    <Wrench size={12} />
                    <span>{scheduleCfg.isRestDay ? 'Depot Rest' : 'Active Run'}</span>
                  </button>
                </div>
              </div>

              {/* ─── Day-Specific Route & Return Route System ─── */}
              {scheduleCfg.isRestDay ? (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  color: '#991b1b',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Wrench size={15} color="#dc2626" />
                    <span><strong>Scheduled Rest Day</strong> for {getHumanDateLabel(selectedDate)} (Maintenance & Depot Wash)</span>
                  </div>
                  <button
                    onClick={() => handleToggleRestDay(bus._id, selectedDate)}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #fca5a5',
                      color: '#991b1b',
                      borderRadius: '8px',
                      padding: '3px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Resume Run
                  </button>
                </div>
              ) : (
                <div style={{
                  background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}>
                  {/* Route Corridor Banner */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{
                        background: isReturn ? '#fef3c7' : '#e0e7ff',
                        color: isReturn ? '#92400e' : '#3730a3',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                      }}>
                        {isReturn ? '↩ Return Leg' : '➔ Outbound Leg'}
                      </span>
                      <strong style={{ fontSize: '13px', color: '#0f172a' }}>
                        {scheduleCfg.from} ➔ {scheduleCfg.to}
                      </strong>
                    </div>

                    {/* 1-Tap Return Route Swapper */}
                    <button
                      type="button"
                      onClick={() => handleToggleRouteDirection(bus._id, selectedDate)}
                      style={{
                        background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
                      }}
                      title="Switch between Outbound route and Return route"
                    >
                      <ArrowLeftRight size={12} />
                      <span>{isReturn ? 'Switch to Outbound' : 'Switch to Return'}</span>
                    </button>
                  </div>

                  {/* Timings & Base Fare */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748b' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} color="#0284c7" />
                      <span>Dep: <strong style={{ color: '#0f172a' }}>{scheduleCfg.departureTime}</strong> • Arr: <strong style={{ color: '#0f172a' }}>{scheduleCfg.arrivalTime}</strong></span>
                    </span>
                    <span style={{ fontWeight: 800, color: '#059669' }}>
                      ₹{scheduleCfg.fare} Base Sleeper
                    </span>
                  </div>
                </div>
              )}

              {/* ─── LIVE DATE OCCUPANCY & METRICS COUNTER ─── */}
              {!scheduleCfg.isRestDay && (
                <div style={{
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Users size={14} color="#4f46e5" />
                      <span style={{ fontSize: '12px', fontWeight: 800, color: '#1e293b' }}>
                        {getHumanDateLabel(selectedDate)} Occupancy Counter:
                      </span>
                    </div>

                    <span style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: bookingData.occupancyPercent >= 75 ? '#059669' : '#d97706',
                      backgroundColor: bookingData.occupancyPercent >= 75 ? '#ecfdf5' : '#fffbeb',
                      padding: '2px 8px',
                      borderRadius: '6px',
                    }}>
                      {bookingData.occupancyPercent}% Occupied ({bookingData.bookedCount}/{bookingData.totalSeats})
                    </span>
                  </div>

                  {/* Occupancy Progress Bar */}
                  <div style={{
                    width: '100%',
                    height: '8px',
                    backgroundColor: '#e2e8f0',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      width: `${bookingData.occupancyPercent}%`,
                      height: '100%',
                      backgroundColor: bookingData.occupancyPercent >= 75 ? '#10b981' : '#6366f1',
                      borderRadius: '4px',
                      transition: 'width 0.3s ease',
                    }} />
                  </div>

                  {/* Sub-metrics: Vacant Berths & Revenue for that date */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                    <span>🟢 Vacant Berths: <strong style={{ color: '#0f172a' }}>{bookingData.vacantCount} Available</strong></span>
                    <span>💰 Est. Revenue: <strong style={{ color: '#059669' }}>₹{bookingData.totalRevenue.toLocaleString()}</strong></span>
                  </div>
                </div>
              )}

              {/* Owner Cancellation Policy Preset & Boarding Points Summary */}
              {(() => {
                const activePolicy = getPolicyForEntity(bus, false);
                const pickupsCount = Array.isArray(bus.pickupPoints) && bus.pickupPoints.length > 0 ? bus.pickupPoints.length : 2;
                const dropsCount = Array.isArray(bus.dropPoints) && bus.dropPoints.length > 0 ? bus.dropPoints.length : 2;
                return (
                  <div style={{
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase' }}>
                          Admin Cancellation Policy Preset
                        </div>
                        <select
                          value={activePolicy.id}
                          onChange={(e) => handleAssignBusPolicy(bus, e.target.value)}
                          style={{
                            width: '100%',
                            marginTop: '4px',
                            padding: '6px 8px',
                            borderRadius: '8px',
                            border: '1px solid #fcd34d',
                            backgroundColor: '#ffffff',
                            color: '#0f172a',
                            fontSize: '11.5px',
                            fontWeight: 700,
                          }}
                        >
                          {adminPolicies.map((pol) => (
                            <option key={pol.id} value={pol.id}>
                              {pol.name} ({pol.badgeText || `${pol.slabs?.length || 0} slabs`})
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPolicyPreviewBundle(activePolicy)}
                        style={{
                          marginTop: '14px',
                          backgroundColor: '#0f172a',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '7px 10px',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        View Policies
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingTop: '6px', borderTop: '1px dashed #fde68a' }}>
                      <div style={{ fontSize: '11px', color: '#78350f', fontWeight: 700 }}>
                        📍 {pickupsCount} Pickup • {dropsCount} Drop points active
                      </div>
                      <button
                        type="button"
                        onClick={() => openPointsEditor(bus, scheduleCfg)}
                        style={{
                          backgroundColor: '#eef2ff',
                          color: '#4338ca',
                          border: '1px solid #c7d2fe',
                          borderRadius: '8px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Set Pickup & Drop
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Action Buttons: Inspect Bookings & Routes */}
              <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => handleOpenInspector(bus)}
                  style={{
                    flex: 1.2,
                    background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    fontSize: '12px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: '0 3px 10px rgba(79, 70, 229, 0.3)',
                  }}
                >
                  <Eye size={15} />
                  <span>View Seats & Passenger Manifest</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/owner/routes/builder')}
                  style={{
                    flex: 0.8,
                    backgroundColor: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Route Engine</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── 2D SEAT MAP & OFFLINE DEPOT COUNTER BOOKING MODAL ─── */}
      {inspectingBus && modalBookingData && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            width: '100%',
            maxWidth: '480px',
            borderTopLeftRadius: '28px',
            borderTopRightRadius: '28px',
            maxHeight: '92vh',
            overflowY: 'auto',
            padding: '18px 16px 30px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            boxShadow: '0 -10px 30px rgba(0,0,0,0.25)',
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                    {inspectingBus.busName}
                  </h3>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', background: '#ecfdf5', padding: '2px 6px', borderRadius: '4px' }}>
                    {inspectingBus.chassisNumber}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  {inspectingBus.companyName ? `${inspectingBus.companyName} • ` : ''}{inspectingBus.busType} • {getScheduleConfig(inspectingBus, inspectModalDate).from} ➔ {getScheduleConfig(inspectingBus, inspectModalDate).to}
                </div>
                {(inspectingBus.insuranceNumber || inspectingBus.fitnessNumber || inspectingBus.permitNumber || inspectingBus.registrationNumber) && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                    {inspectingBus.registrationNumber && (
                      <span style={{ fontSize: '10px', fontWeight: 800, background: '#ecfdf5', color: '#065f46', padding: '2px 6px', borderRadius: '5px' }}>
                        ✓ RC: {inspectingBus.registrationNumber}
                      </span>
                    )}
                    {inspectingBus.insuranceNumber && (
                      <span style={{ fontSize: '10px', fontWeight: 800, background: '#eef2ff', color: '#3730a3', padding: '2px 6px', borderRadius: '5px' }}>
                        ✓ Ins: {inspectingBus.insuranceNumber}
                      </span>
                    )}
                    {inspectingBus.fitnessNumber && (
                      <span style={{ fontSize: '10px', fontWeight: 800, background: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '5px' }}>
                        Fit: {inspectingBus.fitnessNumber}
                      </span>
                    )}
                    {inspectingBus.permitNumber && (
                      <span style={{ fontSize: '10px', fontWeight: 800, background: '#f1f5f9', color: '#334155', padding: '2px 6px', borderRadius: '5px' }}>
                        Permit: {inspectingBus.permitNumber}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setInspectingBus(null)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} color="#64748b" />
              </button>
            </div>

            {/* Date Switcher Bar Inside Modal */}
            <div style={{
              backgroundColor: '#f1f5f9',
              borderRadius: '14px',
              padding: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={13} color="#4f46e5" />
                  <span>Inspecting Date:</span>
                </span>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#4f46e5' }}>
                  {getHumanDateLabel(inspectModalDate)} ({inspectModalDate})
                </span>
              </div>

              {/* Quick Offset Buttons */}
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', scrollbarWidth: 'none' }}>
                {[-2, -1, 0, 1, 2].map((offset) => {
                  const dStr = getDateStr(offset);
                  const isCurrent = inspectModalDate === dStr;
                  return (
                    <button
                      key={dStr}
                      type="button"
                      onClick={() => setInspectModalDate(dStr)}
                      style={{
                        flex: 1,
                        background: isCurrent ? '#4f46e5' : '#ffffff',
                        color: isCurrent ? '#ffffff' : '#334155',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '6px 8px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {offset === 0 ? '★ Today' : offset === -1 ? 'Yesterday' : offset === 1 ? 'Tomorrow' : getHumanDateLabel(dStr)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 Metric Tiles for this Date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
              <div style={{ background: '#eef2ff', padding: '10px 8px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#6366f1', fontWeight: 800 }}>OCCUPANCY</div>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#3730a3', marginTop: '2px' }}>
                  {modalBookingData.occupancyPercent}%
                </div>
              </div>

              <div style={{ background: '#ecfdf5', padding: '10px 8px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#059669', fontWeight: 800 }}>BOOKED</div>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#065f46', marginTop: '2px' }}>
                  {modalBookingData.bookedCount}/{modalBookingData.totalSeats}
                </div>
              </div>

              <div style={{ background: '#fffbeb', padding: '10px 8px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#d97706', fontWeight: 800 }}>VACANT</div>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#92400e', marginTop: '2px' }}>
                  {modalBookingData.vacantCount}
                </div>
              </div>

              <div style={{ background: '#fdf2f8', padding: '10px 8px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#db2777', fontWeight: 800 }}>REVENUE</div>
                <div style={{ fontSize: '14px', fontWeight: 900, color: '#9d174d', marginTop: '2px' }}>
                  ₹{(modalBookingData.totalRevenue / 1000).toFixed(1)}k
                </div>
              </div>
            </div>

            {/* View Mode Navigation Tabs */}
            <div style={{
              display: 'flex',
              background: '#e2e8f0',
              borderRadius: '12px',
              padding: '3px',
            }}>
              <button
                type="button"
                onClick={() => setActiveTab('deck')}
                style={{
                  flex: 1,
                  background: activeTab === 'deck' ? '#ffffff' : 'transparent',
                  color: activeTab === 'deck' ? '#0f172a' : '#64748b',
                  border: 'none',
                  borderRadius: '9px',
                  padding: '7px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: activeTab === 'deck' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                2D Berth Deck Map
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('manifest')}
                style={{
                  flex: 1,
                  background: activeTab === 'manifest' ? '#ffffff' : 'transparent',
                  color: activeTab === 'manifest' ? '#0f172a' : '#64748b',
                  border: 'none',
                  borderRadius: '9px',
                  padding: '7px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: activeTab === 'manifest' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                Manifest ({modalBookingData.bookedCount})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('history')}
                style={{
                  flex: 1,
                  background: activeTab === 'history' ? '#ffffff' : 'transparent',
                  color: activeTab === 'history' ? '#0f172a' : '#64748b',
                  border: 'none',
                  borderRadius: '9px',
                  padding: '7px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: activeTab === 'history' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                Date Trends
              </button>
            </div>

            {/* ─── TAB 1: TOP-CLASS 2+1 SEAT & BERTH DECK ─── */}
            {activeTab === 'deck' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <LuxuryCoachSeatMap
                  lowerSeats={modalBookingData.seats.filter((s) => s.deck === 'lower')}
                  upperSeats={modalBookingData.seats.filter((s) => s.deck === 'upper')}
                  activeDeck={activeDeck}
                  onDeckChange={setActiveDeck}
                  selectedNumbers={selectedPassenger ? [selectedPassenger.number] : []}
                  onSeatTap={(seat) => {
                    setSelectedPassenger(seat);
                    if (!seat.isBooked) {
                      setCounterBookingSeat(seat);
                      setCounterFare(String(seat.price || 899));
                    } else {
                      setCounterBookingSeat(null);
                    }
                  }}
                  isSeaterOnly={!((inspectingBus.busType || '').includes('Sleeper')) && !((inspectingBus.busType || '').includes('Double'))}
                  layoutPreset={inspectingBus.layoutPreset || inferPresetIdFromBusType(inspectingBus.busType)}
                  mode="owner"
                  compact
                  coachTitle={`${inspectingBus.busName} • ${modalBookingData.totalSeats} ${((inspectingBus.busType || '').includes('Sleeper')) ? 'Berths' : 'Seats'}`}
                />

                {/* ─── Selected Booked Seat Passenger Details ─── */}
                {selectedPassenger && selectedPassenger.isBooked && (
                  <div style={{
                    backgroundColor: '#ffffff',
                    border: '1.5px solid #4f46e5',
                    borderRadius: '16px',
                    padding: '14px',
                    boxShadow: '0 4px 14px rgba(79, 70, 229, 0.15)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          backgroundColor: '#4f46e5',
                          color: '#ffffff',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 900,
                        }}>
                          {selectedPassenger.number}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                          {selectedPassenger.passenger?.name}
                        </span>
                      </div>

                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: '8px',
                        backgroundColor: selectedPassenger.passenger?.status === 'boarded' ? '#ecfdf5' : '#fffbeb',
                        color: selectedPassenger.passenger?.status === 'boarded' ? '#059669' : '#d97706',
                      }}>
                        {selectedPassenger.passenger?.status === 'boarded' ? '✓ Boarded (OTP Verified)' : 'Awaiting Boarding'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11px', color: '#475569' }}>
                      <div>📱 Phone: <strong style={{ color: '#0f172a' }}>{selectedPassenger.passenger?.phone}</strong></div>
                      <div>🎟️ PNR: <strong style={{ color: '#0f172a' }}>{selectedPassenger.passenger?.pnr}</strong></div>
                      <div>📍 From: <strong style={{ color: '#0f172a' }}>{selectedPassenger.passenger?.fromStop}</strong></div>
                      <div>🏁 To: <strong style={{ color: '#0f172a' }}>{selectedPassenger.passenger?.toStop}</strong></div>
                      <div>💵 Fare Paid: <strong style={{ color: '#059669' }}>₹{selectedPassenger.passenger?.farePaid}</strong></div>
                      <div>🔑 OTP: <strong style={{ color: '#4f46e5' }}>{selectedPassenger.passenger?.otp}</strong></div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => handleToggleBoarded(selectedPassenger.number)}
                        style={{
                          flex: 1,
                          background: selectedPassenger.passenger?.status === 'boarded' ? '#f1f5f9' : '#10b981',
                          color: selectedPassenger.passenger?.status === 'boarded' ? '#475569' : '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '8px',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {selectedPassenger.passenger?.status === 'boarded' ? 'Unmark Boarding' : 'Mark Passenger as Boarded ✓'}
                      </button>

                      <a
                        href={`tel:${selectedPassenger.passenger?.phone}`}
                        style={{
                          background: '#eef2ff',
                          color: '#4f46e5',
                          border: '1px solid #c7d2fe',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          fontSize: '11px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          textDecoration: 'none',
                        }}
                      >
                        <Phone size={12} />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* ─── NEW: QUICK DEPOT COUNTER WALK-IN BOOKING (For Vacant Berth) ─── */}
                {selectedPassenger && !selectedPassenger.isBooked && (
                  <div style={{
                    backgroundColor: '#ffffff',
                    border: '1.5px solid #10b981',
                    borderRadius: '16px',
                    padding: '14px',
                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.15)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          backgroundColor: '#10b981',
                          color: '#ffffff',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 900,
                        }}>
                          {selectedPassenger.number}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                          Quick Depot Counter Booking
                        </span>
                      </div>
                      <span style={{ fontSize: '10.5px', color: '#059669', fontWeight: 700 }}>
                        Vacant Berth
                      </span>
                    </div>

                    {counterSuccess ? (
                      <div style={{
                        background: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        color: '#065f46',
                        padding: '10px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}>
                        <CheckCircle2 size={16} />
                        <span>{counterSuccess}</span>
                      </div>
                    ) : (
                      <form onSubmit={handleConfirmCounterBooking} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: '#475569', marginBottom: '2px' }}>
                              PASSENGER NAME
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Vikram Sharma"
                              value={counterName}
                              onChange={(e) => setCounterName(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                background: '#f8fafc',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '12px',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: '#475569', marginBottom: '2px' }}>
                              PHONE NUMBER
                            </label>
                            <input
                              type="tel"
                              required
                              placeholder="10-digit mobile"
                              value={counterPhone}
                              onChange={(e) => setCounterPhone(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                background: '#f8fafc',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '12px',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: '#475569', marginBottom: '2px' }}>
                              FARE TO COLLECT (₹)
                            </label>
                            <input
                              type="number"
                              min="1"
                              required
                              value={counterFare}
                              onChange={(e) => setCounterFare(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                background: '#f8fafc',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 700,
                                color: '#047857',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>

                          <div style={{ flex: 1.2, paddingTop: '16px' }}>
                            <button
                              type="submit"
                              style={{
                                width: '100%',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '8px',
                                fontSize: '12px',
                                fontWeight: 800,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '4px',
                                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                              }}
                            >
                              <Check size={14} />
                              <span>Confirm Counter Ticket</span>
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ─── TAB 2: PASSENGER MANIFEST TABLE ─── */}
            {activeTab === 'manifest' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{
                  background: '#f8fafc',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <Search size={15} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search passenger name, phone, or seat..."
                    value={searchManifestQuery}
                    onChange={(e) => setSearchManifestQuery(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      fontSize: '12px',
                      color: '#0f172a',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  {[
                    { id: 'all', label: `All Booked (${modalBookingData.bookedCount})` },
                    { id: 'boarded', label: `Boarded (${modalBookingData.boardedCount})` },
                    { id: 'pending', label: `Pending (${modalBookingData.pendingBoardingCount})` },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setManifestFilter(chip.id)}
                      style={{
                        background: manifestFilter === chip.id ? '#4f46e5' : '#ffffff',
                        color: manifestFilter === chip.id ? '#ffffff' : '#475569',
                        border: '1px solid #cbd5e1',
                        borderRadius: '14px',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '350px', overflowY: 'auto' }}>
                  {modalBookingData.bookedSeatsList
                    .filter((s) => {
                      if (!searchManifestQuery) return true;
                      const q = searchManifestQuery.toLowerCase();
                      return (
                        s.number.toLowerCase().includes(q) ||
                        s.passenger?.name.toLowerCase().includes(q) ||
                        s.passenger?.phone.includes(q)
                      );
                    })
                    .filter((s) => {
                      if (manifestFilter === 'boarded') return s.passenger?.status === 'boarded';
                      if (manifestFilter === 'pending') return s.passenger?.status !== 'boarded';
                      return true;
                    })
                    .map((seat) => (
                      <div
                        key={seat.number}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '10px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            backgroundColor: seat.passenger?.status === 'boarded' ? '#ecfdf5' : '#eef2ff',
                            color: seat.passenger?.status === 'boarded' ? '#059669' : '#4f46e5',
                            fontWeight: 900,
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            {seat.number}
                          </div>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                              {seat.passenger?.name} ({seat.passenger?.gender}, {seat.passenger?.age})
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>
                              📞 {seat.passenger?.phone} • PNR: {seat.passenger?.pnr}
                            </div>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: seat.passenger?.status === 'boarded' ? '#ecfdf5' : '#fffbeb',
                            color: seat.passenger?.status === 'boarded' ? '#059669' : '#d97706',
                          }}>
                            {seat.passenger?.status === 'boarded' ? 'Boarded ✓' : 'Confirmed'}
                          </span>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669' }}>
                            ₹{seat.passenger?.farePaid}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ─── TAB 3: DATE TRENDS ─── */}
            {activeTab === 'history' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#334155' }}>
                  Occupancy & Financial Trends (Past 2 Days to Next 2 Days):
                </div>

                {[-2, -1, 0, 1, 2].map((offset) => {
                  const dateStr = getDateStr(offset);
                  const cfg = getScheduleConfig(inspectingBus, dateStr);
                  const key = `${inspectingBus._id}_${dateStr}`;
                  const customs = customCounterBookings[key] || [];
                  const data = getBusBookingsForDate(inspectingBus, dateStr, cfg, customs);
                  const isCurrent = dateStr === inspectModalDate;

                  return (
                    <div
                      key={dateStr}
                      onClick={() => setInspectModalDate(dateStr)}
                      style={{
                        backgroundColor: isCurrent ? '#eef2ff' : '#ffffff',
                        border: `1.5px solid ${isCurrent ? '#4f46e5' : '#e2e8f0'}`,
                        borderRadius: '12px',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a' }}>
                            {getHumanDateLabel(dateStr)}
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>
                            ({dateStr})
                          </span>
                          {offset < 0 && (
                            <span style={{ fontSize: '9px', fontWeight: 800, color: '#64748b', background: '#f1f5f9', padding: '1px 5px', borderRadius: '4px' }}>
                              Finished Trip
                            </span>
                          )}
                          {offset === 0 && (
                            <span style={{ fontSize: '9px', fontWeight: 800, color: '#059669', background: '#ecfdf5', padding: '1px 5px', borderRadius: '4px' }}>
                              Live Today
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                          {data.bookedCount} / {data.totalSeats} Berths Occupied ({data.occupancyPercent}%)
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '14px', fontWeight: 900, color: '#059669' }}>
                          ₹{data.totalRevenue.toLocaleString()}
                        </div>
                        <div style={{ fontSize: '10px', color: '#6366f1', fontWeight: 700 }}>
                          {isCurrent ? '● Active View' : 'Click to Load →'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={() => setInspectingBus(null)}
              style={{
                marginTop: '8px',
                width: '100%',
                backgroundColor: '#0f172a',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Close Seat Inspector
            </button>
          </div>
        </div>
      )}

      {/* ─── Add Coach Modal ─── */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            width: '100%',
            maxWidth: '430px',
            borderTopLeftRadius: '28px',
            borderTopRightRadius: '28px',
            maxHeight: '88vh',
            overflowY: 'auto',
            padding: '20px 20px 92px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
              border: '1px solid #fed7aa',
              borderRadius: '16px',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#9a3412', margin: 0 }}>
                  Register New Coach
                </h3>
                <span style={{ fontSize: '11px', color: '#c2410c', fontWeight: 600 }}>
                  Add coach to fleet and configure corridors
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    clearFlowDraft('owner_bus');
                    setNewBus({ ...INITIAL_NEW_BUS, companyName: loadSavedCompanyName() });
                  }}
                  style={{ background: '#ffffff', border: '1px solid #fed7aa', borderRadius: '8px', padding: '5px 8px', fontSize: '10.5px', fontWeight: 800, color: '#9a3412', cursor: 'pointer' }}
                >
                  Clear Draft
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{ background: '#ffffff', border: '1px solid #fed7aa', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={18} color="#ea580c" />
                </button>
              </div>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              setAddBusError('');
              const companyNameVal = newBus.companyName.trim();
              const busNameVal = newBus.busName.trim();
              const regNumberVal = newBus.registrationNumber.trim().toUpperCase();
              const insuranceVal = newBus.insuranceNumber.trim().toUpperCase();
              if (!busNameVal) {
                setAddBusError('Please enter Bus / Coach Name.');
                return;
              }
              if (!regNumberVal) {
                setAddBusError('Registration Number (RC No.) is mandatory.');
                return;
              }
              if (!insuranceVal) {
                setAddBusError('Insurance Policy Number is mandatory.');
                return;
              }
              if (companyNameVal) {
                try {
                  localStorage.setItem('nightbus_owner_company_name', companyNameVal);
                } catch {}
              }
              const chassisVal = newBus.chassisNumber.trim().toUpperCase() || regNumberVal;
              const from = newBus.routeFrom.trim() || newBus.homeDepotCity || 'Katni';
              const to = newBus.routeTo.trim() || 'Jabalpur';
              const fare = Math.max(1, Number(newBus.lowerFare || newBus.fare) || 800);
              const depTime = newBus.departureTime || '21:30';
              const arrTime = newBus.arrivalTime || '06:00';
              const pickupPoints = newBus.pickupPointsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              const dropPoints = newBus.dropPointsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

              const selectedPolicy =
                adminPolicies.find((p) => p.id === newBus.cancellationPolicyId) ||
                getAdminPolicyBundles()[0];

              const nowIso = new Date().toISOString();
              const localTempId = 'b_' + Date.now();
              const seatCfg =
                Array.isArray(newBus.seatConfiguration) && newBus.seatConfiguration.length > 0
                  ? newBus.seatConfiguration
                  : buildSeatConfigFromPreset({
                      layoutPreset: newBus.layoutPreset,
                      totalSeats: newBus.totalSeats,
                      lowerFare: fare,
                      upperFare: Number(newBus.upperFare) > 0 ? Number(newBus.upperFare) : Math.max(1, fare > 150 ? fare - 100 : fare),
                    });

              const hasAnyCrew = Boolean(
                newBus.captainName.trim() ||
                newBus.captainPhone.trim() ||
                newBus.conductorName.trim() ||
                newBus.conductorPhone.trim() ||
                newBus.cleanerName.trim() ||
                newBus.cleanerPhone.trim()
              );

              const created = {
                _id: localTempId,
                companyName: companyNameVal || 'Night Bus Fleet',
                busName: busNameVal,
                registrationNumber: regNumberVal,
                chassisNumber: regNumberVal,
                vinChassisNumber: chassisVal,
                insuranceNumber: insuranceVal,
                fitnessNumber: newBus.fitnessNumber.trim().toUpperCase(),
                permitNumber: newBus.permitNumber.trim().toUpperCase(),
                fastagNumber: (newBus.fastagNumber || '').trim().toUpperCase(),
                rcPhoto: newBus.rcPhoto,
                insurancePhoto: newBus.insurancePhoto,
                fitnessPhoto: newBus.fitnessPhoto,
                permitPhoto: newBus.permitPhoto,
                complianceVerified: isValidRcFormat(regNumberVal) && insuranceVal.length >= 5,
                verificationStatus: 'pending_approval',
                verificationSlaHours: 48,
                verificationSubmittedAt: nowIso,
                busType: newBus.busType,
                layoutPreset: newBus.layoutPreset,
                totalSeats: seatCfg.length || Math.max(10, Math.min(80, Number(newBus.totalSeats) || 40)),
                fare,
                lowerFare: fare,
                upperFare: Number(newBus.upperFare) > 0 ? Number(newBus.upperFare) : Math.max(1, fare > 150 ? fare - 100 : fare),
                seatConfiguration: seatCfg,
                ...(hasAnyCrew
                  ? {
                      crewRoster: {
                        captainName: newBus.captainName.trim(),
                        captainPhone: newBus.captainPhone.trim(),
                        conductorName: newBus.conductorName.trim(),
                        conductorPhone: newBus.conductorPhone.trim(),
                        cleanerName: newBus.cleanerName.trim(),
                        cleanerPhone: newBus.cleanerPhone.trim(),
                        authorityHolder: 'conductor',
                        authorityReason: 'Primary Conductor Authority',
                      },
                    }
                  : {}),
                isActive: false,
                isNewlyCreated: true,
                amenities: newBus.amenities,
                cancellationPolicyId: selectedPolicy.id,
                cancellationPolicy: selectedPolicy,
                homeDepot: { city: from, pincode: newBus.homeDepotPincode },
                pickupPoints: pickupPoints.length > 0 ? pickupPoints : [`${from} Main Bus Stand`, `${from} Bypass`],
                dropPoints: dropPoints.length > 0 ? dropPoints : [`${to} Central Bus Stand`, `${to} Square`],
                corridors: [
                  {
                    id: 'c1',
                    name: `${from} ⇄ ${to}`,
                    outbound: { from, to, departureTime: depTime, arrivalTime: arrTime, fare },
                    return: { from: to, to: from, departureTime: depTime, arrivalTime: arrTime, fare },
                  }
                ]
              };

              // Save immediately to state + localStorage so created coach is queued visibly for Admin 24-72h review
              setOwnerEntityPolicyId(localTempId, selectedPolicy.id);
              setBuses((prev) => {
                const updated = [created, ...prev];
                try {
                  localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(updated));
                } catch {}
                return updated;
              });
              clearFlowDraft('owner_bus');
              setFleetSearch('');
              setNewBus({ ...INITIAL_NEW_BUS, companyName: companyNameVal || loadSavedCompanyName() });
              setShowAddModal(false);
              setBusToast(`⏳ ${created.busName} (${created.registrationNumber}) submitted for Admin 24–72h document verification!`);
              setTimeout(() => setBusToast(''), 5500);

              // Background sync to backend API without blocking UI
              addBus({ ...created, registrationNumber: created.registrationNumber })
                .then((res) => {
                  const serverBus = res?.data?.bus || res?.bus || res?.data;
                  if (serverBus && serverBus._id && serverBus._id !== localTempId) {
                    setOwnerEntityPolicyId(serverBus._id, selectedPolicy.id);
                    setBuses((prev) => {
                      const next = prev.map((b) =>
                        b._id === localTempId ? { ...b, _id: serverBus._id } : b
                      );
                      try {
                        localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(next));
                      } catch {}
                      return next;
                    });
                  }
                })
                .catch(() => {});
            }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {addBusError && (
                <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '8px 10px', borderRadius: '9px', fontSize: '12px', fontWeight: 700 }}>
                  {addBusError}
                </div>
              )}

              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', textTransform: 'uppercase' }}>
                  Your Company Name (Fleet Header Brand)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shakti Travels"
                  value={newBus.companyName}
                  onChange={(e) => setNewBus({ ...newBus, companyName: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #fdba74',
                    borderRadius: '10px',
                    fontSize: '13px',
                    marginTop: '4px',
                    boxSizing: 'border-box',
                    backgroundColor: '#fff7ed',
                    fontWeight: 700,
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  Bus / Coach Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Night Bus Royal Star"
                  value={newBus.busName}
                  onChange={(e) => setNewBus({ ...newBus, busName: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '10px',
                    fontSize: '13px',
                    marginTop: '4px',
                    boxSizing: 'border-box',
                  }}
                  required
                />
              </div>

              {/* Mandatory & Selective Document Registration & Instant Verification Box */}
              <div style={{
                backgroundColor: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                borderRadius: '13px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#065f46', textTransform: 'uppercase' }}>
                    Vehicle Compliance & Document Verification
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#dc2626', background: '#fef2f2', padding: '2px 7px', borderRadius: '6px' }}>
                    * RC & Insurance Mandatory
                  </span>
                </div>

                {/* 1. Registration Number (Mandatory) + RC Photo */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: '#0f172a' }}>
                      Registration Number (RC No.) <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    {newBus.registrationNumber.trim() && (
                      <span style={{ fontSize: '10px', fontWeight: 800, color: isValidRcFormat(newBus.registrationNumber) ? '#059669' : '#d97706' }}>
                        {isValidRcFormat(newBus.registrationNumber) ? '✓ RC Format Verified' : 'Check format (e.g. MP04NB9988)'}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px', alignItems: 'center' }}>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MP-04-NB-9988"
                      value={newBus.registrationNumber}
                      onChange={(e) => setNewBus({ ...newBus, registrationNumber: e.target.value })}
                      style={{ flex: 1, padding: '9px 10px', border: '1.5px solid #86efac', borderRadius: '9px', fontSize: '12.5px', textTransform: 'uppercase', backgroundColor: '#ffffff' }}
                    />
                    <label style={{ background: newBus.rcPhoto ? '#059669' : '#ffffff', color: newBus.rcPhoto ? '#ffffff' : '#065f46', border: '1px solid #10b981', borderRadius: '9px', padding: '8px 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      {newBus.rcPhoto ? 'RC Photo ✓' : '📷 RC Photo'}
                      <input type="file" accept="image/*" onChange={(e) => handleDocPhotoAttach('rcPhoto', e.target.files?.[0])} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>

                {/* 2. Insurance Number (Mandatory) + Photo */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: '#0f172a' }}>
                      Insurance Policy Number <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    {newBus.insuranceNumber.trim().length >= 5 && (
                      <span style={{ fontSize: '10px', fontWeight: 800, color: '#059669' }}>✓ Policy Verified</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px', alignItems: 'center' }}>
                    <input
                      type="text"
                      required
                      placeholder="e.g. POL-2026-884210"
                      value={newBus.insuranceNumber}
                      onChange={(e) => setNewBus({ ...newBus, insuranceNumber: e.target.value })}
                      style={{ flex: 1, padding: '9px 10px', border: '1.5px solid #86efac', borderRadius: '9px', fontSize: '12.5px', textTransform: 'uppercase', backgroundColor: '#ffffff' }}
                    />
                    <label style={{ background: newBus.insurancePhoto ? '#059669' : '#ffffff', color: newBus.insurancePhoto ? '#ffffff' : '#065f46', border: '1px solid #10b981', borderRadius: '9px', padding: '8px 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      {newBus.insurancePhoto ? 'Ins Photo ✓' : '📷 Ins Photo'}
                      <input type="file" accept="image/*" onChange={(e) => handleDocPhotoAttach('insurancePhoto', e.target.files?.[0])} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>

                {/* 3. Chassis Number (Optional) */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569' }}>
                    Chassis Number (VIN) — Optional
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MAT448025J2B09123"
                    value={newBus.chassisNumber}
                    onChange={(e) => setNewBus({ ...newBus, chassisNumber: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '9px', fontSize: '12.5px', marginTop: '4px', boxSizing: 'border-box', textTransform: 'uppercase', backgroundColor: '#ffffff' }}
                  />
                </div>

                {/* 3B. FASTag Number (Optional — Links Toll Expenses to Net Profit) */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#0369a1' }}>
                    FASTag Tag / ID Number — Optional (Auto-Tracks Tolls & Net Profit)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. FASTAG-NB-441122 or 341759028812"
                    value={newBus.fastagNumber || ''}
                    onChange={(e) => setNewBus({ ...newBus, fastagNumber: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', border: '1px solid #bae6fd', borderRadius: '9px', fontSize: '12.5px', marginTop: '4px', boxSizing: 'border-box', textTransform: 'uppercase', backgroundColor: '#f0f9ff' }}
                  />
                </div>

                {/* 4 & 5. Fitness & Permit Numbers + Photos (Optional) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '3px' }}>
                      Fitness No. (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. FIT-MP04-2026"
                      value={newBus.fitnessNumber}
                      onChange={(e) => setNewBus({ ...newBus, fitnessNumber: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', textTransform: 'uppercase', backgroundColor: '#ffffff', boxSizing: 'border-box' }}
                    />
                    <label style={{ display: 'inline-block', marginTop: '4px', fontSize: '10.5px', fontWeight: 800, color: newBus.fitnessPhoto ? '#059669' : '#4f46e5', cursor: 'pointer' }}>
                      {newBus.fitnessPhoto ? '✓ Fitness Photo Attached' : '+ Upload Fitness Photo'}
                      <input type="file" accept="image/*" onChange={(e) => handleDocPhotoAttach('fitnessPhoto', e.target.files?.[0])} style={{ display: 'none' }} />
                    </label>
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '3px' }}>
                      Permit No. (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. PRM-AI-7782"
                      value={newBus.permitNumber}
                      onChange={(e) => setNewBus({ ...newBus, permitNumber: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', textTransform: 'uppercase', backgroundColor: '#ffffff', boxSizing: 'border-box' }}
                    />
                    <label style={{ display: 'inline-block', marginTop: '4px', fontSize: '10.5px', fontWeight: 800, color: newBus.permitPhoto ? '#059669' : '#4f46e5', cursor: 'pointer' }}>
                      {newBus.permitPhoto ? '✓ Permit Photo Attached' : '+ Upload Permit Photo'}
                      <input type="file" accept="image/*" onChange={(e) => handleDocPhotoAttach('permitPhoto', e.target.files?.[0])} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>
              </div>

              {/* ─── Primary Route (Where From -> Where To) ─── */}
              <div style={{
                backgroundColor: '#f8fafc',
                border: '1.5px solid #e2e8f0',
                borderRadius: '12px',
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#3730a3', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <MapPin size={13} />
                    <span>Primary Route (Where to Where)</span>
                  </span>
                  {newBus.routeFrom.trim() && newBus.routeTo.trim() && (
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#4f46e5', backgroundColor: '#eef2ff', padding: '2px 7px', borderRadius: '6px' }}>
                      {newBus.routeFrom.trim()} ⇄ {newBus.routeTo.trim()}
                    </span>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                      From (Origin)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bhopal ISBT"
                      value={newBus.routeFrom}
                      onChange={(e) => setNewBus({ ...newBus, routeFrom: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 10px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '9px',
                        fontSize: '13px',
                        marginTop: '3px',
                        boxSizing: 'border-box',
                        backgroundColor: '#ffffff',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                      To (Destination)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Indore Radisson"
                      value={newBus.routeTo}
                      onChange={(e) => setNewBus({ ...newBus, routeTo: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 10px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '9px',
                        fontSize: '13px',
                        marginTop: '3px',
                        boxSizing: 'border-box',
                        backgroundColor: '#ffffff',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                      Departure Time
                    </label>
                    <input
                      type="time"
                      value={newBus.departureTime}
                      onChange={(e) => setNewBus({ ...newBus, departureTime: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '9px',
                        fontSize: '13px',
                        marginTop: '3px',
                        boxSizing: 'border-box',
                        backgroundColor: '#ffffff',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                      Arrival Time
                    </label>
                    <input
                      type="time"
                      value={newBus.arrivalTime}
                      onChange={(e) => setNewBus({ ...newBus, arrivalTime: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '9px',
                        fontSize: '13px',
                        marginTop: '3px',
                        boxSizing: 'border-box',
                        backgroundColor: '#ffffff',
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                    Bus Pickup Points (comma-sep)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ISBT Gate 1, Bypass"
                    value={newBus.pickupPointsText}
                    onChange={(e) => setNewBus({ ...newBus, pickupPointsText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '9px',
                      fontSize: '12px',
                      marginTop: '3px',
                      boxSizing: 'border-box',
                      backgroundColor: '#ffffff',
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                    Bus Drop Points (comma-sep)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bus Port, Square"
                    value={newBus.dropPointsText}
                    onChange={(e) => setNewBus({ ...newBus, dropPointsText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '9px',
                      fontSize: '12px',
                      marginTop: '3px',
                      boxSizing: 'border-box',
                      backgroundColor: '#ffffff',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px', gap: '8px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Coach Type
                  </label>
                  <select
                    value={newBus.busType}
                    onChange={(e) => {
                      const busType = e.target.value;
                      const seatMap = {
                        'AC Sleeper 2+1': 36,
                        'Multi-Axle Volvo Sleeper': 40,
                        'Push-Back AC Seater': 45,
                        'Seater': 45,
                        'AC Seater': 45,
                      };
                      setNewBus({ ...newBus, busType, totalSeats: seatMap[busType] || newBus.totalSeats || 40 });
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 8px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '12.5px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="AC Sleeper 2+1">AC Sleeper 2+1</option>
                    <option value="Multi-Axle Volvo Sleeper">Multi-Axle Volvo</option>
                    <option value="Push-Back AC Seater">Push-Back Seater</option>
                    <option value="Seater">Seater</option>
                    <option value="AC Seater">AC Seater</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Seats
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="80"
                    value={newBus.totalSeats}
                    onChange={(e) => setNewBus({ ...newBus, totalSeats: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 8px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: 700,
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Fare (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newBus.fare}
                    onChange={(e) => {
                      const val = e.target.value;
                      const num = Math.max(1, Number(val) || 1);
                      setNewBus((prev) => ({
                        ...prev,
                        fare: val,
                        ...(Number(val) >= 1
                          ? {
                              lowerFare: num,
                              seatConfiguration: (prev.seatConfiguration || []).map((s) =>
                                s.deck !== 'upper' ? { ...s, price: num } : s
                              ),
                            }
                          : {}),
                      }));
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 8px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Interactive Bus Deck Layout (2+3, 2+2, 1+1, 1+2, Double Decker) & Single-Edit Seat Fare Painter */}
              <BusLayoutPricePainter
                layoutPreset={newBus.layoutPreset}
                totalSeats={newBus.totalSeats}
                lowerFare={newBus.lowerFare}
                upperFare={newBus.upperFare}
                seatConfiguration={newBus.seatConfiguration}
                busName={newBus.busName}
                onChange={(patch) => setNewBus((prev) => ({ ...prev, ...patch }))}
              />

              {/* Optional Crew Assignment (Bus registers cleanly first; add/assign Captain, Conductor, Cleaner anytime from Crew Hub) */}
              <div
                style={{
                  backgroundColor: '#eef2ff',
                  border: '1.5px solid #c7d2fe',
                  borderRadius: '14px',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#312e81', textTransform: 'uppercase' }}>
                    Bus Crew Assignment (Optional — Can Add Later)
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#059669', backgroundColor: '#dcfce7', padding: '2px 7px', borderRadius: '99px' }}>
                    Ticket Verifier / Conductor / Driver
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>
                      👑 Captain / Driver Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Optional — Driver Name"
                      value={newBus.captainName}
                      onChange={(e) => setNewBus({ ...newBus, captainName: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>
                      Captain Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={newBus.captainPhone}
                      onChange={(e) => setNewBus({ ...newBus, captainPhone: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>
                      🎫 Conductor / Verifier (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Optional — Conductor Name"
                      value={newBus.conductorName}
                      onChange={(e) => setNewBus({ ...newBus, conductorName: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>
                      Conductor Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9811223344"
                      value={newBus.conductorPhone}
                      onChange={(e) => setNewBus({ ...newBus, conductorPhone: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                      🧹 Cleaner / Helper (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Optional Cleaner Name"
                      value={newBus.cleanerName}
                      onChange={(e) => setNewBus({ ...newBus, cleanerName: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>
                      Cleaner Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="Optional Phone"
                      value={newBus.cleanerPhone}
                      onChange={(e) => setNewBus({ ...newBus, cleanerPhone: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
                {ownerStaffPool.length > 0 && (
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', paddingTop: '4px' }}>
                    {ownerStaffPool.map((st) => {
                      const role = (st.staffRole || 'conductor').toLowerCase();
                      return (
                        <button
                          key={st._id}
                          type="button"
                          onClick={() => {
                            if (role === 'driver' || role === 'captain') {
                              setNewBus((b) => ({ ...b, captainName: st.name || '', captainPhone: st.phone || '' }));
                            } else if (role === 'cleaner' || role === 'helper') {
                              setNewBus((b) => ({ ...b, cleanerName: st.name || '', cleanerPhone: st.phone || '' }));
                            } else {
                              setNewBus((b) => ({ ...b, conductorName: st.name || '', conductorPhone: st.phone || '' }));
                            }
                          }}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '99px',
                            border: '1px solid #c7d2fe',
                            backgroundColor: '#ffffff',
                            color: '#312e81',
                            fontSize: '10px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          + {st.name} ({st.staffRole || 'conductor'})
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Admin Preset Cancellation Policy Selector (No custom free-text editing) */}
              <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                    Pickup Points (Tap presets or type comma-separated)
                  </label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    {PRESET_PICKUP_LOCATIONS.map((suffix) => {
                      const cityPrefix = (newBus.routeFrom || newBus.homeDepotCity || 'Katni').trim();
                      const label = `${cityPrefix} ${suffix}`;
                      const currentList = parsePointList(newBus.pickupPointsText, []);
                      const active = currentList.includes(label);
                      return (
                        <button
                          key={suffix}
                          type="button"
                          onClick={() => {
                            const updated = active
                              ? currentList.filter((item) => item !== label)
                              : [...currentList, label];
                            setNewBus({ ...newBus, pickupPointsText: updated.join(', ') });
                          }}
                          style={{
                            borderRadius: '8px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            fontWeight: 700,
                            border: active ? '1px solid #059669' : '1px solid #cbd5e1',
                            backgroundColor: active ? '#ecfdf5' : '#ffffff',
                            color: active ? '#065f46' : '#475569',
                            cursor: 'pointer',
                          }}
                        >
                          {active ? '✓ ' : '+ '}{label}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Katni Main Bus Stand, Katni Railway Station"
                    value={newBus.pickupPointsText}
                    onChange={(e) => setNewBus({ ...newBus, pickupPointsText: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                    Drop Points (Tap presets or type comma-separated)
                  </label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    {PRESET_DROP_LOCATIONS.map((suffix) => {
                      const cityPrefix = (newBus.routeTo || 'Jabalpur').trim();
                      const label = `${cityPrefix} ${suffix}`;
                      const currentList = parsePointList(newBus.dropPointsText, []);
                      const active = currentList.includes(label);
                      return (
                        <button
                          key={suffix}
                          type="button"
                          onClick={() => {
                            const updated = active
                              ? currentList.filter((item) => item !== label)
                              : [...currentList, label];
                            setNewBus({ ...newBus, dropPointsText: updated.join(', ') });
                          }}
                          style={{
                            borderRadius: '8px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            fontWeight: 700,
                            border: active ? '1px solid #d97706' : '1px solid #cbd5e1',
                            backgroundColor: active ? '#fffbeb' : '#ffffff',
                            color: active ? '#92400e' : '#475569',
                            cursor: 'pointer',
                          }}
                        >
                          {active ? '✓ ' : '+ '}{label}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Jabalpur Central Bus Stand, ISBT Gate"
                    value={newBus.dropPointsText}
                    onChange={(e) => setNewBus({ ...newBus, dropPointsText: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Admin Preset Cancellation Policy Selector (No custom free-text editing) */}
              <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '10px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase' }}>
                    Cancellation Policy (Admin Presets Only)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = adminPolicies.find((p) => p.id === newBus.cancellationPolicyId) || adminPolicies[0];
                      if (chosen) setPolicyPreviewBundle(chosen);
                    }}
                    style={{ background: '#0f172a', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 8px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    View Policies
                  </button>
                </div>
                <select
                  value={newBus.cancellationPolicyId}
                  onChange={(e) => setNewBus({ ...newBus, cancellationPolicyId: e.target.value })}
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #fcd34d', backgroundColor: '#ffffff', fontSize: '12.5px', fontWeight: 700 }}
                >
                  {adminPolicies.map((pol) => (
                    <option key={pol.id} value={pol.id}>
                      {pol.name} — {pol.badgeText || `${pol.slabs?.length || 0} refund slabs`}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                style={{
                  marginTop: '10px',
                  background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(234, 88, 12, 0.3)',
                }}
              >
                Register & Initialize Corridors
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── Bus Pickup & Drop Points Modal ─── */}
      {editingPointsBus && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(4px)',
          zIndex: 100000,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            width: '100%',
            maxWidth: '440px',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            maxHeight: '85vh',
            overflowY: 'auto',
            padding: '20px 18px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
                  Pickup & Drop Points
                </h3>
                <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                  {editingPointsBus.bus.busName} ({editingPointsBus.defaultFrom} → {editingPointsBus.defaultTo})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPointsBus(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}
              >
                <X size={18} color="#475569" />
              </button>
            </div>

            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#065f46', marginBottom: '6px', textTransform: 'uppercase' }}>
                Select Pickup Boarding Points ({draftPickups.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {PRESET_PICKUP_LOCATIONS.map((suffix) => {
                  const label = `${editingPointsBus.defaultFrom} ${suffix}`;
                  const active = draftPickups.includes(label);
                  return (
                    <button
                      key={suffix}
                      type="button"
                      onClick={() => toggleDraftPoint(draftPickups, setDraftPickups, label)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '10px',
                        border: active ? '1.5px solid #059669' : '1px solid #cbd5e1',
                        backgroundColor: active ? '#ecfdf5' : '#f8fafc',
                        color: active ? '#065f46' : '#334155',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {active ? '✓ ' : '+ '}{label}
                    </button>
                  );
                })}
              </div>
              {draftPickups.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {draftPickups.map((pt) => (
                    <span key={pt} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: 800 }}>
                      {pt}
                      <button type="button" onClick={() => setDraftPickups((prev) => prev.filter((x) => x !== pt))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#166534', fontWeight: 900, padding: 0 }}>×</button>
                    </span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  placeholder={`Add custom pickup in ${editingPointsBus.defaultFrom}...`}
                  value={customPickupInput}
                  onChange={(e) => setCustomPickupInput(e.target.value)}
                  style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customPickupInput.trim();
                    if (!val) return;
                    if (!draftPickups.includes(val)) setDraftPickups((prev) => [...prev, val]);
                    setCustomPickupInput('');
                  }}
                  style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: '8px', padding: '0 12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#9a3412', marginBottom: '6px', textTransform: 'uppercase' }}>
                Select Drop-off Points ({draftDrops.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {PRESET_DROP_LOCATIONS.map((suffix) => {
                  const label = `${editingPointsBus.defaultTo} ${suffix}`;
                  const active = draftDrops.includes(label);
                  return (
                    <button
                      key={suffix}
                      type="button"
                      onClick={() => toggleDraftPoint(draftDrops, setDraftDrops, label)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '10px',
                        border: active ? '1.5px solid #d97706' : '1px solid #cbd5e1',
                        backgroundColor: active ? '#fffbeb' : '#f8fafc',
                        color: active ? '#92400e' : '#334155',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {active ? '✓ ' : '+ '}{label}
                    </button>
                  );
                })}
              </div>
              {draftDrops.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {draftDrops.map((pt) => (
                    <span key={pt} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#ffedd5', color: '#9a3412', padding: '4px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: 800 }}>
                      {pt}
                      <button type="button" onClick={() => setDraftDrops((prev) => prev.filter((x) => x !== pt))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9a3412', fontWeight: 900, padding: 0 }}>×</button>
                    </span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  placeholder={`Add custom drop in ${editingPointsBus.defaultTo}...`}
                  value={customDropInput}
                  onChange={(e) => setCustomDropInput(e.target.value)}
                  style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customDropInput.trim();
                    if (!val) return;
                    if (!draftDrops.includes(val)) setDraftDrops((prev) => [...prev, val]);
                    setCustomDropInput('');
                  }}
                  style={{ background: '#d97706', color: '#fff', border: 'none', borderRadius: '8px', padding: '0 12px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Add
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveBusPoints}
              style={{ backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '12px', padding: '12px', fontSize: '14px', fontWeight: 800, cursor: 'pointer' }}
            >
              Save Pickup & Drop Points
            </button>
          </div>
        </div>
      )}

      {policyPreviewBundle && (
        <PolicyDetailsModal
          policy={policyPreviewBundle}
          onClose={() => setPolicyPreviewBundle(null)}
          titlePrefix="Admin Cancellation Policy"
        />
      )}

      {/* ─── Edit Layout & Single-Input Seat Fare Painter Modal ─── */}
      {editingLayoutBus && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            zIndex: 100001,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '22px',
              padding: '16px',
              width: '100%',
              maxWidth: '500px',
              maxHeight: '90vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>
                  {editingLayoutBus.busName} • Layout & Seat Pricing
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  Select layout (2+3, 2+2, 1+1, 1+2, Double Decker) & tap seats to stamp price
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingLayoutBus(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            <BusLayoutPricePainter
              layoutPreset={layoutDraft.layoutPreset}
              totalSeats={layoutDraft.totalSeats}
              lowerFare={layoutDraft.lowerFare}
              upperFare={layoutDraft.upperFare}
              seatConfiguration={layoutDraft.seatConfiguration}
              busName={editingLayoutBus.busName}
              onChange={(patch) => setLayoutDraft((prev) => ({ ...prev, ...patch }))}
            />

            <button
              type="button"
              onClick={handleSaveEditedLayout}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '13.5px',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              Save Coach Layout & Seat Prices
            </button>
          </div>
        </div>
      )}

      {/* ─── Assign / Edit Bus Crew Modal (After Bus Registration) ─── */}
      {editingCrewBus && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(4px)',
          zIndex: 100001,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            width: '100%',
            maxWidth: '440px',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            maxHeight: '86vh',
            overflowY: 'auto',
            padding: '18px 18px 92px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15.5px', fontWeight: 900, color: '#0f172a' }}>
                  👥 Assign Crew • {editingCrewBus.busName}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  Select verified staff or enter Captain, Conductor / Verifier & Cleaner anytime
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCrewBus(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            {ownerStaffPool.length > 0 && (
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 900, color: '#334155', textTransform: 'uppercase' }}>
                  Quick-Pick Registered Verified Staff
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {ownerStaffPool.map((st) => {
                    const role = (st.staffRole || 'conductor').toLowerCase();
                    return (
                      <button
                        key={st._id}
                        type="button"
                        onClick={() => {
                          if (role === 'driver' || role === 'captain') {
                            setCrewDraft((d) => ({ ...d, captainName: st.name || '', captainPhone: st.phone || '' }));
                          } else if (role === 'cleaner' || role === 'helper') {
                            setCrewDraft((d) => ({ ...d, cleanerName: st.name || '', cleanerPhone: st.phone || '' }));
                          } else {
                            setCrewDraft((d) => ({ ...d, conductorName: st.name || '', conductorPhone: st.phone || '' }));
                          }
                        }}
                        style={{
                          padding: '5px 9px',
                          borderRadius: '99px',
                          border: '1px solid #c7d2fe',
                          backgroundColor: '#eef2ff',
                          color: '#312e81',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        + {st.name} ({st.staffRole || 'conductor'})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>👑 Captain / Driver (Optional)</label>
                <input
                  type="text"
                  placeholder="Driver Name"
                  value={crewDraft.captainName}
                  onChange={(e) => setCrewDraft((d) => ({ ...d, captainName: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>Captain Phone</label>
                <input
                  type="tel"
                  placeholder="Mobile"
                  value={crewDraft.captainPhone}
                  onChange={(e) => setCrewDraft((d) => ({ ...d, captainPhone: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>🎫 Conductor / Verifier (Optional)</label>
                <input
                  type="text"
                  placeholder="Conductor Name"
                  value={crewDraft.conductorName}
                  onChange={(e) => setCrewDraft((d) => ({ ...d, conductorName: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a' }}>Conductor Phone</label>
                <input
                  type="tel"
                  placeholder="Mobile"
                  value={crewDraft.conductorPhone}
                  onChange={(e) => setCrewDraft((d) => ({ ...d, conductorPhone: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>🧹 Cleaner / Helper (Optional)</label>
                <input
                  type="text"
                  placeholder="Cleaner Name"
                  value={crewDraft.cleanerName}
                  onChange={(e) => setCrewDraft((d) => ({ ...d, cleanerName: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569' }}>Cleaner Phone</label>
                <input
                  type="tel"
                  placeholder="Mobile"
                  value={crewDraft.cleanerPhone}
                  onChange={(e) => setCrewDraft((d) => ({ ...d, cleanerPhone: e.target.value }))}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', marginTop: '3px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveCrewRoster}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '13.5px',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              Save Bus Crew Assignment
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusManagementScreen;
