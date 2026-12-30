// ==================== src/screens/customer/YatraDetailsScreen.jsx (100% AUTHENTIC MOBILE APP REPLICA) ====================
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getYatraPackageDetails, bookYatraPackage } from '../../services/yatraService';
import { createRazorpayOrder } from '../../services/bookingService';
import { hasLiveBackendToken } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { RAZORPAY_KEY_ID } from '../../config';
import { addYatraBooking } from '../../store/slices/bookingSlice';
import { clearFlowDraft, loadFlowDraft, saveFlowDraft } from '../../utils/draftFlowStore';
import { getPolicyForEntity } from '../../utils/cancellationPolicies';
import CancellationPolicyHighlightCard from '../../components/CancellationPolicyCard';
import YatraShareModal from '../../components/YatraShareModal';
import { getYatraBookingWindowInfo, formatTourDate } from '../../utils/tripLifecycle';
import LuxuryCoachSeatMap, { buildCoachSeats } from '../../components/LuxuryCoachSeatMap';
import BusSwitchRatingWidget from '../../components/BusSwitchRatingWidget';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, 
  Share2, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Utensils, 
  Bus, 
  CreditCard, 
  Wallet, 
  X, 
  Plus, 
  Trash2, 
  Info,
  Check,
  Star,
  FileText
} from 'lucide-react';

const getFutureDateIso = (daysAhead = 5) =>
  new Date(Date.now() + 86400000 * daysAhead).toISOString().split('T')[0];

const SEEDED_PACKAGES = {
  yatra_01: {
    _id: 'yatra_01',
    title: 'Char Dham Deluxe Pilgrimage',
    category: 'religious',
    destinationCity: 'Badrinath & Kedarnath',
    departurePoint: { city: 'Haridwar', time: '06:00 AM', location: 'Haridwar Railway Station Gateway' },
    startDate: getFutureDateIso(5),
    endDate: getFutureDateIso(15),
    pricePerPerson: 18999,
    totalSeats: 40,
    bookedSeats: 16,
    coachType: 'Multi-Axle Volvo Sleeper 2+1',
    images: [
      'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80'
    ],
    highlights: ['VIP Darshan Assist', 'AC Sleeper Coach', 'Helicopter Option', 'Pure Veg Meals', 'Tour Doctor on Board'],
    confirmationMode: 'auto',
    inclusions: [
      'Dedicated AC Sleeper Berths for entire trip',
      'Clean hotel & deluxe camp stays on twin/triple sharing',
      'All 3 daily Satvik meals (Pure Veg & Jain options)',
      'VIP Darshan priority coordination at shrines',
      'Medical first-aid & oxygen cylinder onboard',
    ],
    exclusions: [
      'Personal puja rituals & dakshina fees',
      'Pony or Palki porter charges on trek',
      'Personal laundry or extra snacks',
    ],
    itinerary: [
      { day: 1, title: 'Haridwar to Barkot', desc: 'Reporting at Haridwar ISBT by 06:00 AM. Scenic mountain transfer to Barkot via Mussoorie.' },
      { day: 2, title: 'Yamunotri Holy Darshan', desc: 'Early morning trek to Yamunotri shrine, holy bath in Surya Kund, and return to Barkot.' },
      { day: 3, title: 'Barkot to Uttarkashi', desc: 'Transfer to Uttarkashi. Evening Aarti at ancient Kashi Vishwanath temple.' },
      { day: 4, title: 'Gangotri Holy Pilgrimage', desc: 'Sacred drive along Bhagirathi river to Gangotri temple. Return to Uttarkashi for rest.' },
      { day: 5, title: 'Kedarnath Base Camp Transfer', desc: 'Drive to Guptkashi/Sonprayag. Health screening and prep for Kedarnath trek.' },
      { day: 6, title: 'Kedarnath Dham Darshan', desc: 'Trek or chopper to Kedarnath shrine. Evening attendance at divine Kedarnath Aarti.' },
      { day: 7, title: 'Badrinath Holy Shrine & Return', desc: 'Darshan at Badrinath temple, Mana village border visit, and scenic return descent to Haridwar.' },
    ],
    mealPlan: {
      type: '100% Satvik Pure Veg',
      breakfast: 'Poha, Idli, Tea, Fruits & Milk',
      lunch: 'Dal, Paneer, Sabzi, Roti, Rice & Sweet',
      dinner: 'Light Khichdi, Dal Tadka, Seasonal Veggies & Halwa',
      jainOption: 'Strict no-onion, no-garlic, root-free meals available on prior request.',
    },
  },
  yatra_02: {
    _id: 'yatra_02',
    title: 'Jyotirlinga Darshan Corridor',
    category: 'religious',
    destinationCity: 'Ujjain & Omkareshwar',
    departurePoint: { city: 'Indore', time: '07:30 AM', location: 'Vijay Nagar Bus Terminal' },
    startDate: getFutureDateIso(8),
    endDate: getFutureDateIso(12),
    pricePerPerson: 8999,
    totalSeats: 40,
    bookedSeats: 18,
    coachType: 'Multi-Axle Volvo Sleeper 2+1',
    images: [
      'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=800&auto=format&fit=crop&q=80',
    ],
    highlights: ['Bhasma Aarti Access', 'Night Sleeper Berths', 'Temple Transfers', 'Jain Food Available'],
    confirmationMode: 'auto',
    inclusions: [
      'Overnight AC sleeper coach transport',
      'Assisted Bhasma Aarti queue entry pass',
      'Narmada River VIP Ghat boat cruise',
      'All Pure Veg Meals & Fresh refreshments',
    ],
    exclusions: ['Special VIP Abhishek pooja material tickets'],
    itinerary: [
      { day: 1, title: 'Indore to Ujjain & Mahakal Darshan', desc: 'Morning departure to Ujjain. Mahakaleshwar Jyotirlinga darshan & Mahakal Lok corridor tour.' },
      { day: 2, title: 'Early Morning Bhasma Aarti', desc: '03:30 AM sacred Bhasma Aarti at Mahakal. Transfer to Omkareshwar island.' },
      { day: 3, title: 'Omkareshwar & Mamleshwar Darshan', desc: 'Narmada river Parikrama, Omkareshwar darshan, and night return to Indore.' },
    ],
    mealPlan: {
      type: '100% Pure Satvik',
      breakfast: 'Poha, Jalebi & Masala Tea',
      lunch: 'Dal Bafla, Ladoos & Ghee rice',
      dinner: 'Khichdi, Kadhi & Rotis',
      jainOption: 'Jain food available across all stops.',
    },
  },
};

