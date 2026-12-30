// ==================== src/screens/owner/OwnerYatraScreen.jsx (100% AUTHENTIC MOBILE APP REPLICA) ====================
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { hasLiveBackendToken } from '../../services/api';
import {
  getAdminPolicyBundles,
  getPolicyForEntity,
  setOwnerEntityPolicyId,
} from '../../utils/cancellationPolicies';
import { PolicyDetailsModal } from '../../components/CancellationPolicyCard';
import YatraShareModal from '../../components/YatraShareModal';
import BusLayoutPricePainter from '../../components/BusLayoutPricePainter';
import { compressImageFileToDataUrl } from '../../utils/qaImageHelper';
import { getLocalYmd, formatTourDate } from '../../utils/tripLifecycle';
import { clearFlowDraft, loadFlowDraft, saveFlowDraft } from '../../utils/draftFlowStore';
import { 
  getOwnerYatraPackages, 
  createYatraPackage,
  getYatraPackageBookings,
  getOwnerAllYatraBookings,
  decideOwnerYatraBooking,
  completeYatraPackage,
  startTourJourney,
  verifyPilgrimBoarding,
  updateTourLocation,
  broadcastAnnouncement,
  updateYatraPackage
} from '../../services/yatraService';
import { 
  Sparkles, 
  Plus, 
  ArrowLeft, 
  Calendar, 
  Users, 
  MapPin, 
  CheckCircle2, 
  Eye, 
  Trash2, 
  X, 
  Compass, 
  Clock, 
  DollarSign,
  Play,
  Radio,
  Send,
  Navigation,
  ShieldCheck,
  Check,
  AlertCircle,
  Wallet,
  ArrowRight,
  Share2,
  ImagePlus
} from 'lucide-react';

const YATRA_STORAGE_KEY = 'nightbus_owner_yatra_packages';
const BUSES_STORAGE_KEY = 'nightbus_owner_buses';

const YATRA_INCLUSION_PRESETS = [
  'AC Sleeper Coach Travel',
  'Morning Tea & Breakfast',
  'Pure Veg Satvik Lunch',
  'Pure Veg Satvik Dinner',
  'Dharmshala / Hotel Night Stay',
  'VIP Darshan & Puja Assistance',
  'Temple Local Shuttle / Auto',
  'Clean Drinking Water & Medical Kit',
];

const YATRA_EXCLUSION_PRESETS = [
  'Personal Shopping & Own Expenses',
  'Special VIP Abhishek / Puja Samagri',
  'Ropeway / Boating / Monument Tickets',
  'Extra Tea, Snacks & Cold Drinks',
  'Laundry, Room Heater & Staff Tips',
  'Additional Local Taxi Detours',
];