const buildYatraSeatMap = (pkg) => {
  const hasCustomCfg = Array.isArray(pkg?.seatConfiguration) && pkg.seatConfiguration.length > 0;
  const total = hasCustomCfg
    ? pkg.seatConfiguration.length
    : Math.max(20, Math.min(64, Number(pkg?.totalSeats) || 40));
  const bookedTarget = Math.min(total - 4, Number(pkg?.bookedSeats) || 0);
  const half = Math.ceil(total / 2);
  const bookedSet = new Set();
  for (let i = 0; i < bookedTarget; i++) {
    const idx = (i * 3 + 1) % total;
    const isUpper = idx >= half;
    const code = hasCustomCfg
      ? (pkg.seatConfiguration[idx]?.seatNumber || pkg.seatConfiguration[idx]?.number || `${isUpper ? 'U' : 'L'}${i + 1}`)
      : (isUpper ? `U${idx - half + 1}` : `L${idx + 1}`);
    bookedSet.add(code);
  }
  const lowerFare = Number(pkg?.pricePerPerson) || 9500;
  const upperFare = Number(pkg?.upperPrice || pkg?.deckFares?.upper || Math.max(1, lowerFare - 100));
  const built = buildCoachSeats({
    totalSeats: total,
    baseFare: lowerFare,
    busType: pkg?.busId?.busType || pkg?.coachType || 'Multi-Axle Volvo Sleeper 2+1',
    layoutPreset: pkg?.layoutPreset || '',
    seatConfiguration: hasCustomCfg ? pkg.seatConfiguration : null,
    bookedSet,
  });
  return {
    ...built,
    bookedSet,
    lower: built.lower.map((s) => ({ ...s, price: hasCustomCfg && s.price ? Number(s.price) : lowerFare, booked: s.isBooked })),
    upper: built.upper.map((s) => ({ ...s, price: hasCustomCfg && s.price ? Number(s.price) : upperFare, booked: s.isBooked })),
  };
};

const YatraDetailsScreen = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { t } = useLanguage();

  const user = useSelector((state) => state.auth.user);
  const walletBalance = useSelector((state) => state.wallet.balance);

  const yatraDraftKey = `yatra_${packageId || 'default'}`;
  const savedYatraDraft = React.useMemo(() => loadFlowDraft(yatraDraftKey, null), [yatraDraftKey]);

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(savedYatraDraft?.activeTab || 'overview'); // 'overview' | 'itinerary' | 'meals'
  const [showBookingModal, setShowBookingModal] = useState(Boolean(savedYatraDraft?.showBookingModal));
  const [showShareModal, setShowShareModal] = useState(false);
  const [appliedReferral, setAppliedReferral] = useState(() => {
    try {
      const fromUrl = new URLSearchParams(location.search).get('ref');
      if (fromUrl) {
        localStorage.setItem('nightbus_applied_referral', fromUrl);
        return fromUrl;
      }
      return localStorage.getItem('nightbus_applied_referral') || '';
    } catch {
      return '';
    }
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [selectedDeck, setSelectedDeck] = useState(savedYatraDraft?.selectedDeck || 'lower');
  const [selectedSeats, setSelectedSeats] = useState(
    Array.isArray(savedYatraDraft?.selectedSeats) ? savedYatraDraft.selectedSeats : []
  );

  // Booking Form State (preserved across step-to-step Back until Home `/` or confirmation)
  const [passengers, setPassengers] = useState(
    Array.isArray(savedYatraDraft?.passengers) && savedYatraDraft.passengers.length > 0
      ? savedYatraDraft.passengers
      : [{ name: user?.name || 'Rajesh Verma', age: '28', gender: 'male', idProofType: 'aadhar', idNumber: 'XXXX-XXXX-9012' }]
  );
  const [contactPhone, setContactPhone] = useState(savedYatraDraft?.contactPhone ?? (user?.phone || '8765432109'));
  const [mealPreference, setMealPreference] = useState(savedYatraDraft?.mealPreference || 'veg'); // 'veg' | 'jain'
  const [needAssistance, setNeedAssistance] = useState(Boolean(savedYatraDraft?.needAssistance));
  const [paymentMethod, setPaymentMethod] = useState(savedYatraDraft?.paymentMethod || 'online');

  useEffect(() => {
    if (bookingSuccess) return;
    saveFlowDraft(yatraDraftKey, {
      activeTab,
      showBookingModal,
      selectedDeck,
      selectedSeats,
      passengers,
      contactPhone,
      mealPreference,
      needAssistance,
      paymentMethod,
    });
  }, [yatraDraftKey, bookingSuccess, activeTab, showBookingModal, selectedDeck, selectedSeats, passengers, contactPhone, mealPreference, needAssistance, paymentMethod]);
  const isDevYatraWalletAllowed = typeof window !== 'undefined' && (
    import.meta.env.DEV ||
    window.location.pathname.startsWith('/dev') ||
    window.location.hostname.includes('github.io') ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );

  useEffect(() => {
    loadDetails();
  }, [packageId]);

  const loadDetails = async () => {
    setLoading(true);
    let localMatch = null;
    try {
      const raw = localStorage.getItem('nightbus_owner_yatra_packages');
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        localMatch = parsed.find((p) => p._id === packageId);
      }
    } catch {}

    const seededFallback =
      packageId === 'yatra_03'
        ? {
            ...SEEDED_PACKAGES['yatra_01'],
            _id: 'yatra_03',
            title: 'Pachmari Highland Nature Retreat',
            category: 'adventure',
            destinationCity: 'Pachmari Hill Station',
            pricePerPerson: 6499,
            totalSeats: 40,
            bookedSeats: 16,
            coachType: 'Multi-Axle Volvo Sleeper 2+1',
            confirmationMode: 'manual',
          }
        : packageId === 'yatra_04'
          ? {
              ...SEEDED_PACKAGES['yatra_02'],
              _id: 'yatra_04',
              title: 'Kashi Vishwanath & Ayodhya Ram Mandir Darshan',
              category: 'heritage',
              destinationCity: 'Varanasi & Ayodhya',
              pricePerPerson: 11499,
              totalSeats: 40,
              bookedSeats: 24,
              confirmationMode: 'manual',
            }
          : null;

    try {
      const res = await getYatraPackageDetails(packageId);
      if (res && res.success && res.data) {
        setPkg(localMatch ? { ...res.data, ...localMatch } : res.data);
      } else {
        setPkg(localMatch || seededFallback || SEEDED_PACKAGES[packageId] || SEEDED_PACKAGES['yatra_01']);
      }
    } catch {
      setPkg(localMatch || seededFallback || SEEDED_PACKAGES[packageId] || SEEDED_PACKAGES['yatra_01']);
    } finally {
      setLoading(false);
    }
  };

  const toggleYatraSeat = (seatObj) => {
    if (seatObj.booked) return;
    setSelectedSeats((prev) => {
      const exists = prev.includes(seatObj.code);
      if (exists) {
        return prev.filter((c) => c !== seatObj.code);
      }
      if (prev.length >= 6) {
        alert('Maximum 6 berths per Yatra booking');
        return prev;
      }
      const next = [...prev, seatObj.code];
      if (next.length > passengers.length) {
        setPassengers((curr) => [
          ...curr,
          { name: '', age: '', gender: 'male', idProofType: 'aadhar', idNumber: '' },
        ]);
      }
      return next;
    });
  };

  const addPassenger = () => {
    if (passengers.length >= 6) {
      alert('Maximum 6 pilgrims per booking');
      return;
    }
    setPassengers([
      ...passengers,
      { name: '', age: '', gender: 'male', idProofType: 'aadhar', idNumber: '' },
    ]);
  };

  const removePassenger = (index) => {
    if (passengers.length === 1) return;
    setPassengers(passengers.filter((_, idx) => idx !== index));
  };

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const triggerConfetti = () => {
    try {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}
  };

  const handleConfirmYatraBooking = async () => {
    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name.trim()) {
        alert(`Please enter name for Pilgrim ${i + 1}`);
        return;
      }
      if (!passengers[i].age || isNaN(passengers[i].age)) {
        alert(`Please enter valid age for Pilgrim ${i + 1}`);
        return;
      }
    }

    setBookingLoading(true);

    const seatMap = buildYatraSeatMap(pkg);
    const availablePool = [...seatMap.lower, ...seatMap.upper].filter((s) => !s.booked).map((s) => s.code);
    const finalSeats =
      selectedSeats.length >= passengers.length
        ? selectedSeats.slice(0, passengers.length)
        : [
            ...selectedSeats,
            ...availablePool.filter((c) => !selectedSeats.includes(c)),
          ].slice(0, passengers.length);

    const upperFareVal = Number(pkg?.upperPrice || pkg?.deckFares?.upper || Math.max(1, (Number(pkg?.pricePerPerson) || 9500) - 100));
    const lowerFareVal = Number(pkg?.pricePerPerson) || 9500;
    const seatMapForTotal = buildYatraSeatMap(pkg);
    const seatPriceByCode = new Map(
      [...seatMapForTotal.lower, ...seatMapForTotal.upper].map((s) => [s.code, Number(s.price || lowerFareVal)])
    );
    const totalAmount = finalSeats.reduce(
      (sum, code) => sum + (seatPriceByCode.get(code) ?? (String(code).startsWith('U') ? upperFareVal : lowerFareVal)),
      0
    );
    const pnrNumber = 'YT' + Math.floor(10000000 + Math.random() * 90000000);
    const boardingOtp = Math.floor(100000 + Math.random() * 900000).toString();

    const activePolicy = getPolicyForEntity(pkg, true);
    const confirmationMode = pkg.confirmationMode === 'manual' ? 'manual' : 'auto';
    const initialStatus = confirmationMode === 'manual' ? 'pending_approval' : 'confirmed';

    const normalizedPassengersForApi = passengers.map((p, idx) => ({
      ...p,
      name: String(p.name || '').trim(),
      age: Number(p.age) || 25,
      gender: ['male', 'female', 'other'].includes(String(p.gender || '').toLowerCase())
        ? String(p.gender).toLowerCase()
        : 'male',
      idProofType: String(p.idProofType || 'aadhar').toLowerCase() === 'aadhaar' ? 'aadhar' : String(p.idProofType || 'aadhar').toLowerCase(),
      idProofNumber: p.idProofNumber || p.idNumber || undefined,
      seatNumber: p.seatNumber || finalSeats[idx] || undefined,
    }));

    const bookingPayload = {
      _id: 'yt_' + Date.now(),
      pnr: pnrNumber,
      boardingOtp,
      isYatra: true,
      packageId: pkg._id,
      title: pkg.title,
      destinationCity: pkg.destinationCity,
      departurePoint: pkg.departurePoint,
      startDate: pkg.startDate,
      endDate: pkg.endDate,
      passengers: normalizedPassengersForApi,
      selectedSeats: finalSeats,
      seatsBooked: passengers.length,
      pilgrimsCount: passengers.length,
      contact: { phone: contactPhone },
      mealPreference,
      needAssistance,
      amount: totalAmount,
      paymentMethod,
      paymentStatus: 'paid',
      paymentId: 'pay_yatra_' + Date.now(),
      cancellationPolicyId: activePolicy.id,
      cancellationPolicy: activePolicy,
      confirmationMode,
      referredByCode: appliedReferral || undefined,
      status: initialStatus,
      createdAt: new Date().toISOString(),
    };

    const isLivePkg = hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(pkg._id || ''));

    // If online Razorpay selected
    if (paymentMethod === 'online' && typeof window !== 'undefined' && window.Razorpay) {
      try {
        let orderData = null;
        if (isLivePkg) {
          try {
            const orderRes = await createRazorpayOrder({
              amount: totalAmount,
              bookingData: {
                packageId: pkg._id,
                title: pkg.title,
                seatsRequested: passengers.length,
                seatsBooked: passengers.length,
                selectedSeats: bookingPayload.selectedSeats,
                passengers: bookingPayload.passengers,
                mealPreference,
                totalAmount,
                paymentMethod: 'razorpay',
              },
            });
            if (orderRes?.success && (orderRes.order_id || orderRes.order?.id)) {
              orderData = orderRes;
            }
          } catch (orderErr) {
            console.warn('Yatra Razorpay order creation note:', orderErr?.message);
          }
        }

        const orderId = orderData?.order_id || orderData?.order?.id;
        const options = {
          key: orderData?.razorpayKeyId || RAZORPAY_KEY_ID,
          amount: orderData?.amount || (totalAmount * 100),
          currency: orderData?.currency || 'INR',
          name: 'Night Bus',
          description: `${pkg.title} (${passengers.length} Pilgrims)`,
          image: 'https://cdn-icons-png.flaticon.com/512/3448/3448339.png',
          ...(orderId && { order_id: orderId }),
          prefill: {
            name: passengers[0].name,
            contact: contactPhone,
          },
          theme: { color: '#4f46e5' },
          handler: async function (response) {
            bookingPayload.paymentId = response.razorpay_payment_id;
            bookingPayload.razorpayPaymentId = response.razorpay_payment_id;
            bookingPayload.razorpayOrderId = response.razorpay_order_id || orderId;
            let finalBooking = bookingPayload;
            if (isLivePkg) {
              try {
                const res = await bookYatraPackage({
                  ...bookingPayload,
                  paymentMethod: 'razorpay',
                  razorpay_order_id: response.razorpay_order_id || orderId,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                if (!res?.success || !res?.data) {
                  throw new Error(res?.message || 'Booking confirmation failed on server');
                }
                finalBooking = {
                  ...bookingPayload,
                  ...res.data,
                  _id: res.data._id,
                  pnr: res.data.bookingRef || bookingPayload.pnr,
                  boardingOtp: res.data.boardingOtp || bookingPayload.boardingOtp,
                  status: res.data.status || bookingPayload.status,
                  selectedSeats: res.data.selectedSeats?.length ? res.data.selectedSeats : bookingPayload.selectedSeats,
                };
              } catch (err) {
                setBookingLoading(false);
                alert(err?.message || 'Live Yatra booking failed. Your payment could not be confirmed.');
                return;
              }
            }
            dispatch(addYatraBooking(finalBooking));
            clearFlowDraft(yatraDraftKey);
            setBookingSuccess(finalBooking);
            setShowBookingModal(false);
            setBookingLoading(false);
            triggerConfetti();
          },
          modal: {
            ondismiss: function () {
              setBookingLoading(false);
            },
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        return;
      } catch (err) {
        console.warn('Razorpay open failed:', err);
        setBookingLoading(false);
        alert(err?.message || 'Unable to launch Razorpay Online Gateway. Please check your connection and try again.');
        return;
      }
    } else if (paymentMethod === 'online' && isLivePkg) {
      setBookingLoading(false);
      alert('Razorpay Checkout SDK is still loading. Please retry in a moment.');
      return;
    }

    // Live backend checkout vs local demo fallback
    if (isLivePkg) {
      try {
        const res = await bookYatraPackage({
          ...bookingPayload,
          paymentMethod: paymentMethod === 'wallet' ? 'wallet' : 'razorpay',
        });
        if (!res?.success || !res?.data) {
          throw new Error(res?.message || 'Server rejected Yatra booking');
        }
        const finalBooking = {
          ...bookingPayload,
          ...res.data,
          _id: res.data._id,
          pnr: res.data.bookingRef || bookingPayload.pnr,
          boardingOtp: res.data.boardingOtp || bookingPayload.boardingOtp,
          status: res.data.status || bookingPayload.status,
          selectedSeats: res.data.selectedSeats?.length ? res.data.selectedSeats : bookingPayload.selectedSeats,
        };
        dispatch(addYatraBooking(finalBooking));
        clearFlowDraft(yatraDraftKey);
        setBookingSuccess(finalBooking);
        setShowBookingModal(false);
        setBookingLoading(false);
        triggerConfetti();
      } catch (err) {
        setBookingLoading(false);
        alert(err?.message || 'Booking failed. Please check wallet balance or selected berths.');
      }
      return;
    }

    // Demo/seeded package confirmation (non-MongoDB ID)
    setTimeout(() => {
      dispatch(addYatraBooking(bookingPayload));
      clearFlowDraft(yatraDraftKey);
      setBookingSuccess(bookingPayload);
      setShowBookingModal(false);
      setBookingLoading(false);
      triggerConfetti();
    }, 600);
  };

  if (loading || !pkg) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
        Loading spiritual tour details...
      </div>
    );
  }

  // ── Success Confirmation Screen ─────────────────────────────────────────
  if (bookingSuccess) {
    return (
      <div style={{
        padding: '24px 16px',
        minHeight: '100%',
        backgroundColor: '#f9fafb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          padding: '28px 20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          width: '100%',
          maxWidth: '380px',
          textAlign: 'center',
          border: '1px solid #f1f5f9',
        }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            backgroundColor: '#ecfdf5',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
          }}>
            <CheckCircle2 size={38} color="#059669" />
          </div>

          <h1 style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
            {bookingSuccess.status === 'pending_approval'
              ? 'Yatra Request Submitted! ⏳'
              : 'Yatra Tour Confirmed! 🛕'}
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px' }}>
            {bookingSuccess.status === 'pending_approval'
              ? 'This package uses Manual Approval. The Bus Owner will review and confirm your booking shortly.'
              : 'Auto-confirmation complete! Your Yatra ticket and berths are confirmed immediately.'}
          </p>

          <div style={{
            backgroundColor: '#f8fafc',
            border: '1.5px dashed #cbd5e1',
            borderRadius: '16px',
            padding: '16px',
            textAlign: 'left',
            marginBottom: '20px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>YATRA PNR</span>
              <span style={{ fontSize: '15px', fontWeight: 900, color: '#4f46e5' }}>{bookingSuccess.pnr}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>STATUS</span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: bookingSuccess.status === 'pending_approval' ? '#b45309' : '#059669' }}>
                {bookingSuccess.status === 'pending_approval' ? 'Pending Owner Approval' : 'Auto-Confirmed'}
              </span>
            </div>
            {Array.isArray(bookingSuccess.selectedSeats) && bookingSuccess.selectedSeats.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>SELECTED BERTHS</span>
                <span style={{ fontSize: '13px', fontWeight: 900, color: '#4338ca' }}>{bookingSuccess.selectedSeats.join(', ')}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>TOUR</span>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>{bookingSuccess.title}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>PILGRIMS</span>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>{bookingSuccess.passengers.length} Pilgrim(s)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 700 }}>Total Paid</span>
              <span style={{ fontSize: '16px', fontWeight: 900, color: '#059669' }}>₹{bookingSuccess.amount}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/my-bookings', { state: { defaultTab: 'yatra' } })}
            style={{
              width: '100%',
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              padding: '14px',
              fontSize: '14px',
              fontWeight: 800,
              cursor: 'pointer',
              marginBottom: '10px',
            }}
          >
            View in My Bookings
          </button>

          <button
            onClick={() => navigate('/yatra')}
            style={{
              width: '100%',
              backgroundColor: 'transparent',
              color: '#64748b',
              border: 'none',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              padding: '8px',
            }}
          >
            Back to Yatra List
          </button>

          <BusSwitchRatingWidget
            customerName={bookingSuccess.passengers?.[0]?.name || user?.name || 'Pilgrim'}
            customerPhone={bookingSuccess.contact?.phone || user?.phone || ''}
            customerEmail={user?.email || ''}
            contextType="Yatra Tour"
            bookingRef={bookingSuccess.pnr}
            routeOrService={bookingSuccess.title}
          />
        </div>
      </div>
    );
  }

  const lowerDeckFare = Number(pkg.pricePerPerson) || 9500;
  const upperDeckFare = Number(pkg.upperPrice || pkg.deckFares?.upper || Math.max(1, lowerDeckFare - 100));
  const activeSeatMap = buildYatraSeatMap(pkg);
  const activeSeatPriceMap = new Map(
    [...activeSeatMap.lower, ...activeSeatMap.upper].map((s) => [s.code, Number(s.price || lowerDeckFare)])
  );
  const totalAmount =
    selectedSeats.length > 0
      ? selectedSeats.reduce(
          (s, code) => s + (activeSeatPriceMap.get(code) ?? (String(code).startsWith('U') ? upperDeckFare : lowerDeckFare)),
          0
        )
      : lowerDeckFare * passengers.length;
  const seatsLeft = pkg.totalSeats - (pkg.bookedSeats || 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', minHeight: '100%' }}>
      
      {/* ── Native Purple Header with Back & Share ──────────────────────── */}
      <div style={{
        position: 'sticky',
        top: 0,
        backgroundColor: '#4f46e5',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: '#ffffff',
        zIndex: 40,
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => navigate('/yatra')}
            style={{
              width: '36px',
              height: '36px',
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
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '16px', fontWeight: 900, margin: 0, color: '#ffffff' }}>
              Tour Details
            </h1>
            <p style={{ fontSize: '11px', color: '#c7d2fe', margin: '2px 0 0' }}>
              {pkg.destinationCity}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowShareModal(true)}
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.18)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '12px',
            padding: '8px 11px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            color: '#ffffff',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <Share2 size={15} />
          <span>Share</span>
        </button>
      </div>

      {/* ── Hero Image with Overlay ─────────────────────────────────────── */}
      <div style={{ position: 'relative', height: '210px', width: '100%', overflow: 'hidden' }}>
        <img
          src={pkg.images?.[0] || 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800&auto=format&fit=crop&q=80'}
          alt={pkg.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.8) 100%)',
        }} />

        <div style={{ position: 'absolute', bottom: '16px', left: '16px', right: '16px' }}>
          <span style={{
            backgroundColor: '#4f46e5',
            color: '#ffffff',
            padding: '3px 8px',
            borderRadius: '6px',
            fontSize: '10px',
            fontWeight: 800,
            textTransform: 'uppercase',
          }}>
            {pkg.category === 'religious' ? '🕌 Sacred Pilgrimage' : '✨ Special Tour'}
          </span>
          <h2 style={{ color: '#ffffff', fontSize: '19px', fontWeight: 900, margin: '6px 0 2px' }}>
            {pkg.title}
          </h2>
          <div style={{ color: '#cbd5e1', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{pkg.destinationCity}</span>
            <span>•</span>
            <span>{seatsLeft} Berths Left</span>
          </div>
        </div>
      </div>

      {/* ── Segmented Navigation Tabs ───────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        backgroundColor: '#ffffff',
        padding: '6px 16px',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: '64px',
        zIndex: 30,
      }}>
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'itinerary', label: 'Itinerary' },
          { key: 'meals', label: 'Meals & Stay' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '10px 4px',
              border: 'none',
              background: 'transparent',
              fontSize: '13px',
              fontWeight: 800,
              color: activeTab === tab.key ? '#4f46e5' : '#64748b',
              borderBottom: activeTab === tab.key ? '2.5px solid #4f46e5' : '2.5px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab Content Area ────────────────────────────────────────────── */}
      <div style={{ padding: '16px 16px 120px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <>
            {appliedReferral && (
              <div style={{
                background: 'linear-gradient(135deg, #ecfdf5 0%, #eef2ff 100%)',
                border: '1.5px solid #6ee7b7',
                borderRadius: '14px',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#065f46' }}>
                  🎁 Referral Link Applied: <code>{appliedReferral}</code> • Direct group booking & ₹200 referrer cashback active!
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedReferral('');
                    try { localStorage.removeItem('nightbus_applied_referral'); } catch {}
                  }}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Clear
                </button>
              </div>
            )}

            {/* Quick Summary Card */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              border: '1px solid #f1f5f9',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Calendar size={18} color="#6366f1" />
                  <div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Dates</div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>
                      {formatTourDate(pkg.startDate)}{pkg.endDate ? ` → ${formatTourDate(pkg.endDate)}` : ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Clock size={18} color="#f59e0b" />
                  <div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>{t('yatra.departure', 'Departure')}</div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{pkg.departurePoint?.time || '06:00 AM'}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <MapPin size={18} color="#ef4444" />
                  <div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>{t('yatra.pickupPoints', 'Boarding Point')}</div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{pkg.departurePoint?.city}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Bus size={18} color="#10b981" />
                  <div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Coach Type</div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>AC Sleeper 2+1</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Confirmation Mode Indicator Card (Auto-Confirm vs Manual Approval) */}
            <div style={{
              backgroundColor: pkg.confirmationMode === 'manual' ? '#fffbeb' : '#ecfdf5',
              border: pkg.confirmationMode === 'manual' ? '1.5px solid #fde68a' : '1.5px solid #a7f3d0',
              borderRadius: '14px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}>
              <div>
                <div style={{
                  fontSize: '12px',
                  fontWeight: 900,
                  color: pkg.confirmationMode === 'manual' ? '#92400e' : '#065f46',
                }}>
                  {pkg.confirmationMode === 'manual'
                    ? '⏳ Manual Owner Approval Mode'
                    : '⚡ Instant Auto-Confirmation Mode'}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: pkg.confirmationMode === 'manual' ? '#b45309' : '#047857',
                  marginTop: '2px',
                }}>
                  {pkg.confirmationMode === 'manual'
                    ? 'After reservation, your request goes to the Tour Owner for manual seat approval.'
                    : 'Your seats and Yatra PNR confirm immediately upon completing reservation.'}
                </div>
              </div>
            </div>

            {/* Interactive 40-Berth Top-Class Coach Seat Layout (Customer Can Select Berths Here) */}
            {(() => {
              const seatMap = buildYatraSeatMap(pkg);
              return (
                <div style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '18px',
                  padding: '12px',
                  border: '1.5px solid #c7d2fe',
                  boxShadow: '0 2px 10px rgba(79,70,229,0.06)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                        🪑 {t('yatra.selectBerths', 'Select Your Yatra Coach Berths')}
                      </div>
                      <div style={{ fontSize: '11px', color: '#4f46e5', fontWeight: 700 }}>
                        {selectedSeats.length > 0
                          ? `Selected (${selectedSeats.length}): ${selectedSeats.join(', ')}`
                          : 'Tap any available berth across Lower or Upper Deck'}
                      </div>
                    </div>
                  </div>

                  <LuxuryCoachSeatMap
                    lowerSeats={seatMap.lower}
                    upperSeats={seatMap.upper}
                    activeDeck={selectedDeck}
                    onDeckChange={setSelectedDeck}
                    selectedNumbers={selectedSeats}
                    onSeatTap={toggleYatraSeat}
                    isSeaterOnly={seatMap.isSeaterOnly}
                    layoutPreset={seatMap.layoutPreset}
                    showPrices
                    coachTitle={`${pkg.coachType || 'Volvo 9600 Multi-Axle'} • ${seatMap.lower.length + seatMap.upper.length} Berths & Seats`}
                  />
                </div>
              );
            })()}

            {/* Highlighted Cancellation Policy Before Booking */}
            <CancellationPolicyHighlightCard policy={getPolicyForEntity(pkg, true)} />

            {/* Pickup & Drop Points Card */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              border: '1px solid #f1f5f9',
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
                📍 Pickup & Drop Points
              </h3>
              {pkg.description && !/^\d{6,}$/.test(String(pkg.description).trim()) && (
                <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45, margin: '0 0 10px' }}>
                  {pkg.description}
                </p>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ backgroundColor: '#ecfdf5', padding: '10px 12px', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', marginBottom: '3px' }}>
                    Pickup Boarding Points
                  </div>
                  <div style={{ color: '#047857', fontWeight: 700 }}>
                    {(pkg.pickupPoints && pkg.pickupPoints.length > 0
                      ? pkg.pickupPoints
                      : [pkg.departurePoint?.location || `${pkg.departurePoint?.city || 'Origin'} Main Stand`]
                    ).join(' • ')}
                  </div>
                </div>
                <div style={{ backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#991b1b', textTransform: 'uppercase', marginBottom: '3px' }}>
                    Drop Points
                  </div>
                  <div style={{ color: '#b91c1c', fontWeight: 700 }}>
                    {(pkg.dropPoints && pkg.dropPoints.length > 0
                      ? pkg.dropPoints
                      : [`${pkg.destinationCity || 'Destination'} Main Stand`, `${pkg.departurePoint?.city || 'Origin'} Return Point`]
                    ).join(' • ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Inclusions Card (falls back to highlights; hidden when empty so no blank card appears) */}
            {(() => {
              const inclusionItems = (Array.isArray(pkg.inclusions) && pkg.inclusions.length > 0)
                ? pkg.inclusions
                : (Array.isArray(pkg.highlights) ? pkg.highlights : []);
              if (inclusionItems.length === 0) return null;
              return (
                <div style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  border: '1px solid #f1f5f9',
                }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: '0 0 12px' }}>
                    ✓ What&apos;s Included in Package
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {inclusionItems.map((inc, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#334155' }}>
                        <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: '1px' }} />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Exclusions Card (only shown when exclusions exist) */}
            {Array.isArray(pkg.exclusions) && pkg.exclusions.length > 0 && (
              <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                border: '1px solid #f1f5f9',
              }}>
                <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', margin: '0 0 12px' }}>
                  ✕ Not Included
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {pkg.exclusions.map((exc, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                      <X size={15} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{exc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ITINERARY TAB */}
        {activeTab === 'itinerary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(pkg.itinerary || []).map((dayPlan, idx) => (
              <div key={idx} style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                borderLeft: '4px solid #4f46e5',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{
                    backgroundColor: '#e0e7ff',
                    color: '#4338ca',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 800,
                  }}>
                    Day {dayPlan.day}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                    {dayPlan.title}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '6px 0 0', lineHeight: 1.5 }}>
                  {dayPlan.desc}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* MEALS & STAY TAB */}
        {activeTab === 'meals' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{
              backgroundColor: '#ecfdf5',
              borderRadius: '16px',
              padding: '16px',
              border: '1px solid #a7f3d0',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Utensils size={18} color="#059669" />
                <span style={{ fontSize: '14px', fontWeight: 800, color: '#065f46' }}>
                  {pkg.mealPlan?.type || '100% Satvik Pure Veg Meals'}
                </span>
              </div>
              <p style={{ fontSize: '12px', color: '#047857', margin: 0 }}>
                Freshly prepared hygienic vegetarian meals served throughout the journey.
              </p>
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}>
              <h3 style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>Daily Meal Schedule</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                <div>
                  <span style={{ fontWeight: 800, color: '#4f46e5' }}>Breakfast: </span>
                  <span style={{ color: '#475569' }}>{pkg.mealPlan?.breakfast || 'Poha, Idli, Tea, Fruits'}</span>
                </div>
                <div>
                  <span style={{ fontWeight: 800, color: '#4f46e5' }}>Lunch: </span>
                  <span style={{ color: '#475569' }}>{pkg.mealPlan?.lunch || 'Dal, Seasonal Sabzi, Roti, Rice & Sweet'}</span>
                </div>
                <div>
                  <span style={{ fontWeight: 800, color: '#4f46e5' }}>Dinner: </span>
                  <span style={{ color: '#475569' }}>{pkg.mealPlan?.dinner || 'Satvik Khichdi, Veggies & Warm Milk'}</span>
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: '#fffbeb',
              borderRadius: '16px',
              padding: '14px',
              border: '1px solid #fde68a',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#92400e', marginBottom: '4px' }}>
                Jain Food Protocol
              </div>
              <div style={{ fontSize: '11px', color: '#b45309' }}>
                {pkg.mealPlan?.jainOption || 'Special Jain meal prep without onion, garlic or root crops available. Select Jain in booking.'}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── Fixed Above-BottomNav Action Bar (Never overlaps BottomNav or leaves empty gap) ── */}
      <div style={{
        position: 'absolute',
        bottom: 'calc(60px + env(safe-area-inset-bottom, 0px))',
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e5e7eb',
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 -4px 16px rgba(15,23,42,0.08)',
        zIndex: 85,
      }}>
        <div>
          <div style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
            {selectedSeats.length > 0 ? `Selected (${selectedSeats.length} Berth${selectedSeats.length > 1 ? 's' : ''})` : 'Price Per Pilgrim'}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 900, color: '#059669', lineHeight: 1.15 }}>
            ₹{(selectedSeats.length > 0 ? totalAmount : pkg.pricePerPerson)?.toLocaleString()}
          </div>
        </div>

        {(() => {
          const bookingWindow = getYatraBookingWindowInfo(pkg);
          return (
            <button
              type="button"
              disabled={bookingWindow.isBookingClosed}
              onClick={() => !bookingWindow.isBookingClosed && setShowBookingModal(true)}
              style={{
                backgroundColor: bookingWindow.isBookingClosed ? '#cbd5e1' : '#4f46e5',
                color: bookingWindow.isBookingClosed ? '#475569' : '#ffffff',
                border: 'none',
                borderRadius: '14px',
                padding: '14px 26px',
                fontSize: '14px',
                fontWeight: 800,
                cursor: bookingWindow.isBookingClosed ? 'not-allowed' : 'pointer',
                boxShadow: bookingWindow.isBookingClosed ? 'none' : '0 4px 12px rgba(79, 70, 229, 0.35)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Sparkles size={16} />
              <span>{bookingWindow.isBookingClosed ? t('yatra.bookingClosed', bookingWindow.statusLabel) : t('yatra.confirmBooking', 'Book Yatra Package')}</span>
            </button>
          );
        })()}
      </div>

      {/* ── Interactive Booking Sheet Modal ──────────────────────────────── */}
      {showBookingModal && (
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
            maxHeight: '85vh',
            overflowY: 'auto',
            padding: '20px 20px 92px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                  Yatra Reservation
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {pkg.title}
                </span>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} color="#64748b" />
              </button>
            </div>

            {/* Pilgrims Count Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                {t('yatra.passengersTitle', 'Pilgrim Manifest')} ({passengers.length})
              </span>
              <button
                type="button"
                onClick={addPassenger}
                style={{
                  backgroundColor: '#eef2ff',
                  color: '#4f46e5',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  fontSize: '11px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                <Plus size={13} />
                <span>{t('yatra.addPilgrim', 'Add Pilgrim')}</span>
              </button>
            </div>

            {/* Pilgrims Inputs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {passengers.map((p, idx) => (
                <div key={idx} style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '12px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#4f46e5' }}>
                      Pilgrim #{idx + 1}
                    </span>
                    {passengers.length > 1 && (
                      <button
                        onClick={() => removePassenger(idx)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Full Name (as per ID)"
                    value={p.name}
                    onChange={(e) => updatePassenger(idx, 'name', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      marginBottom: '8px',
                      boxSizing: 'border-box',
                    }}
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px' }}>
                    <input
                      type="number"
                      placeholder="Age"
                      value={p.age}
                      onChange={(e) => updatePassenger(idx, 'age', e.target.value)}
                      style={{
                        padding: '8px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                      }}
                    />

                    {/* Gender Pills */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                      {['male', 'female'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => updatePassenger(idx, 'gender', g)}
                          style={{
                            padding: '6px',
                            borderRadius: '8px',
                            border: 'none',
                            fontSize: '11px',
                            fontWeight: 800,
                            textTransform: 'capitalize',
                            backgroundColor: p.gender === g ? '#4f46e5' : '#e2e8f0',
                            color: p.gender === g ? '#ffffff' : '#475569',
                            cursor: 'pointer',
                          }}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Meal Preference Toggle */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                Satvik Meal Preference
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setMealPreference('veg')}
                  style={{
                    padding: '8px',
                    borderRadius: '10px',
                    border: mealPreference === 'veg' ? '1.5px solid #059669' : '1px solid #e2e8f0',
                    backgroundColor: mealPreference === 'veg' ? '#ecfdf5' : '#ffffff',
                    color: mealPreference === 'veg' ? '#059669' : '#64748b',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Pure Veg (Satvik)
                </button>

                <button
                  type="button"
                  onClick={() => setMealPreference('jain')}
                  style={{
                    padding: '8px',
                    borderRadius: '10px',
                    border: mealPreference === 'jain' ? '1.5px solid #059669' : '1px solid #e2e8f0',
                    backgroundColor: mealPreference === 'jain' ? '#ecfdf5' : '#ffffff',
                    color: mealPreference === 'jain' ? '#059669' : '#64748b',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Jain Food (No Roots)
                </button>
              </div>
            </div>

            {/* Top-Class 40-Berth Seat Layout & Confirmation Mode inside Modal */}
            {(() => {
              const seatMap = buildYatraSeatMap(pkg);
              return (
                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '10px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a', marginBottom: '8px' }}>
                    🪑 Berths Selected: {selectedSeats.length > 0 ? selectedSeats.join(', ') : `Auto-assign (${passengers.length})`}
                  </div>
                  <LuxuryCoachSeatMap
                    lowerSeats={seatMap.lower}
                    upperSeats={seatMap.upper}
                    activeDeck={selectedDeck}
                    onDeckChange={setSelectedDeck}
                    selectedNumbers={selectedSeats}
                    onSeatTap={toggleYatraSeat}
                    isSeaterOnly={seatMap.isSeaterOnly}
                    showPrices={false}
                    compact
                    coachTitle={`${pkg.coachType || 'Volvo Multi-Axle 1+2'} • ${seatMap.lower.length + seatMap.upper.length} Berths`}
                  />
                  <div style={{
                    marginTop: '8px',
                    fontSize: '11px',
                    fontWeight: 800,
                    color: pkg.confirmationMode === 'manual' ? '#b45309' : '#059669',
                  }}>
                    {pkg.confirmationMode === 'manual'
                      ? '⏳ Note: This tour goes for Manual Owner Approval after submit.'
                      : '⚡ Instant Auto-Confirmation: Confirmed right after booking.'}
                  </div>
                </div>
              );
            })()}

            {/* Payment Method Selector */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                {t('yatra.paymentMethod', 'Payment Method')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div
                  onClick={() => setPaymentMethod('online')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: paymentMethod === 'online' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                    backgroundColor: paymentMethod === 'online' ? '#eef2ff' : '#ffffff',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CreditCard size={18} color="#4f46e5" />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>Razorpay Online Gateway</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>UPI, Cards, NetBanking • Auto-Refund Protected</div>
                    </div>
                  </div>
                  <input type="radio" checked={paymentMethod === 'online'} readOnly style={{ accentColor: '#4f46e5' }} />
                </div>

                {isDevYatraWalletAllowed && (
                  <div
                    onClick={() => setPaymentMethod('wallet')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: paymentMethod === 'wallet' ? '1.5px solid #4f46e5' : '1px solid #e2e8f0',
                      backgroundColor: paymentMethod === 'wallet' ? '#eef2ff' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Wallet size={18} color="#4f46e5" />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>Night Bus Wallet (Dev Testing Only)</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>QA shortcut balance: ₹{walletBalance}</div>
                      </div>
                    </div>
                    <input type="radio" checked={paymentMethod === 'wallet'} readOnly style={{ accentColor: '#4f46e5' }} />
                  </div>
                )}
              </div>
            </div>

            {/* Cancellation Policy Reminder Before Payment */}
            <CancellationPolicyHighlightCard policy={getPolicyForEntity(pkg, true)} compact />

            {/* Total Summary & Confirm Button */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '10px',
              borderTop: '1px solid #e2e8f0',
            }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>{t('yatra.totalPayable', 'TOTAL AMOUNT')}</div>
                <div style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a' }}>₹{totalAmount.toLocaleString()}</div>
              </div>

              <button
                type="button"
                disabled={bookingLoading}
                onClick={handleConfirmYatraBooking}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 22px',
                  fontSize: '14px',
                  fontWeight: 800,
                  cursor: bookingLoading ? 'not-allowed' : 'pointer',
                  opacity: bookingLoading ? 0.7 : 1,
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
                }}
              >
                {bookingLoading ? 'Processing...' : t('yatra.confirmBooking', 'Pay & Reserve')}
              </button>
            </div>

          </div>
        </div>
      )}

      {showShareModal && (
        <YatraShareModal pkg={pkg} user={user} onClose={() => setShowShareModal(false)} />
      )}

    </div>
  );
};

export default YatraDetailsScreen;