const loadLocalYatras = () => {
  try {
    const raw = localStorage.getItem(YATRA_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveLocalYatras = (list) => {
  try {
    localStorage.setItem(YATRA_STORAGE_KEY, JSON.stringify(list));
  } catch {}
};

const OwnerYatraScreen = () => {
  const navigate = useNavigate();

  const [packages, setPackages] = useState(() => loadLocalYatras());
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const savedOwnerYatraDraft = React.useMemo(() => loadFlowDraft('owner_yatra', null), []);
  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(Boolean(savedOwnerYatraDraft?.showCreateModal));
  const [selectedManifestPkg, setSelectedManifestPkg] = useState(null);
  const [manifestBookings, setManifestBookings] = useState([]);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [otpInputs, setOtpInputs] = useState({});
  const [manifestFeedback, setManifestFeedback] = useState({});

  // Live Tour Control Modal
  const [liveControlPkg, setLiveControlPkg] = useState(null);
  const [gpsData, setGpsData] = useState({
    currentCity: '',
    nextStop: '',
    eta: '',
    speed: 55,
    announcement: '',
  });

  // Tour Completion Celebration Modal
  const [payoutResult, setPayoutResult] = useState(null);
  const [previewPolicy, setPreviewPolicy] = useState(null);
  const [yatraToast, setYatraToast] = useState('');
  const [createTourError, setCreateTourError] = useState('');
  const [sharePkgModal, setSharePkgModal] = useState(null);
  const [bannerInfoNote, setBannerInfoNote] = useState('');
  const [ownerYatraTab, setOwnerYatraTab] = useState('approvals'); // 'approvals' | 'tours'
  const [approvalFilter, setApprovalFilter] = useState('pending'); // 'pending' | 'confirmed' | 'rejected'
  const adminPolicies = getAdminPolicyBundles().filter((p) => p.isActive !== false);

  const SEEDED_APPROVAL_REQUESTS = [
    {
      _id: 'yt_req_demo_01',
      pnr: 'YT78412095',
      packageId: 'yatra_04',
      title: 'Kashi Vishwanath & Ayodhya Ram Mandir Darshan',
      destinationCity: 'Varanasi & Ayodhya',
      departureCity: 'Jabalpur',
      startDate: new Date(Date.now() + 86400000 * 6).toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
      passengers: [
        { name: 'Ramesh Tiwari', age: '54', gender: 'male' },
        { name: 'Sarla Tiwari', age: '49', gender: 'female' },
      ],
      selectedSeats: ['L4', 'L5'],
      seatsBooked: 2,
      pilgrimsCount: 2,
      contact: { phone: '9826541209' },
      mealPreference: 'veg',
      amount: 22998,
      confirmationMode: 'manual',
      status: 'pending_approval',
      isSeededRequest: true,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      _id: 'yt_req_demo_02',
      pnr: 'YT66291834',
      packageId: 'yatra_03',
      title: 'Pachmari Highland Nature Retreat',
      destinationCity: 'Pachmari Hill Station',
      departureCity: 'Bhopal',
      startDate: new Date(Date.now() + 86400000 * 9).toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000 * 12).toISOString().split('T')[0],
      passengers: [
        { name: 'Sunita Dubey', age: '36', gender: 'female' },
      ],
      selectedSeats: ['L3'],
      seatsBooked: 1,
      pilgrimsCount: 1,
      contact: { phone: '9754128890' },
      mealPreference: 'jain',
      amount: 6499,
      confirmationMode: 'manual',
      status: 'pending_approval',
      isSeededRequest: true,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ];

  const loadAllApprovalQueue = () => {
    let localBookings = [];
    try {
      const raw = localStorage.getItem('nightbus_local_yatra_bookings');
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) localBookings = parsed;
    } catch {}

    let seededDecisions = {};
    try {
      seededDecisions = JSON.parse(localStorage.getItem('nightbus_owner_yatra_req_decisions') || '{}') || {};
    } catch {}

    const seen = new Set();
    const merged = [...localBookings, ...SEEDED_APPROVAL_REQUESTS]
      .map((item) => {
        const key = item.pnr || item._id;
        if (seededDecisions[key]) {
          return { ...item, status: seededDecisions[key] };
        }
        return item;
      })
      .filter((item) => {
        if (!item) return false;
        const key = item.pnr || item._id;
        if (key && seen.has(key)) return false;
        if (key) seen.add(key);
        return (
          item.confirmationMode === 'manual' ||
          item.status === 'pending_approval' ||
          item.status === 'rejected' ||
          Boolean(seededDecisions[key])
        );
      });
    return merged;
  };

  const [approvalQueue, setApprovalQueue] = useState(() => loadAllApprovalQueue());

  // New Yatra Tour Form State (Restored across Back/navigation until Home `/` or Publish)
  const INITIAL_OWNER_YATRA_TOUR = {
    busId: '6a94801a81b7ce23c04f40a4',
    title: '',
    category: 'religious',
    destinationCity: '',
    departureCity: 'Indore',
    departureTime: '06:00 AM',
    startDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
    pricePerPerson: 9500,
    upperPrice: 8800,
    totalSeats: 40,
    layoutPreset: '1x2_sleeper',
    coachType: 'AC Sleeper (2+1)',
    seatConfiguration: [],
    contactPhone: '8765432109',
    description: '',
    bannerImage: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=1200&auto=format&fit=crop&q=80',
    returnDropMode: 'same_as_pickup', // 'same_as_pickup' | 'custom'
    routeStops: [
      { pickupPoint: '', pickupTime: '06:00', dropPoint: '', dropTime: '18:00' },
    ],
    extraMidDrops: [],
    inclusions: ['AC Sleeper Coach Travel', 'Pure Veg Satvik Lunch', 'Pure Veg Satvik Dinner'],
    exclusions: ['Personal Shopping & Own Expenses', 'Special VIP Abhishek / Puja Samagri'],
    assignedCrew: [],
    cancellationPolicyId: 'pol_pilgrim_easy',
    confirmationMode: 'auto', // 'auto' | 'manual'
  };
  const [newTour, setNewTour] = useState(() =>
    savedOwnerYatraDraft?.newTour ? { ...INITIAL_OWNER_YATRA_TOUR, ...savedOwnerYatraDraft.newTour } : INITIAL_OWNER_YATRA_TOUR
  );

  useEffect(() => {
    saveFlowDraft('owner_yatra', { showCreateModal, newTour });
  }, [showCreateModal, newTour]);
  const [ownerStaffPool, setOwnerStaffPool] = useState([
    { id: 'st_01', name: 'Suresh Tiwari', phone: '9826101122', role: 'Conductor', loginId: 'STF-982610', pin: '482910', canVerifyQr: true, canSendManualLocation: true },
    { id: 'st_02', name: 'Ramesh Yadav', phone: '9893044556', role: 'Captain / Driver', loginId: 'DRV-989304', pin: '639204', canVerifyQr: false, canSendManualLocation: true },
    { id: 'st_03', name: 'Karan Sahu', phone: '9754123490', role: 'Conductor / Attendant', loginId: 'STF-975412', pin: '715308', canVerifyQr: true, canSendManualLocation: false },
  ]);
  const [quickCrewDraft, setQuickCrewDraft] = useState({ name: '', phone: '', role: 'Conductor' });
  const [copiedCrewId, setCopiedCrewId] = useState('');
  const [customInclusionText, setCustomInclusionText] = useState('');
  const [customExclusionText, setCustomExclusionText] = useState('');
  const [extraDropText, setExtraDropText] = useState('');

  const handleBannerFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.round(file.size / 1024);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1200, 0.82);
      setNewTour((prev) => ({ ...prev, bannerImage: dataUrl }));
      setBannerInfoNote(
        sizeKb > 1500
          ? `Original ${sizeKb} KB compressed for fast WhatsApp/Social sharing.`
          : `Ready (${sizeKb} KB) • Optimized for 1200×630 share cards.`
      );
    } catch {
      setBannerInfoNote('Could not read banner image — using default.');
    }
    e.target.value = '';
  };

  const format24To12 = (time24) => {
    if (!time24 || !/^\d{2}:\d{2}$/.test(time24)) return time24 || '';
    const [hh, mm] = time24.split(':').map(Number);
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${suffix}`;
  };

  const handleToggleConfirmationMode = async (pkg) => {
    const nextMode = pkg.confirmationMode === 'manual' ? 'auto' : 'manual';
    const next = packages.map((item) =>
      item._id === pkg._id ? { ...item, confirmationMode: nextMode } : item
    );
    setPackages(next);
    saveLocalYatras(next);

    if (hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(pkg._id || ''))) {
      try {
        await updateYatraPackage(pkg._id, { confirmationMode: nextMode });
        setYatraToast(`Booking mode updated to ${nextMode === 'manual' ? 'Manual Approval' : 'Instant Auto-Confirm'}.`);
        setTimeout(() => setYatraToast(''), 3000);
      } catch (err) {
        console.warn('Could not sync confirmationMode to backend:', err);
      }
    }
  };

  const handleOwnerBookingDecision = async (booking, decision) => {
    const targetStatus = decision === 'approve' ? 'confirmed' : 'rejected';
    const key = booking.pnr || booking.bookingRef || booking._id;
    const isLiveBooking = hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(booking._id || ''));

    if (isLiveBooking) {
      setActionLoading(true);
      try {
        const res = await decideOwnerYatraBooking(booking._id, decision);
        if (!res?.success) {
          throw new Error(res?.message || 'Could not update booking decision');
        }
      } catch (err) {
        setActionLoading(false);
        alert(err?.message || 'Failed to process booking decision on server.');
        return;
      } finally {
        setActionLoading(false);
      }
    }

    setManifestBookings((prev) =>
      prev.map((b) =>
        b._id === booking._id || (b.pnr && b.pnr === booking.pnr)
          ? { ...b, status: targetStatus }
          : b
      )
    );
    setApprovalQueue((prev) =>
      prev.map((b) =>
        (b._id && b._id === booking._id) || (b.pnr && b.pnr === booking.pnr)
          ? { ...b, status: targetStatus }
          : b
      )
    );
    try {
      const prevDec = JSON.parse(localStorage.getItem('nightbus_owner_yatra_req_decisions') || '{}') || {};
      if (key) {
        prevDec[key] = targetStatus;
        localStorage.setItem('nightbus_owner_yatra_req_decisions', JSON.stringify(prevDec));
      }
    } catch {}
    try {
      const raw = localStorage.getItem('nightbus_local_yatra_bookings');
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        localStorage.setItem(
          'nightbus_local_yatra_bookings',
          JSON.stringify(
            list.map((b) =>
              (b.pnr && b.pnr === booking.pnr) || (b._id && b._id === booking._id)
                ? { ...b, status: targetStatus }
                : b
            )
          )
        );
      }
    } catch {}
    setYatraToast(
      decision === 'approve'
        ? `✅ Yatra booking ${key || ''} approved & confirmed for pilgrim!`
        : `❌ Yatra booking ${key || ''} rejected & 100% refund credited to pilgrim wallet.`
    );
    setTimeout(() => setYatraToast(''), 4000);
  };

  const syncApprovalQueue = async () => {
    const localQueue = loadAllApprovalQueue();
    if (!hasLiveBackendToken()) {
      setApprovalQueue(localQueue);
      return;
    }
    try {
      const res = await getOwnerAllYatraBookings();
      if (res?.success && Array.isArray(res.data)) {
        const liveQueue = res.data
          .filter(
            (b) =>
              b.confirmationMode === 'manual' ||
              b.status === 'pending_approval' ||
              b.status === 'rejected' ||
              b.approvedAt
          )
          .map((b) => ({
            ...b,
            pnr: b.pnr || b.bookingRef || b._id,
            title: b.title || b.packageId?.title || 'Yatra Tour Booking',
            departureCity: b.departureCity || b.packageId?.departurePoint?.city || 'Origin',
            destinationCity: b.destinationCity || b.packageId?.destinationCity || 'Shrine',
            contact: b.contact || (b.customerId?.phone ? { phone: b.customerId.phone } : undefined),
            amount: Number(b.amount ?? b.totalAmount ?? 0),
          }));
        const seen = new Set();
        const merged = [...liveQueue, ...localQueue].filter((item) => {
          const k = item._id || item.pnr;
          if (k && seen.has(k)) return false;
          if (k) seen.add(k);
          return true;
        });
        setApprovalQueue(merged);
        return;
      }
    } catch (err) {
      console.warn('Could not sync live approval queue:', err);
    }
    setApprovalQueue(localQueue);
  };

  useEffect(() => {
    loadPackages();
    loadBuses();
    syncApprovalQueue();
  }, []);

  const loadPackages = async () => {
    setLoading(true);
    const localList = loadLocalYatras();
    try {
      const res = await getOwnerYatraPackages();
      if (res && res.success && Array.isArray(res.data)) {
        const seen = new Set();
        const merged = [...localList, ...res.data].filter((p) => {
          const k = p._id || p.title;
          if (!k || seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        setPackages(merged);
        saveLocalYatras(merged);
        return;
      }
    } catch (err) {
      console.warn('Failed to fetch packages:', err);
    } finally {
      setLoading(false);
    }
    if (localList.length > 0) setPackages(localList);
  };

  const loadBuses = async () => {
    let localBuses = [];
    try {
      const raw = localStorage.getItem(BUSES_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) localBuses = parsed;
    } catch {}

    try {
      const [busRes, staffRes] = await Promise.allSettled([
        api.get('/bus-owner/buses'),
        api.get('/bus-owner/staff'),
      ]);
      if (staffRes.status === 'fulfilled') {
        const remoteStaff = staffRes.value?.data?.staff || staffRes.value?.staff || [];
        if (Array.isArray(remoteStaff) && remoteStaff.length > 0) {
          setOwnerStaffPool(
            remoteStaff.map((s) => ({
              id: s._id || s.id,
              name: s.name || 'Staff Member',
              phone: s.phone || '',
              role: s.staffRole || 'Conductor',
              loginId: `NB-${String(s.phone || s._id || '1001').slice(-6)}`,
              pin: String(100000 + (Math.abs(String(s._id || s.name).length * 9137) % 899999)),
              canVerifyQr: s.permissions?.canVerifyQr !== false,
              canSendManualLocation: s.permissions?.canSendManualLocation !== false,
            }))
          );
        }
      }
      const res = busRes.status === 'fulfilled' ? busRes.value : null;
      const busList = res?.data?.buses || res?.buses || res?.data || [];
      if (Array.isArray(busList) && busList.length > 0) {
        const merged = [...busList, ...localBuses];
        setBuses(merged);
        if (!newTour.busId) {
          setNewTour((prev) => ({ ...prev, busId: merged[0]._id }));
        }
        return;
      }
    } catch (err) {
      console.warn('Could not load owner buses:', err);
    }

    if (localBuses.length > 0) {
      setBuses(localBuses);
      if (!newTour.busId) {
        setNewTour((prev) => ({ ...prev, busId: localBuses[0]._id }));
      }
    }
  };

  // Open Pilgrim Manifest & fetch live bookings from server
  const handleOpenManifest = async (pkg) => {
    setSelectedManifestPkg(pkg);
    setManifestLoading(true);
    setManifestFeedback({});
    let serverList = [];
    try {
      const res = await getYatraPackageBookings(pkg._id);
      if (res && res.success && Array.isArray(res.data)) {
        serverList = res.data;
      }
    } catch {
      serverList = [];
    } finally {
      let localList = [];
      try {
        const raw = localStorage.getItem('nightbus_local_yatra_bookings');
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          localList = parsed.filter(
            (b) => b.packageId === pkg._id || b.title === pkg.title
          );
        }
      } catch {}
      const seen = new Set();
      const merged = [...localList, ...serverList].filter((b) => {
        const k = b.pnr || b._id;
        if (k && seen.has(k)) return false;
        if (k) seen.add(k);
        return true;
      });
      setManifestBookings(merged);
      setManifestLoading(false);
    }
  };

  // Verify Boarding for a specific booking
  const handleVerifyBoarding = async (booking, customOtp = null) => {
    const bookingId = booking._id;
    const otpToVerify = customOtp || otpInputs[bookingId] || booking.boardingOtp;
    setActionLoading(true);

    try {
      const res = await verifyPilgrimBoarding(selectedManifestPkg._id, {
        bookingId,
        otp: otpToVerify,
      });

      if (res && (res.success || res.data)) {
        setManifestFeedback((prev) => ({
          ...prev,
          [bookingId]: { type: 'success', text: '✓ Boarded Verified!' },
        }));
        // Update local state to show boarded
        setManifestBookings((prev) =>
          prev.map((b) =>
            b._id === bookingId
              ? { ...b, isBoarded: true, boardedAt: new Date().toISOString() }
              : b
          )
        );
      } else {
        throw new Error(res?.message || 'Verification failed');
      }
    } catch (err) {
      setManifestFeedback((prev) => ({
        ...prev,
        [bookingId]: { type: 'error', text: err.message || 'OTP verification failed' },
      }));
    } finally {
      setActionLoading(false);
    }
  };

  // Start Tour Journey
  const handleStartTour = async (pkg) => {
    if (!window.confirm(`Start journey for "${pkg.title}"? This activates live tracking and pilgrim updates.`)) {
      return;
    }

    setActionLoading(true);
    try {
      await startTourJourney(pkg._id);
      setPackages((prev) =>
        prev.map((p) =>
          p._id === pkg._id ? { ...p, status: 'in_progress' } : p
        )
      );
      alert('Yatra tour journey has commenced! Live GPS tracking is now active.');
    } catch (err) {
      alert('Failed to start tour: ' + (err.message || 'Error'));
    } finally {
      setActionLoading(false);
    }
  };

  // Open Live Control Modal
  const handleOpenLiveControl = (pkg) => {
    setLiveControlPkg(pkg);
    setGpsData({
      currentCity: pkg.currentLocation?.currentCity || pkg.departurePoint?.city || 'Indore',
      nextStop: pkg.currentLocation?.nextStop || pkg.destinationCity || 'Holy Shrine',
      eta: pkg.currentLocation?.eta || '45 mins',
      speed: pkg.currentLocation?.speed || 55,
      announcement: '',
    });
  };

  // Broadcast GPS & Announcement to Pilgrims
  const handleBroadcastGPS = async (e) => {
    e.preventDefault();
    if (!liveControlPkg) return;
    setActionLoading(true);

    try {
      await updateTourLocation(liveControlPkg._id, gpsData);
      alert('Live location & announcement broadcasted to all pilgrims!');
      setLiveControlPkg(null);
      loadPackages();
    } catch (err) {
      alert('Broadcast failed: ' + (err.message || 'Error'));
    } finally {
      setActionLoading(false);
    }
  };

  // Complete Tour & Release Wallet Payout
  const handleCompleteTour = async (pkg) => {
    if (!window.confirm(`Complete "${pkg.title}" and release passenger revenue directly into your wallet?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await completeYatraPackage(pkg._id);
      if (res && res.success) {
        setPayoutResult({
          title: pkg.title,
          ...res.data,
        });
        setPackages((prev) =>
          prev.map((p) =>
            p._id === pkg._id ? { ...p, status: 'completed' } : p
          )
        );
      } else {
        throw new Error(res?.message || 'Completion failed');
      }
    } catch (err) {
      alert('Completion failed: ' + (err.message || 'Check network'));
    } finally {
      setActionLoading(false);
    }
  };

  // Create New Tour Package
  const handleCreatePackage = async (e) => {
    e.preventDefault();
    setCreateTourError('');
    if (!newTour.title.trim() || !newTour.destinationCity.trim()) {
      setCreateTourError('Please fill in Tour Name and Destination City.');
      return;
    }

    const todayYmd = getLocalYmd(new Date());
    if (!newTour.startDate || newTour.startDate < todayYmd) {
      setCreateTourError(`Start Date cannot be in the past (minimum allowed: ${todayYmd}).`);
      return;
    }
    if (!newTour.endDate || newTour.endDate <= newTour.startDate) {
      setCreateTourError('End Date must be after the Start Date.');
      return;
    }

    setActionLoading(true);
    try {
      const validStops = (newTour.routeStops || []).filter(
        (s) => s.pickupPoint?.trim() || s.dropPoint?.trim()
      );
      const pickupPoints = validStops
        .filter((s) => s.pickupPoint?.trim())
        .map((s) => `${s.pickupPoint.trim()}${s.pickupTime ? ` (${format24To12(s.pickupTime)})` : ''}`);

      let dropPoints = [];
      if (newTour.returnDropMode === 'same_as_pickup') {
        dropPoints = [
          ...validStops
            .filter((s) => s.pickupPoint?.trim())
            .map((s) => `${s.pickupPoint.trim()} (Return Drop)`),
          ...(newTour.extraMidDrops || []).filter(Boolean),
        ];
      } else {
        dropPoints = [
          ...validStops
            .filter((s) => s.dropPoint?.trim())
            .map((s) => `${s.dropPoint.trim()}${s.dropTime ? ` (${format24To12(s.dropTime)})` : ''}`),
          ...(newTour.extraMidDrops || []).filter(Boolean),
        ];
      }

      const firstPickupTime = validStops[0]?.pickupTime ? format24To12(validStops[0].pickupTime) : (newTour.departureTime || '06:00 AM');
      const chosenPolicy = adminPolicies.find((p) => p.id === newTour.cancellationPolicyId) || adminPolicies[0];
      const safeBusId = newTour.busId || buses[0]?._id || '6a94801a81b7ce23c04f40a4';
      const created = {
        busId: safeBusId,
        title: newTour.title.trim(),
        description: newTour.description || `Special devotional tour package from ${newTour.departureCity || 'Origin'} to ${newTour.destinationCity}.`,
        category: newTour.category,
        highlights: (newTour.inclusions || []).slice(0, 4).length > 0 ? (newTour.inclusions || []).slice(0, 4) : ['Satvik Meals Included', 'AC Sleeper Coach', 'VIP Darshan Coordination'],
        inclusions: newTour.inclusions || [],
        exclusions: newTour.exclusions || [],
        returnDropMode: newTour.returnDropMode || 'same_as_pickup',
        destinationCity: newTour.destinationCity.trim(),
        departurePoint: {
          city: (newTour.departureCity || 'Indore').trim(),
          time: firstPickupTime,
          address: `${(newTour.departureCity || 'Indore').trim()} Central Bus Depot`,
        },
        routeStops: validStops,
        pickupPoints: pickupPoints.length > 0 ? pickupPoints : [`${newTour.departureCity || 'Origin'} Main Bus Stand`, `${newTour.departureCity || 'Origin'} Railway Gate`],
        dropPoints: dropPoints.length > 0 ? dropPoints : [`${newTour.destinationCity} Shrine Gate`, `${newTour.departureCity || 'Origin'} Return Point`],
        cancellationPolicyId: chosenPolicy?.id || 'pol_pilgrim_easy',
        cancellationPolicy: chosenPolicy,
        confirmationMode: newTour.confirmationMode || 'auto',
        startDate: newTour.startDate,
        endDate: newTour.endDate,
        pricePerPerson: Math.max(1, Number(newTour.pricePerPerson) || 9500),
        upperPrice: Math.max(1, Number(newTour.upperPrice || newTour.pricePerPerson) || 8800),
        deckFares: {
          lower: Math.max(1, Number(newTour.pricePerPerson) || 9500),
          upper: Math.max(1, Number(newTour.upperPrice || newTour.pricePerPerson) || 8800),
        },
        assignedCrew: newTour.assignedCrew || [],
        layoutPreset: newTour.layoutPreset || '1x2_sleeper',
        coachType: newTour.coachType || 'AC Sleeper (2+1)',
        seatConfiguration: Array.isArray(newTour.seatConfiguration) ? newTour.seatConfiguration : [],
        totalSeats: Math.max(12, Math.min(80, Number(newTour.seatConfiguration?.length || newTour.totalSeats) || 40)),
        status: 'active',
        contactPhone: newTour.contactPhone || '8765432109',
      };

      const localTempId = 'pkg_' + Date.now();
      const publishedPkg = {
        _id: localTempId,
        ...created,
        bookedSeats: 0,
        images: [newTour.bannerImage || 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=1200&auto=format&fit=crop&q=80'],
      };

      // Optimistically save immediately so tour publishes cleanly to Owner + Customer Yatra list
      setOwnerEntityPolicyId(localTempId, created.cancellationPolicyId);
      setPackages((prev) => {
        const updatedList = [publishedPkg, ...prev];
        saveLocalYatras(updatedList);
        return updatedList;
      });

      clearFlowDraft('owner_yatra');
      setShowCreateModal(false);
      setOwnerYatraTab('tours');
      setBannerInfoNote('');
      setNewTour({
        busId: buses[0]?._id || '6a94801a81b7ce23c04f40a4',
        title: '',
        category: 'religious',
        destinationCity: '',
        departureCity: 'Indore',
        departureTime: '06:00 AM',
        startDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        endDate: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
        pricePerPerson: 9500,
        upperPrice: 8800,
        totalSeats: 40,
        layoutPreset: '1x2_sleeper',
        coachType: 'AC Sleeper (2+1)',
        seatConfiguration: [],
        contactPhone: '8765432109',
        description: '',
        bannerImage: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=1200&auto=format&fit=crop&q=80',
        returnDropMode: 'same_as_pickup',
        routeStops: [
          { pickupPoint: '', pickupTime: '06:00', dropPoint: '', dropTime: '18:00' },
        ],
        extraMidDrops: [],
        inclusions: ['AC Sleeper Coach Travel', 'Pure Veg Satvik Lunch', 'Pure Veg Satvik Dinner'],
        exclusions: ['Personal Shopping & Own Expenses', 'Special VIP Abhishek / Puja Samagri'],
        cancellationPolicyId: 'pol_pilgrim_easy',
        confirmationMode: 'auto',
      });
      setYatraToast(`🎉 Yatra "${publishedPkg.title}" published & visible to customers!`);
      setTimeout(() => setYatraToast(''), 4500);

      // Background sync to backend API without failing local publication if API rejects staging/local ID
      createYatraPackage(created)
        .then((res) => {
          const remotePkg = res?.data;
          if (res?.success && remotePkg?._id && remotePkg._id !== localTempId) {
            setOwnerEntityPolicyId(remotePkg._id, created.cancellationPolicyId);
            setPackages((prev) => {
              const next = prev.map((p) =>
                p._id === localTempId
                  ? {
                      ...p,
                      ...remotePkg,
                      cancellationPolicyId: created.cancellationPolicyId,
                      cancellationPolicy: created.cancellationPolicy,
                      confirmationMode: created.confirmationMode,
                    }
                  : p
              );
              saveLocalYatras(next);
              return next;
            });
          }
        })
        .catch(() => {});
    } catch (err) {
      setCreateTourError(err.message || 'Could not publish tour package.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#fff7ed', minHeight: '100%' }}>
      {/* ── Bhagwa / Saffron Orange Owner Yatra Header ────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 55%, #f97316 100%)',
        padding: '22px 20px 26px',
        color: '#ffffff',
        borderBottomLeftRadius: '26px',
        borderBottomRightRadius: '26px',
        boxShadow: '0 8px 22px rgba(234, 88, 12, 0.28)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => navigate('/owner/dashboard')}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: '18px', fontWeight: 900, margin: 0, lineHeight: 1.2 }}>
                Owner Yatra Management 🛕
              </h1>
              <p style={{ fontSize: '12px', color: '#ffedd5', margin: '3px 0 0' }}>
                {packages.length} Published Spiritual Tour Packages
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              backgroundColor: '#ffffff',
              color: '#ea580c',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 15px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            <Plus size={16} />
            <span>New Tour</span>
          </button>
        </div>
      </div>

      {/* ── Top Switcher Tabs: Tour Packages vs Manual Approval Panel ──── */}
      <div style={{ padding: '14px 16px 0' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          backgroundColor: '#e2e8f0',
          borderRadius: '14px',
          padding: '4px',
          gap: '4px',
        }}>
          <button
            type="button"
            onClick={() => setOwnerYatraTab('approvals')}
            style={{
              backgroundColor: ownerYatraTab === 'approvals' ? '#ffffff' : 'transparent',
              color: ownerYatraTab === 'approvals' ? '#b45309' : '#64748b',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 8px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            ⏳ Manual Approvals ({approvalQueue.filter((q) => q.status === 'pending_approval').length})
          </button>
          <button
            type="button"
            onClick={() => setOwnerYatraTab('tours')}
            style={{
              backgroundColor: ownerYatraTab === 'tours' ? '#ffffff' : 'transparent',
              color: ownerYatraTab === 'tours' ? '#4f46e5' : '#64748b',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 8px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🛕 Published Tours ({packages.length})
          </button>
        </div>
      </div>

      {/* ── Main Content Body ───────────────────────────────────────────── */}
      <div style={{ padding: '14px 16px 140px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {yatraToast && (
          <div style={{
            padding: '10px 14px',
            borderRadius: '12px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '12.5px',
            fontWeight: 800,
          }}>
            {yatraToast}
          </div>
        )}

        {/* ── TAB A: DEDICATED MANUAL APPROVAL REQUESTS PANEL ───────────── */}
        {ownerYatraTab === 'approvals' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              backgroundColor: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '14px',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
            }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase' }}>
                  Manual Pilgrim Booking Approvals
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  Accept / Approve or Reject customer seat requests on Manual-Mode tours.
                </div>
              </div>
              <span style={{
                backgroundColor: '#f59e0b',
                color: '#ffffff',
                borderRadius: '10px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 900,
                flexShrink: 0,
              }}>
                {approvalQueue.filter((q) => q.status === 'pending_approval').length} Pending
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'pending', label: `Pending (${approvalQueue.filter((q) => q.status === 'pending_approval').length})` },
                { id: 'confirmed', label: `Approved (${approvalQueue.filter((q) => q.status === 'confirmed').length})` },
                { id: 'rejected', label: `Rejected (${approvalQueue.filter((q) => q.status === 'rejected').length})` },
                { id: 'all', label: `All (${approvalQueue.length})` },
              ].map((af) => (
                <button
                  key={af.id}
                  type="button"
                  onClick={() => setApprovalFilter(af.id)}
                  style={{
                    borderRadius: '20px',
                    padding: '6px 11px',
                    fontSize: '11px',
                    fontWeight: 800,
                    border: approvalFilter === af.id ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                    backgroundColor: approvalFilter === af.id ? '#4f46e5' : '#ffffff',
                    color: approvalFilter === af.id ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {af.label}
                </button>
              ))}
            </div>

            {(() => {
              const list = approvalQueue.filter((q) => {
                if (approvalFilter === 'all') return true;
                if (approvalFilter === 'pending') return q.status === 'pending_approval';
                return q.status === approvalFilter;
              });
              if (list.length === 0) {
                return (
                  <div style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '18px',
                    padding: '28px 18px',
                    textAlign: 'center',
                    border: '1px solid #e2e8f0',
                  }}>
                    <CheckCircle2 size={34} color="#10b981" style={{ marginBottom: '8px' }} />
                    <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#0f172a' }}>
                      No {approvalFilter === 'pending' ? 'Pending Approval Requests' : `${approvalFilter} Requests`}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                      New customer bookings on Manual Approval Yatra packages will appear right here for instant Accept / Reject.
                    </div>
                  </div>
                );
              }
              return list.map((req) => {
                const isPendingReq = req.status === 'pending_approval';
                const isApprovedReq = req.status === 'confirmed';
                return (
                  <div
                    key={req.pnr || req._id}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      padding: '14px',
                      border: isPendingReq ? '1.5px solid #fcd34d' : '1px solid #e2e8f0',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <div>
                        <span style={{ fontSize: '10px', fontWeight: 800, color: '#4f46e5', backgroundColor: '#eef2ff', padding: '2px 7px', borderRadius: '6px' }}>
                          PNR: {req.pnr || req._id}
                        </span>
                        <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0f172a', marginTop: '4px' }}>
                          {req.title || 'Yatra Tour Booking'}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                          {req.departureCity || 'Origin'} → {req.destinationCity || 'Shrine'} • 📞 {req.contact?.phone || '9876543210'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '15px', fontWeight: 900, color: '#059669' }}>
                          ₹{Number(req.amount || 0).toLocaleString()}
                        </div>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          backgroundColor: isPendingReq ? '#fef3c7' : isApprovedReq ? '#ecfdf5' : '#fef2f2',
                          color: isPendingReq ? '#b45309' : isApprovedReq ? '#059669' : '#dc2626',
                        }}>
                          {isPendingReq ? 'Pending Approval' : isApprovedReq ? 'Approved ✓' : 'Rejected'}
                        </span>
                      </div>
                    </div>

                    <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '8px 10px', fontSize: '11.5px', color: '#334155' }}>
                      <div style={{ fontWeight: 800, color: '#4338ca', marginBottom: '3px' }}>
                        🪑 Berths: {(req.selectedSeats && req.selectedSeats.length > 0 ? req.selectedSeats.join(', ') : `${req.seatsBooked || req.passengers?.length || 1} Berth(s)`)} • {(req.mealPreference || 'veg').toUpperCase()} Meals
                      </div>
                      {(req.passengers || []).map((p, pIdx) => (
                        <div key={pIdx}>
                          • <strong>{p.name}</strong> ({p.gender || 'Pilgrim'}, {p.age || 'Adult'} yrs)
                        </div>
                      ))}
                    </div>

                    {isPendingReq && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => handleOwnerBookingDecision(req, 'approve')}
                          style={{
                            backgroundColor: '#059669',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '10px',
                            fontSize: '12.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                          }}
                        >
                          <CheckCircle2 size={15} />
                          <span>Accept & Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOwnerBookingDecision(req, 'reject')}
                          style={{
                            backgroundColor: '#fef2f2',
                            color: '#dc2626',
                            border: '1px solid #fecaca',
                            borderRadius: '10px',
                            padding: '10px',
                            fontSize: '12.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          ✕ Reject & Refund
                        </button>
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        )}

        {/* ── TAB B: PUBLISHED TOUR PACKAGES ────────────────────────────── */}
        {ownerYatraTab === 'tours' && packages.length === 0 && !loading && (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            padding: '36px 20px',
            textAlign: 'center',
            boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          }}>
            <Sparkles size={36} color="#6366f1" style={{ marginBottom: '10px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              No Yatra Packages Yet
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 16px' }}>
              Launch your first spiritual pilgrimage tour package for customers.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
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
              + Create Tour Package
            </button>
          </div>
        )}

        {ownerYatraTab === 'tours' && packages.map((pkg) => {
          const seatsLeft = pkg.totalSeats - (pkg.bookedSeats || 0);
          const revenue = (pkg.bookedSeats || 0) * pkg.pricePerPerson;
          const status = (pkg.status || 'active').toLowerCase();

          return (
            <div
              key={pkg._id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '16px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                border: '1px solid #f1f5f9',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    backgroundColor: '#e0e7ff',
                    color: '#4338ca',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    textTransform: 'uppercase',
                  }}>
                    {pkg.category === 'religious' ? '🕌 Sacred Pilgrimage' : '✨ Tour'}
                  </span>
                  <div style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a', marginTop: '6px' }}>
                    {pkg.title}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                    {pkg.destinationCity} • Departs from {pkg.departurePoint?.city}
                  </div>
                </div>

                <span style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  backgroundColor:
                    status === 'in_progress' ? '#e0f2fe' :
                    status === 'completed' ? '#f3e8ff' :
                    status === 'full' ? '#fef3c7' : '#ecfdf5',
                  color:
                    status === 'in_progress' ? '#0284c7' :
                    status === 'completed' ? '#7e22ce' :
                    status === 'full' ? '#d97706' : '#059669',
                  padding: '3px 9px',
                  borderRadius: '8px',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  {status === 'in_progress' && <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#0284c7' }} />}
                  {status === 'in_progress' ? 'On Journey' : status}
                </span>
              </div>

              {/* Stats metrics */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                padding: '10px',
                gap: '6px',
              }}>
                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>BOOKINGS</div>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#4f46e5' }}>
                    {pkg.bookedSeats || 0} / {pkg.totalSeats}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>PER PILGRIM</div>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#059669' }}>
                    ₹{pkg.pricePerPerson}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>EST. REVENUE</div>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a' }}>
                    ₹{revenue.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Schedule Info & Booking Confirmation Mode Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '12px', color: '#475569' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} color="#6366f1" />
                  <span style={{ fontWeight: 700 }}>
                    {formatTourDate(pkg.startDate)} → {formatTourDate(pkg.endDate)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleConfirmationMode(pkg)}
                  style={{
                    backgroundColor: pkg.confirmationMode === 'manual' ? '#fffbeb' : '#ecfdf5',
                    color: pkg.confirmationMode === 'manual' ? '#b45309' : '#059669',
                    border: pkg.confirmationMode === 'manual' ? '1px solid #fde68a' : '1px solid #a7f3d0',
                    borderRadius: '8px',
                    padding: '4px 9px',
                    fontSize: '10.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                  title="Tap to switch between Auto-Confirm and Manual Approval"
                >
                  {pkg.confirmationMode === 'manual' ? '⏳ Manual Approval' : '⚡ Auto-Confirm'}
                </button>
              </div>

              {/* Status Banner when completed */}
              {status === 'completed' && (
                <div style={{
                  backgroundColor: '#f5f3ff',
                  border: '1px solid #ddd6fe',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#6d28d9', fontWeight: 700 }}>
                    <CheckCircle2 size={16} color="#7c3aed" />
                    <span>Tour Completed & Revenue Transferred to Wallet</span>
                  </div>
                  <button
                    onClick={() => navigate('/wallet')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#7c3aed',
                      fontWeight: 800,
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    <span>View Wallet</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              )}

              {/* Admin-Preset Cancellation Policy Selector on Yatra Card */}
              {(() => {
                const activePol = getPolicyForEntity(pkg, true);
                return (
                  <div style={{
                    backgroundColor: '#eef2ff',
                    border: '1px solid #c7d2fe',
                    borderRadius: '10px',
                    padding: '7px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    flexWrap: 'wrap',
                  }}>
                    <ShieldCheck size={14} color="#4f46e5" />
                    <select
                      value={activePol?.id || ''}
                      onChange={(e) => {
                        const polId = e.target.value;
                        const pol = adminPolicies.find((p) => p.id === polId) || adminPolicies[0];
                        setOwnerEntityPolicyId(pkg._id, polId);
                        const next = packages.map((item) =>
                          item._id === pkg._id ? { ...item, cancellationPolicyId: polId, cancellationPolicy: pol } : item
                        );
                        setPackages(next);
                        saveLocalYatras(next);
                      }}
                      style={{
                        flex: 1,
                        minWidth: '140px',
                        padding: '4px 7px',
                        borderRadius: '7px',
                        border: '1px solid #c7d2fe',
                        backgroundColor: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 700,
                      }}
                    >
                      {adminPolicies.map((pol) => (
                        <option key={pol.id} value={pol.id}>{pol.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setPreviewPolicy(activePol)}
                      style={{
                        backgroundColor: '#ffffff',
                        color: '#4338ca',
                        border: '1px solid #c7d2fe',
                        borderRadius: '7px',
                        padding: '4px 8px',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                      }}
                    >
                      <Eye size={12} />
                      <span>View Policies</span>
                    </button>
                  </div>
                );
              })()}

              {/* Primary Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px', borderTop: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => navigate(`/yatra/${pkg._id}`)}
                    style={{
                      flex: 1,
                      backgroundColor: '#f8fafc',
                      color: '#475569',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <Eye size={13} />
                    <span>Customer View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSharePkgModal(pkg)}
                    style={{
                      backgroundColor: '#eef2ff',
                      color: '#4338ca',
                      border: '1px solid #c7d2fe',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <Share2 size={13} />
                    <span>Share</span>
                  </button>

                  <button
                    onClick={() => handleOpenManifest(pkg)}
                    style={{
                      flex: 1,
                      backgroundColor: '#eef2ff',
                      color: '#4338ca',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                    }}
                  >
                    <Users size={13} />
                    <span>Pilgrim Manifest ({pkg.bookedSeats || 0})</span>
                  </button>
                </div>

                {/* Tour Lifecycle Transition Controls */}
                {status === 'active' && (
                  <button
                    onClick={() => handleStartTour(pkg)}
                    style={{
                      width: '100%',
                      backgroundColor: '#0284c7',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '10px',
                      fontSize: '13px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <Play size={14} fill="#ffffff" />
                    <span>Start Journey / Commence Tour</span>
                  </button>
                )}

                {status === 'in_progress' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      onClick={() => handleOpenLiveControl(pkg)}
                      style={{
                        backgroundColor: '#0284c7',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '10px',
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
                      <Radio size={14} />
                      <span>GPS & Broadcast</span>
                    </button>

                    <button
                      onClick={() => handleCompleteTour(pkg)}
                      style={{
                        backgroundColor: '#059669',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '10px',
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
                      <CheckCircle2 size={14} />
                      <span>Complete & Payout</span>
                    </button>
                  </div>
                )}

                {status === 'active' && (
                  <button
                    onClick={() => handleCompleteTour(pkg)}
                    style={{
                      width: '100%',
                      backgroundColor: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      borderRadius: '10px',
                      padding: '8px',
                      fontSize: '12px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <DollarSign size={14} />
                    <span>Mark Completed & Credit Wallet</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Create New Yatra Package Modal ──────────────────────────────── */}
      {showCreateModal && (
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
            padding: '22px 20px 92px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
              border: '1px solid #fed7aa',
              borderRadius: '16px',
              padding: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '4px',
            }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#9a3412', margin: 0 }}>
                  Publish New Yatra Tour 🛕
                </h3>
                <span style={{ fontSize: '12px', color: '#c2410c', fontWeight: 600 }}>
                  Create and launch pilgrimage tour package
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    clearFlowDraft('owner_yatra');
                    setNewTour({ ...INITIAL_OWNER_YATRA_TOUR, busId: buses[0]?._id || INITIAL_OWNER_YATRA_TOUR.busId });
                  }}
                  style={{ background: '#ffffff', border: '1px solid #fed7aa', borderRadius: '8px', padding: '5px 8px', fontSize: '10.5px', fontWeight: 800, color: '#9a3412', cursor: 'pointer' }}
                >
                  Clear Draft
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  style={{ background: '#ffffff', border: '1px solid #fed7aa', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={18} color="#ea580c" />
                </button>
              </div>
            </div>

            <form onSubmit={handleCreatePackage} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {createTourError && (
                <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '8px 10px', borderRadius: '9px', fontSize: '12px', fontWeight: 700 }}>
                  {createTourError}
                </div>
              )}
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  Assigned Bus / Coach
                </label>
                <select
                  value={newTour.busId}
                  onChange={(e) => setNewTour({ ...newTour, busId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '10px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '13px',
                    marginTop: '4px',
                    backgroundColor: '#ffffff',
                    fontWeight: 600,
                  }}
                >
                  {buses.length > 0 ? (
                    buses.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.busNumber || b.registrationNumber} • {b.busName || 'AC Sleeper'} ({b.totalSeats} seats)
                      </option>
                    ))
                  ) : (
                    <option value="6a94801a81b7ce23c04f40a4">MP02TY7477 • ETR BUS AC Sleeper</option>
                  )}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  Tour Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Somnath & Dwarka Holy Corridor"
                  value={newTour.title}
                  onChange={(e) => setNewTour({ ...newTour, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '10px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '13px',
                    marginTop: '4px',
                    boxSizing: 'border-box',
                  }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Destination City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dwarka"
                    value={newTour.destinationCity}
                    onChange={(e) => setNewTour({ ...newTour, destinationCity: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Departure City
                  </label>
                  <input
                    type="text"
                    value={newTour.departureCity}
                    onChange={(e) => setNewTour({ ...newTour, departureCity: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    min={getLocalYmd(new Date())}
                    value={newTour.startDate}
                    onChange={(e) => setNewTour({ ...newTour, startDate: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    min={newTour.startDate || getLocalYmd(new Date())}
                    value={newTour.endDate}
                    onChange={(e) => setNewTour({ ...newTour, endDate: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Lower Berth Price / Pilgrim (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newTour.pricePerPerson}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setNewTour({
                        ...newTour,
                        pricePerPerson: e.target.value,
                        upperPrice: newTour.upperPrice ? newTour.upperPrice : Math.max(1, val - 200),
                      });
                    }}
                    style={{
                      width: '100%',
                      padding: '11px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Total Seats
                  </label>
                  <input
                    type="number"
                    value={newTour.totalSeats}
                    onChange={(e) => setNewTour({ ...newTour, totalSeats: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>
              </div>

              {/* Selective Upper Deck / Berth Budget Pricing Panel (Keeps Lower untouched, selective Upper presets!) */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%)',
                  border: '1.5px solid #6ee7b7',
                  borderRadius: '14px',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#065f46', textTransform: 'uppercase' }}>
                    🛏️ Upper Deck Selective Budget Fare (₹)
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 800, background: '#ffffff', color: '#059669', padding: '2px 8px', borderRadius: '99px', border: '1px solid #a7f3d0' }}>
                    Lower ₹{newTour.pricePerPerson || 0} • Upper ₹{newTour.upperPrice || newTour.pricePerPerson || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {[
                    { label: 'Save ₹100 (Upper)', val: Math.max(1, (Number(newTour.pricePerPerson) || 9500) - 100) },
                    { label: 'Budget -₹300', val: Math.max(1, (Number(newTour.pricePerPerson) || 9500) - 300) },
                    { label: 'Pilgrim ₹700 Saver', val: Math.min(Number(newTour.pricePerPerson) || 700, 700) },
                    { label: 'Same as Lower', val: Number(newTour.pricePerPerson) || 9500 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setNewTour((p) => ({ ...p, upperPrice: preset.val }))}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '99px',
                        border: Number(newTour.upperPrice) === preset.val ? '1.5px solid #059669' : '1px solid #a7f3d0',
                        backgroundColor: Number(newTour.upperPrice) === preset.val ? '#059669' : '#ffffff',
                        color: Number(newTour.upperPrice) === preset.val ? '#ffffff' : '#065f46',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {preset.label} (₹{preset.val})
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#065f46' }}>Custom Upper ₹:</span>
                  <input
                    type="number"
                    min="1"
                    value={newTour.upperPrice}
                    onChange={(e) => setNewTour((p) => ({ ...p, upperPrice: e.target.value }))}
                    style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #34d399', fontSize: '12.5px', fontWeight: 800, background: '#ffffff' }}
                  />
                </div>
              </div>

              {/* Interactive Yatra Coach Layout & Seater vs Sleeper Designer */}
              <BusLayoutPricePainter
                layoutPreset={newTour.layoutPreset || '1x2_sleeper'}
                totalSeats={newTour.totalSeats || 40}
                lowerFare={newTour.pricePerPerson || 9500}
                upperFare={newTour.upperPrice || newTour.pricePerPerson || 8800}
                seatConfiguration={newTour.seatConfiguration || []}
                busName={newTour.title || 'Yatra Coach'}
                onChange={(patch) =>
                  setNewTour((prev) => ({
                    ...prev,
                    ...(patch.layoutPreset ? { layoutPreset: patch.layoutPreset } : {}),
                    ...(patch.busType ? { coachType: patch.busType } : {}),
                    ...(patch.lowerFare ? { pricePerPerson: patch.lowerFare } : {}),
                    ...(patch.upperFare ? { upperPrice: patch.upperFare } : {}),
                    ...(patch.seatConfiguration
                      ? {
                          seatConfiguration: patch.seatConfiguration,
                          totalSeats: patch.seatConfiguration.length,
                        }
                      : {}),
                  }))
                }
              />

              {/* Instant Registered Crew Selection + ID/Password Share + Permission Switches (QR Verify / Manual Location) */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)',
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
                    👥 Assign Crew, Share Login ID/Pass & Permission Switches
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#4338ca' }}>
                    {(newTour.assignedCrew || []).length} Assigned
                  </span>
                </div>

                {/* Pick from Registered Owner Staff */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {ownerStaffPool.map((st) => {
                    const selected = (newTour.assignedCrew || []).some((c) => c.id === st.id);
                    const crewItem = (newTour.assignedCrew || []).find((c) => c.id === st.id) || st;
                    return (
                      <div
                        key={st.id}
                        style={{
                          backgroundColor: '#ffffff',
                          border: selected ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                          borderRadius: '11px',
                          padding: '9px 10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '7px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a' }}>
                              {st.name} • <span style={{ color: '#4f46e5' }}>{st.role}</span>
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#64748b' }}>
                              ID: <code>{crewItem.loginId}</code> • PIN: <code>{crewItem.pin}</code> • 📞 {st.phone || 'On File'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNewTour((prev) => ({
                                ...prev,
                                assignedCrew: selected
                                  ? prev.assignedCrew.filter((c) => c.id !== st.id)
                                  : [...(prev.assignedCrew || []), { ...st }],
                              }))
                            }
                            style={{
                              padding: '5px 10px',
                              borderRadius: '8px',
                              border: 'none',
                              backgroundColor: selected ? '#4f46e5' : '#e2e8f0',
                              color: selected ? '#ffffff' : '#334155',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            {selected ? '✓ Assigned' : '+ Assign'}
                          </button>
                        </div>

                        {selected && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px dashed #e2e8f0', alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={() =>
                                setNewTour((prev) => ({
                                  ...prev,
                                  assignedCrew: prev.assignedCrew.map((c) =>
                                    c.id === st.id ? { ...c, canVerifyQr: !c.canVerifyQr } : c
                                  ),
                                }))
                              }
                              style={{
                                padding: '4px 8px',
                                borderRadius: '99px',
                                border: '1px solid #a7f3d0',
                                backgroundColor: crewItem.canVerifyQr ? '#059669' : '#f1f5f9',
                                color: crewItem.canVerifyQr ? '#ffffff' : '#475569',
                                fontSize: '10px',
                                fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              {crewItem.canVerifyQr ? '🎫 QR Verify: ON' : '🎫 QR Verify: OFF'}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setNewTour((prev) => ({
                                  ...prev,
                                  assignedCrew: prev.assignedCrew.map((c) =>
                                    c.id === st.id ? { ...c, canSendManualLocation: !c.canSendManualLocation } : c
                                  ),
                                }))
                              }
                              style={{
                                padding: '4px 8px',
                                borderRadius: '99px',
                                border: '1px solid #bae6fd',
                                backgroundColor: crewItem.canSendManualLocation ? '#0284c7' : '#f1f5f9',
                                color: crewItem.canSendManualLocation ? '#ffffff' : '#475569',
                                fontSize: '10px',
                                fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              {crewItem.canSendManualLocation ? '📍 Manual Location: ON' : '📍 Manual Location: OFF'}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const freshPin = String(Math.floor(100000 + Math.random() * 900000));
                                setNewTour((prev) => ({
                                  ...prev,
                                  assignedCrew: prev.assignedCrew.map((c) =>
                                    c.id === st.id ? { ...c, pin: freshPin } : c
                                  ),
                                }));
                                setOwnerStaffPool((prev) =>
                                  prev.map((s) => (s.id === st.id ? { ...s, pin: freshPin } : s))
                                );
                              }}
                              style={{
                                padding: '4px 8px',
                                borderRadius: '99px',
                                border: '1px solid #fcd34d',
                                backgroundColor: '#fffbeb',
                                color: '#92400e',
                                fontSize: '10px',
                                fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              🔄 Refresh PIN
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const creds = `NightBus Staff Login\nName: ${crewItem.name} (${crewItem.role})\nID: ${crewItem.loginId}\nPIN: ${crewItem.pin}\nPermissions: QR Verify=${crewItem.canVerifyQr ? 'ON' : 'OFF'}, Manual Location=${crewItem.canSendManualLocation ? 'ON' : 'OFF'}`;
                                try { navigator.clipboard?.writeText(creds); } catch {}
                                setCopiedCrewId(st.id);
                                setTimeout(() => setCopiedCrewId(''), 2000);
                              }}
                              style={{
                                marginLeft: 'auto',
                                padding: '4px 8px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#4338ca',
                                color: '#ffffff',
                                fontSize: '10px',
                                fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              {copiedCrewId === st.id ? '✅ Copied ID/Pass!' : '📤 Share ID & Pass'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add Quick New Crew Member On The Spot */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px auto', gap: '5px', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="New crew name"
                    value={quickCrewDraft.name}
                    onChange={(e) => setQuickCrewDraft((p) => ({ ...p, name: e.target.value }))}
                    style={{ padding: '6px 8px', borderRadius: '7px', border: '1px solid #c7d2fe', fontSize: '11px', background: '#fff' }}
                  />
                  <input
                    type="tel"
                    placeholder="Mobile No."
                    value={quickCrewDraft.phone}
                    onChange={(e) => setQuickCrewDraft((p) => ({ ...p, phone: e.target.value }))}
                    style={{ padding: '6px 8px', borderRadius: '7px', border: '1px solid #c7d2fe', fontSize: '11px', background: '#fff' }}
                  />
                  <select
                    value={quickCrewDraft.role}
                    onChange={(e) => setQuickCrewDraft((p) => ({ ...p, role: e.target.value }))}
                    style={{ padding: '6px 5px', borderRadius: '7px', border: '1px solid #c7d2fe', fontSize: '10.5px', background: '#fff' }}
                  >
                    <option value="Conductor">Conductor</option>
                    <option value="Captain">Captain</option>
                    <option value="Cleaner">Cleaner</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!quickCrewDraft.name.trim()) return;
                      const createdCrew = {
                        id: `st_${Date.now()}`,
                        name: quickCrewDraft.name.trim(),
                        phone: quickCrewDraft.phone.trim() || 'Pending',
                        role: quickCrewDraft.role,
                        loginId: `NB-${(quickCrewDraft.phone.trim() || String(Date.now())).slice(-6)}`,
                        pin: String(Math.floor(100000 + Math.random() * 900000)),
                        canVerifyQr: quickCrewDraft.role === 'Conductor',
                        canSendManualLocation: true,
                      };
                      setOwnerStaffPool((p) => [createdCrew, ...p]);
                      setNewTour((p) => ({ ...p, assignedCrew: [createdCrew, ...(p.assignedCrew || [])] }));
                      setQuickCrewDraft({ name: '', phone: '', role: 'Conductor' });
                    }}
                    style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '7px', padding: '7px 9px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Smart Yatra Corridor Pickup Points + Return Drop Mode (Same as Pickup vs Custom Drop) */}
              <div style={{
                backgroundColor: '#f8fafc',
                border: '1.5px solid #e2e8f0',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 900, color: '#0f172a', textTransform: 'uppercase' }}>
                      📍 Corridor Pickup Stops → Single Shrine Drop & Return
                    </div>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#475569' }}>
                      e.g. Jabalpur → Sihora → Bahoriband → Katni → Main Yatra Destination ({newTour.destinationCity || 'Somnath / Shrine'})
                    </div>
                  </div>
                </div>

                {/* Toggle: Return Drop Mode */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  {[
                    { id: 'same_as_pickup', label: '🔁 Drop Same As Pickup Points', sub: 'जहाँ से उठाया वहीं वापस उतारेंगे' },
                    { id: 'custom', label: '📍 Custom Drop Stops', sub: 'Enter separate drop points' },
                  ].map((mode) => {
                    const active = newTour.returnDropMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setNewTour((p) => ({ ...p, returnDropMode: mode.id }))}
                        style={{
                          padding: '7px 8px',
                          borderRadius: '9px',
                          border: active ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                          backgroundColor: active ? '#eef2ff' : '#ffffff',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: '11px', fontWeight: 900, color: active ? '#312e81' : '#0f172a' }}>{mode.label}</div>
                        <div style={{ fontSize: '9.5px', color: '#64748b' }}>{mode.sub}</div>
                      </button>
                    );
                  })}
                </div>

                {(newTour.routeStops || []).map((stop, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '12px',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 900, color: '#4338ca' }}>
                        Pickup Stop #{idx + 1} {newTour.returnDropMode === 'same_as_pickup' && stop.pickupPoint?.trim() ? `• Auto Return Drop ✓` : ''}
                      </span>
                      {(newTour.routeStops || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewTour((prev) => ({
                              ...prev,
                              routeStops: prev.routeStops.filter((_, sIdx) => sIdx !== idx),
                            }))
                          }
                          style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '6px', padding: '3px 7px', fontSize: '10px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                        >
                          <Trash2 size={11} /> Remove
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '8px' }}>
                      <div>
                        <label style={{ fontSize: '10px', fontWeight: 800, color: '#059669' }}>
                          Pickup City / Point
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Jabalpur / Sihora / Katni"
                          value={stop.pickupPoint}
                          onChange={(e) =>
                            setNewTour((prev) => ({
                              ...prev,
                              routeStops: prev.routeStops.map((s, sIdx) => (sIdx === idx ? { ...s, pickupPoint: e.target.value } : s)),
                            }))
                          }
                          style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #a7f3d0', fontSize: '12px', marginTop: '2px', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '10px', fontWeight: 800, color: '#059669' }}>
                          Est. Pickup Time
                        </label>
                        <input
                          type="time"
                          value={stop.pickupTime}
                          onChange={(e) =>
                            setNewTour((prev) => ({
                              ...prev,
                              routeStops: prev.routeStops.map((s, sIdx) => (sIdx === idx ? { ...s, pickupTime: e.target.value } : s)),
                            }))
                          }
                          style={{ width: '100%', padding: '7px 8px', borderRadius: '8px', border: '1px solid #a7f3d0', fontSize: '12px', marginTop: '2px', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>

                    {newTour.returnDropMode === 'custom' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '8px' }}>
                        <div>
                          <label style={{ fontSize: '10px', fontWeight: 800, color: '#dc2626' }}>
                            Custom Drop Point
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Mahakal Corridor Gate"
                            value={stop.dropPoint}
                            onChange={(e) =>
                              setNewTour((prev) => ({
                                ...prev,
                                routeStops: prev.routeStops.map((s, sIdx) => (sIdx === idx ? { ...s, dropPoint: e.target.value } : s)),
                              }))
                            }
                            style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #fecaca', fontSize: '12px', marginTop: '2px', boxSizing: 'border-box' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '10px', fontWeight: 800, color: '#dc2626' }}>
                            Est. Drop Time
                          </label>
                          <input
                            type="time"
                            value={stop.dropTime}
                            onChange={(e) =>
                              setNewTour((prev) => ({
                                ...prev,
                                routeStops: prev.routeStops.map((s, sIdx) => (sIdx === idx ? { ...s, dropTime: e.target.value } : s)),
                              }))
                            }
                            style={{ width: '100%', padding: '7px 8px', borderRadius: '8px', border: '1px solid #fecaca', fontSize: '12px', marginTop: '2px', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setNewTour((prev) => ({
                      ...prev,
                      routeStops: [
                        ...(prev.routeStops || []),
                        { pickupPoint: '', pickupTime: '08:00', dropPoint: '', dropTime: '20:00' },
                      ],
                    }))
                  }
                  style={{
                    backgroundColor: '#eef2ff',
                    color: '#4338ca',
                    border: '1.5px dashed #818cf8',
                    borderRadius: '10px',
                    padding: '8px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Plus size={14} /> + Add Next Pickup Stop Along Route
                </button>

                {/* Optional Extra Mid-Route Drop Option */}
                <div style={{ background: '#ffffff', border: '1px dashed #cbd5e1', borderRadius: '10px', padding: '8px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>
                    Optional: Add Extra Mid-Route Drop Stop (e.g. Damoh Highway Drop)
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      placeholder="Optional extra drop point..."
                      value={extraDropText}
                      onChange={(e) => setExtraDropText(e.target.value)}
                      style={{ flex: 1, padding: '6px 8px', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const v = extraDropText.trim();
                        if (!v) return;
                        setNewTour((p) => ({ ...p, extraMidDrops: [...(p.extraMidDrops || []), v] }));
                        setExtraDropText('');
                      }}
                      style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: '7px', padding: '0 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      + Drop
                    </button>
                  </div>
                  {(newTour.extraMidDrops || []).length > 0 && (
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginTop: '6px' }}>
                      {newTour.extraMidDrops.map((d, i) => (
                        <span key={i} style={{ background: '#fef3c7', color: '#92400e', fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          {d}
                          <button
                            type="button"
                            onClick={() => setNewTour((p) => ({ ...p, extraMidDrops: p.extraMidDrops.filter((_, idx) => idx !== i) }))}
                            style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 900, cursor: 'pointer', padding: 0 }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Selective Inclusions & Exclusions Builder (With Toggle + Instant Remove ×) */}
              <div style={{
                backgroundColor: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 900, color: '#065f46', textTransform: 'uppercase', marginBottom: '4px' }}>
                    ✅ What Package Includes (Tap to Add / Click × to Exclude)
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '7px' }}>
                    {YATRA_INCLUSION_PRESETS.map((item) => {
                      const active = (newTour.inclusions || []).includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() =>
                            setNewTour((prev) => ({
                              ...prev,
                              inclusions: active
                                ? prev.inclusions.filter((x) => x !== item)
                                : [...(prev.inclusions || []), item],
                            }))
                          }
                          style={{
                            padding: '4px 9px',
                            borderRadius: '99px',
                            border: active ? '1.5px solid #059669' : '1px solid #cbd5e1',
                            backgroundColor: active ? '#059669' : '#ffffff',
                            color: active ? '#ffffff' : '#334155',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {active ? '✓ ' : '+ '}{item}
                        </button>
                      );
                    })}
                  </div>
                  {(newTour.inclusions || []).length > 0 && (
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      {newTour.inclusions.map((inc) => (
                        <span key={inc} style={{ background: '#dcfce7', color: '#065f46', fontSize: '10.5px', fontWeight: 800, padding: '3px 8px', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          {inc}
                          <button
                            type="button"
                            aria-label={`Remove ${inc}`}
                            onClick={() => setNewTour((prev) => ({ ...prev, inclusions: prev.inclusions.filter((x) => x !== inc) }))}
                            style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 900, cursor: 'pointer', padding: 0, fontSize: '12px' }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      placeholder="Add custom included service (e.g. Evening Tea & Kachori)..."
                      value={customInclusionText}
                      onChange={(e) => setCustomInclusionText(e.target.value)}
                      style={{ flex: 1, padding: '6px 8px', borderRadius: '7px', border: '1px solid #86efac', fontSize: '11.5px', background: '#fff' }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const v = customInclusionText.trim();
                        if (!v) return;
                        setNewTour((p) => ({ ...p, inclusions: p.inclusions.includes(v) ? p.inclusions : [...p.inclusions, v] }));
                        setCustomInclusionText('');
                      }}
                      style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: '7px', padding: '0 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      + Include
                    </button>
                  </div>
                </div>

                <div style={{ borderTop: '1px dashed #86efac', paddingTop: '9px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 900, color: '#991b1b', textTransform: 'uppercase', marginBottom: '4px' }}>
                    ❌ Excluded (Customer Pays Extra — Tap or Remove ×)
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '7px' }}>
                    {YATRA_EXCLUSION_PRESETS.map((item) => {
                      const active = (newTour.exclusions || []).includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() =>
                            setNewTour((prev) => ({
                              ...prev,
                              exclusions: active
                                ? prev.exclusions.filter((x) => x !== item)
                                : [...(prev.exclusions || []), item],
                            }))
                          }
                          style={{
                            padding: '4px 9px',
                            borderRadius: '99px',
                            border: active ? '1.5px solid #dc2626' : '1px solid #cbd5e1',
                            backgroundColor: active ? '#dc2626' : '#ffffff',
                            color: active ? '#ffffff' : '#334155',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {active ? '✕ ' : '+ '}{item}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      placeholder="Add custom exclusion (e.g. Temple VIP Pass)..."
                      value={customExclusionText}
                      onChange={(e) => setCustomExclusionText(e.target.value)}
                      style={{ flex: 1, padding: '6px 8px', borderRadius: '7px', border: '1px solid #fca5a5', fontSize: '11.5px', background: '#fff' }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const v = customExclusionText.trim();
                        if (!v) return;
                        setNewTour((p) => ({ ...p, exclusions: p.exclusions.includes(v) ? p.exclusions : [...p.exclusions, v] }));
                        setCustomExclusionText('');
                      }}
                      style={{ background: '#dc2626', color: '#fff', border: 'none', borderRadius: '7px', padding: '0 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      + Exclude
                    </button>
                  </div>
                </div>
              </div>

              {/* Banner Image Upload & Social Media Dimension Guidelines */}
              <div style={{
                backgroundColor: '#faf5ff',
                border: '1.5px solid #d8b4fe',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#6b21a8', textTransform: 'uppercase' }}>
                    🖼️ Yatra Share Banner (WhatsApp / Insta / FB)
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#7e22ce', background: '#f3e8ff', padding: '2px 7px', borderRadius: '6px' }}>
                    Best: 1200×630px • 150KB–500KB (Max 2MB)
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <img
                    src={newTour.bannerImage}
                    alt="Banner preview"
                    style={{ width: '96px', height: '54px', objectFit: 'cover', borderRadius: '9px', border: '1px solid #cbd5e1', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1 }}>
                    <label style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#7c3aed',
                      color: '#ffffff',
                      borderRadius: '9px',
                      padding: '7px 12px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}>
                      <ImagePlus size={14} /> Upload Proper Banner
                      <input type="file" accept="image/*" onChange={handleBannerFilePick} style={{ display: 'none' }} />
                    </label>
                    <div style={{ fontSize: '10px', color: '#6b7280', marginTop: '4px' }}>
                      {bannerInfoNote || 'JPG/WebP 16:9 banner ensures crisp WhatsApp & Instagram preview cards.'}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  Tour Summary (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Meals, hotel stays, darshan highlights..."
                  value={newTour.description}
                  onChange={(e) => setNewTour({ ...newTour, description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '12.5px',
                    marginTop: '4px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '10px 12px',
              }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Customer Booking Confirmation Mode
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setNewTour({ ...newTour, confirmationMode: 'auto' })}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '9px',
                      border: newTour.confirmationMode !== 'manual' ? '1.5px solid #059669' : '1px solid #cbd5e1',
                      backgroundColor: newTour.confirmationMode !== 'manual' ? '#ecfdf5' : '#ffffff',
                      color: newTour.confirmationMode !== 'manual' ? '#065f46' : '#475569',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    ⚡ Auto-Confirmation
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewTour({ ...newTour, confirmationMode: 'manual' })}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '9px',
                      border: newTour.confirmationMode === 'manual' ? '1.5px solid #d97706' : '1px solid #cbd5e1',
                      backgroundColor: newTour.confirmationMode === 'manual' ? '#fffbeb' : '#ffffff',
                      color: newTour.confirmationMode === 'manual' ? '#92400e' : '#475569',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    ⏳ Manual Approval
                  </button>
                </div>
              </div>

              <div style={{
                backgroundColor: '#eef2ff',
                border: '1px solid #c7d2fe',
                borderRadius: '12px',
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#3730a3', textTransform: 'uppercase' }}>
                    Cancellation Policy (Admin Presets)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const pol = adminPolicies.find((p) => p.id === newTour.cancellationPolicyId) || adminPolicies[0];
                      setPreviewPolicy(pol);
                    }}
                    style={{ background: '#ffffff', border: '1px solid #c7d2fe', color: '#4338ca', borderRadius: '6px', padding: '2px 7px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    View Policies
                  </button>
                </div>
                <select
                  value={newTour.cancellationPolicyId}
                  onChange={(e) => setNewTour({ ...newTour, cancellationPolicyId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 10px',
                    borderRadius: '9px',
                    border: '1.5px solid #c7d2fe',
                    backgroundColor: '#ffffff',
                    fontSize: '12.5px',
                    fontWeight: 700,
                  }}
                >
                  {adminPolicies.map((pol) => (
                    <option key={pol.id} value={pol.id}>
                      {pol.name} ({pol.slabs?.length || 0} rules)
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                style={{
                  marginTop: '10px',
                  background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                  color: '#ffffff',
                  padding: '14px',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 800,
                  cursor: actionLoading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
                }}
              >
                {actionLoading ? 'Publishing Tour...' : 'Publish Yatra Tour Package'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Pilgrim Manifest & Boarding Check-in Modal ───────────────────── */}
      {selectedManifestPkg && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '20px',
            width: '100%',
            maxWidth: '410px',
            maxHeight: '84vh',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                  Pilgrim Manifest & Boarding
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {selectedManifestPkg.title}
                </span>
              </div>
              <button
                onClick={() => setSelectedManifestPkg(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} color="#64748b" />
              </button>
            </div>

            {manifestLoading ? (
              <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                Fetching confirmed pilgrim bookings...
              </div>
            ) : manifestBookings.length === 0 ? (
              <div style={{ padding: '30px', textAlign: 'center', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '14px' }}>
                <Users size={32} color="#cbd5e1" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#1e293b' }}>No Bookings Yet</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  Seats will appear here as soon as pilgrims book online.
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {manifestBookings.map((b) => {
                  const feedback = manifestFeedback[b._id];
                  const isBoarded = b.isBoarded;

                  return (
                    <div
                      key={b._id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '14px',
                        backgroundColor: '#f8fafc',
                        border: '1.5px solid #e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
                            {b.customerId?.name || b.passengers?.[0]?.name || 'Pilgrim Family'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            Phone: {b.customerId?.phone || '9876543210'} • {b.seatsBooked || b.passengers?.length || 1} Seat(s)
                          </div>
                        </div>

                        <span style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          backgroundColor: isBoarded ? '#ecfdf5' : '#fef3c7',
                          color: isBoarded ? '#059669' : '#d97706',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          textTransform: 'uppercase',
                        }}>
                          {isBoarded ? '✓ Boarded' : 'Pending Boarding'}
                        </span>
                      </div>

                      {/* Passengers details */}
                      <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', padding: '8px', fontSize: '11px', color: '#475569' }}>
                        {Array.isArray(b.selectedSeats) && b.selectedSeats.length > 0 && (
                          <div style={{ color: '#4338ca', fontWeight: 800, marginBottom: '4px' }}>
                            🪑 Berths: {b.selectedSeats.join(', ')}
                          </div>
                        )}
                        {b.passengers?.map((p, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                            <span style={{ fontWeight: 700 }}>{p.name} ({p.gender}, {p.age}y)</span>
                            <span style={{ color: '#059669', fontWeight: 600 }}>{b.mealPreference || 'Pure Veg'}</span>
                          </div>
                        ))}
                      </div>

                      {b.status === 'pending_approval' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '4px' }}>
                          <button
                            type="button"
                            onClick={() => handleOwnerBookingDecision(b, 'approve')}
                            style={{ backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '7px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                          >
                            ✓ Approve Pilgrim
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOwnerBookingDecision(b, 'reject')}
                            style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', padding: '7px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                          >
                            ✕ Reject Request
                          </button>
                        </div>
                      )}

                      {/* OTP Verification Row */}
                      {!isBoarded ? (
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px' }}>
                          <input
                            type="text"
                            placeholder="6-digit OTP"
                            value={otpInputs[b._id] !== undefined ? otpInputs[b._id] : (b.boardingOtp || '')}
                            onChange={(e) => setOtpInputs({ ...otpInputs, [b._id]: e.target.value })}
                            style={{
                              width: '100px',
                              padding: '7px 8px',
                              borderRadius: '8px',
                              border: '1px solid #cbd5e1',
                              fontSize: '13px',
                              fontWeight: 800,
                              letterSpacing: '1px',
                              textAlign: 'center',
                            }}
                          />
                          <button
                            onClick={() => handleVerifyBoarding(b)}
                            disabled={actionLoading}
                            style={{
                              flex: 1,
                              backgroundColor: '#059669',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '8px',
                              padding: '8px 12px',
                              fontSize: '12px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                            }}
                          >
                            <ShieldCheck size={14} />
                            <span>Verify & Check-In</span>
                          </button>
                        </div>
                      ) : (
                        <div style={{ fontSize: '11px', color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Check size={14} />
                          <span>Boarded on {new Date(b.boardedAt || Date.now()).toLocaleTimeString()}</span>
                        </div>
                      )}

                      {feedback && (
                        <div style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: feedback.type === 'success' ? '#059669' : '#dc2626',
                        }}>
                          {feedback.text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => setSelectedManifestPkg(null)}
              style={{
                marginTop: '6px',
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
              Close Manifest
            </button>
          </div>
        </div>
      )}

      {/* ── Live Tour GPS Control & Pilgrim Broadcast Modal ──────────────── */}
      {liveControlPkg && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '22px 20px',
            width: '100%',
            maxWidth: '410px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                  Live GPS & Pilgrim Broadcast 🛰️
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {liveControlPkg.title}
                </span>
              </div>
              <button
                onClick={() => setLiveControlPkg(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} color="#64748b" />
              </button>
            </div>

            <form onSubmit={handleBroadcastGPS} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  Current Landmark / Milestone
                </label>
                <input
                  type="text"
                  placeholder="e.g. Crossing Dewas Bypass"
                  value={gpsData.currentCity}
                  onChange={(e) => setGpsData({ ...gpsData, currentCity: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '13px',
                    marginTop: '4px',
                    boxSizing: 'border-box',
                  }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Next Darshan / Halt
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mahakal Temple"
                    value={gpsData.nextStop}
                    onChange={(e) => setGpsData({ ...gpsData, nextStop: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    ETA / Time
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 35 mins"
                    value={gpsData.eta}
                    onChange={(e) => setGpsData({ ...gpsData, eta: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '13px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                  Tour Announcement to Pilgrims
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Pilgrims note: We halt at Highway Grand Dhaba for 30 mins Satvik breakfast."
                  value={gpsData.announcement}
                  onChange={(e) => setGpsData({ ...gpsData, announcement: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '13px',
                    marginTop: '4px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                style={{
                  marginTop: '6px',
                  backgroundColor: '#0284c7',
                  color: '#ffffff',
                  padding: '13px',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 800,
                  cursor: actionLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Send size={15} />
                <span>{actionLoading ? 'Broadcasting...' : 'Broadcast GPS & Announcement'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Tour Completed & Wallet Payout Modal ──────────────────────────── */}
      {payoutResult && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '24px 20px',
            width: '100%',
            maxWidth: '380px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#ecfdf5',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px',
            }}>
              <CheckCircle2 size={36} color="#059669" />
            </div>

            <h3 style={{ fontSize: '19px', fontWeight: 900, color: '#0f172a', margin: '0 0 4px' }}>
              Tour Completed! 🎉
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 16px' }}>
              Revenue has been credited into your Bus Owner Wallet.
            </p>

            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '14px',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginBottom: '18px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Gross Pilgrim Revenue:</span>
                <span style={{ fontWeight: 800, color: '#0f172a' }}>₹{payoutResult.totalRevenue?.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Platform Fee (10%):</span>
                <span style={{ fontWeight: 800, color: '#dc2626' }}>- ₹{payoutResult.platformFee?.toLocaleString()}</span>
              </div>
              <div style={{ height: '1px', backgroundColor: '#e2e8f0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px' }}>
                <span style={{ fontWeight: 800, color: '#059669' }}>Net Owner Payout:</span>
                <span style={{ fontWeight: 900, color: '#059669' }}>₹{payoutResult.ownerPayout?.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setPayoutResult(null);
                navigate('/wallet');
              }}
              style={{
                width: '100%',
                backgroundColor: '#4f46e5',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '13px',
                fontSize: '14px',
                fontWeight: 800,
                cursor: 'pointer',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Wallet size={16} />
              <span>Go to Wallet & Withdraw</span>
            </button>

            <button
              onClick={() => setPayoutResult(null)}
              style={{
                width: '100%',
                backgroundColor: '#f1f5f9',
                color: '#475569',
                border: 'none',
                borderRadius: '12px',
                padding: '10px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {previewPolicy && (
        <PolicyDetailsModal policy={previewPolicy} onClose={() => setPreviewPolicy(null)} titlePrefix="Admin Preset Policy" />
      )}

      {sharePkgModal && (
        <YatraShareModal pkg={sharePkgModal} onClose={() => setSharePkgModal(null)} />
      )}
    </div>
  );
};

export default OwnerYatraScreen;
