// ==================== src/screens/customer/HomeScreen.jsx (WORLD-CLASS REACT NATIVE MOBILE REPLICA) ====================
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchCriteria, setSelectedBus } from '../../store/slices/journeySlice';
import { getHomeContent } from '../../services/journeyService';
import api, { hasLiveBackendToken } from '../../services/api';
import { BASE_URL } from '../../config';
import { 
  Bus, 
  MapPin, 
  Search, 
  Bell, 
  Wallet, 
  Sparkles, 
  ArrowRight, 
  ArrowUpDown, 
  Clock, 
  X, 
  Navigation, 
  Radio, 
  QrCode, 
  MessageSquare, 
  HelpCircle, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  Award,
  Zap,
  Coffee,
  Ticket,
  Leaf,
  Megaphone,
  Droplets,
  Wind,
  Mountain,
  Heart,
  Shield,
  Globe,
  AlertTriangle,
  PhoneCall
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { NightBusHighwayStrip } from '../../components/BusRoadAnimation';
import AppWalkthroughGuide from '../../components/AppWalkthroughGuide';
import {
  DEFAULT_HERO_BANNERS,
  DEFAULT_AD_SLIDES,
  DEFAULT_GREEN_SLIDES,
  DEFAULT_HILL_STATION_SLIDES,
  DEFAULT_LOCAL_PARTNER_ADS,
  ADMIN_HOME_SLIDERS_KEY,
  HOME_SLIDERS_UPDATED_EVENT,
  loadAdminHomeSliders,
  isGreenBackendBanner,
  isHillBackendBanner,
} from '../../utils/homeContentStore';
import {
  loadLocalNotificationLog,
  NOTIFICATIONS_UPDATED_EVENT,
} from '../../services/notificationService';

const FALLBACK_DESTINATIONS = [
  {
    id: 'ujjain',
    name: 'Ujjain Mahakal',
    fare: '₹450',
    image: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=600&auto=format&fit=crop&q=80',
    tag: 'Jyotirlinga',
  },
  {
    id: 'omkareshwar',
    name: 'Omkareshwar',
    fare: '₹399',
    image: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=600&auto=format&fit=crop&q=80',
    tag: 'Island Shrine',
  },
  {
    id: 'pachmarhi',
    name: 'Pachmarhi',
    fare: '₹699',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    tag: 'Hill Station',
  },
  {
    id: 'rupnath',
    name: 'Rupnath Dham',
    fare: '₹350',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
    tag: 'Pilgrimage',
  },
  {
    id: 'amarkantak',
    name: 'Amarkantak',
    fare: '₹799',
    image: 'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=600&auto=format&fit=crop&q=80',
    tag: 'Narmada Origin',
  },
];

const DEFAULT_BANNERS = DEFAULT_HERO_BANNERS;

const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('data:') || path.startsWith('http')) return path;
  if (path.includes('/uploads/')) {
    const idx = path.indexOf('/uploads/');
    return `${BASE_URL}${path.slice(idx)}`;
  }
  if (path.startsWith('uploads/')) {
    return `${BASE_URL}/${path}`;
  }
  return path.startsWith('/') ? path : '/' + path;
};

const HomeScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, activeRole } = useSelector((state) => state.auth);
  const { language, setLanguage, t, translateSlide, currentLanguageMeta, supportedLanguages } = useLanguage();
  const [showHomeLangMenu, setShowHomeLangMenu] = useState(false);

  // Emergency 3-second Press & Hold SOS State
  const [sosHolding, setSosHolding] = useState(false);
  const [sosProgress, setSosProgress] = useState(0); // 0 to 100
  const [sosDispatched, setSosDispatched] = useState(null);
  const [sosHint, setSosHint] = useState('');
  const sosIntervalRef = useRef(null);
  const sosCompletedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (sosIntervalRef.current) clearInterval(sosIntervalRef.current);
    };
  }, []);

  const triggerSosDispatch = async () => {
    const activeTrip = activeBookings[0] || {};
    let coords = null;
    try {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        coords = await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            () => resolve(null),
            { timeout: 1500 }
          );
        });
      }
    } catch {}

    const sosPayload = {
      id: `SOS-${Date.now().toString().slice(-6)}`,
      bookingId: activeTrip._id,
      pnr: activeTrip.pnr || activeTrip.bookingRef || 'ONBOARD-SOS',
      busNumber: activeTrip.busNumber || 'MP-04-NB-1122',
      seatNumber: activeTrip.seats?.[0] || activeTrip.selectedSeats?.[0] || '',
      routeText: activeTrip.from && activeTrip.to ? `${activeTrip.from} → ${activeTrip.to}` : locationName,
      passengerName: user?.name || firstName,
      passengerPhone: user?.phone || '',
      location: coords,
      triggeredAt: new Date().toISOString(),
      status: 'dispatched_to_captain_and_owner',
    };

    try {
      const existingRaw = localStorage.getItem('nightbus_sos_alerts');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem('nightbus_sos_alerts', JSON.stringify([sosPayload, ...(Array.isArray(existing) ? existing : [])].slice(0, 20)));
      window.dispatchEvent(new CustomEvent('nightbus_sos_dispatched', { detail: sosPayload }));
    } catch {}

    if (hasLiveBackendToken()) {
      try {
        await api.post('/notifications/sos', sosPayload);
      } catch (err) {
        console.warn('SOS backend notify warning:', err?.message);
      }
    }

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate([200, 100, 200]); } catch {}
    }

    setSosDispatched(sosPayload);
    setSosHolding(false);
    setSosProgress(100);
    setSosHint('');
    showToast(t('sos.dispatchedTitle', 'SOS Alert Dispatched!'));
  };

  const handleSosPressStart = () => {
    if (sosDispatched) return;
    if (sosIntervalRef.current) clearInterval(sosIntervalRef.current);
    sosCompletedRef.current = false;
    setSosHolding(true);
    setSosHint('');
    setSosProgress(0);

    const startTime = Date.now();
    const HOLD_DURATION_MS = 3000;
    sosIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));
      setSosProgress(pct);
      if (elapsed >= HOLD_DURATION_MS && !sosCompletedRef.current) {
        sosCompletedRef.current = true;
        clearInterval(sosIntervalRef.current);
        sosIntervalRef.current = null;
        triggerSosDispatch();
      }
    }, 50);
  };

  const handleSosPressEnd = () => {
    if (sosIntervalRef.current) {
      clearInterval(sosIntervalRef.current);
      sosIntervalRef.current = null;
    }
    if (!sosCompletedRef.current && sosHolding) {
      setSosHolding(false);
      setSosProgress(0);
      setSosHint(t('sos.releasedEarly', 'Hold for full 3 seconds to dispatch Emergency SOS.'));
    }
  };
  const searchCriteria = useSelector((state) => state.journey.searchCriteria) || {};

  // Search states for hero bus search card
  const [fromCity, setFromCity] = useState(searchCriteria.from || 'Katni');
  const [toCity, setToCity] = useState(searchCriteria.to || 'Rupnath');
  const [travelDate, setTravelDate] = useState(
    searchCriteria.date || new Date().toISOString().split('T')[0]
  );

  // Suggestions state
  const [sourceSuggestions, setSourceSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const searchDebounceRef = useRef(null);

  // Dashboard state
  const [walletBalance, setWalletBalance] = useState(1000);
  const [activeBookings, setActiveBookings] = useState([]);
  const [locationName, setLocationName] = useState('Indore, MP');

  // Home Content from Admin CMS + live Hostinger backend
  const initialSliders = loadAdminHomeSliders();
  const [banners, setBanners] = useState(
    initialSliders.heroBanners.filter((b) => b.isActive !== false)
  );
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [adSlides, setAdSlides] = useState(
    initialSliders.adSlides.filter((s) => s.isActive !== false)
  );
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [greenSlides, setGreenSlides] = useState(
    initialSliders.greenSlides.filter((s) => s.isActive !== false)
  );
  const [currentGreenIndex, setCurrentGreenIndex] = useState(0);
  const [hillSlides, setHillSlides] = useState(
    (initialSliders.hillSlides || DEFAULT_HILL_STATION_SLIDES).filter((s) => s.isActive !== false)
  );
  const [currentHillIndex, setCurrentHillIndex] = useState(0);
  const [localPartnerSlides, setLocalPartnerSlides] = useState(
    (initialSliders.localPartnerSlides || DEFAULT_LOCAL_PARTNER_ADS).filter((s) => s.isActive !== false)
  );
  const [currentLocalPartnerIndex, setCurrentLocalPartnerIndex] = useState(0);

  // Toast notification
  const [toastMessage, setToastMessage] = useState('');
  const [unreadNotifCount, setUnreadNotifCount] = useState(
    () => loadLocalNotificationLog().filter((n) => n.status !== 'read' && !n.isRead).length
  );

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t('home.greetingMorning', 'Good Morning');
    if (h < 17) return t('home.greetingAfternoon', 'Good Afternoon');
    return t('home.greetingEvening', 'Good Evening');
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const applyLocalSliders = () => {
    const latest = loadAdminHomeSliders();
    const activeHero = latest.heroBanners.filter((b) => b.isActive !== false);
    const activeAds = latest.adSlides.filter((s) => s.isActive !== false);
    const activeGreen = latest.greenSlides.filter((s) => s.isActive !== false);
    const activeHills = (latest.hillSlides || DEFAULT_HILL_STATION_SLIDES).filter((s) => s.isActive !== false);
    const activeLocalPartners = (latest.localPartnerSlides || DEFAULT_LOCAL_PARTNER_ADS).filter((s) => s.isActive !== false);
    if (activeHero.length > 0) setBanners(activeHero);
    if (activeAds.length > 0) setAdSlides(activeAds);
    if (activeGreen.length > 0) setGreenSlides(activeGreen);
    if (activeHills.length > 0) setHillSlides(activeHills);
    if (activeLocalPartners.length > 0) setLocalPartnerSlides(activeLocalPartners);
  };

  useEffect(() => {
    loadHomeData();
    loadWalletBalance();
    loadActiveBookings();
    const onSliderUpdate = () => applyLocalSliders();
    const onNotifUpdate = () => {
      setUnreadNotifCount(
        loadLocalNotificationLog().filter((n) => n.status !== 'read' && !n.isRead).length
      );
    };
    const onStorageChange = (e) => {
      if (e.key === ADMIN_HOME_SLIDERS_KEY) applyLocalSliders();
    };
    window.addEventListener(HOME_SLIDERS_UPDATED_EVENT, onSliderUpdate);
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, onNotifUpdate);
    window.addEventListener('storage', onStorageChange);
    return () => {
      window.removeEventListener(HOME_SLIDERS_UPDATED_EVENT, onSliderUpdate);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, onNotifUpdate);
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

  // Auto-slide Hero Yatra banners
  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [banners.length]);

  useEffect(() => {
    if (localPartnerSlides.length > 1) {
      const interval = setInterval(() => {
        setCurrentLocalPartnerIndex((prev) => (prev + 1) % localPartnerSlides.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [localPartnerSlides.length]);

  // Auto-slide Bottom Admin Services & Marketplace Ad Slider
  useEffect(() => {
    if (adSlides.length > 1) {
      const interval = setInterval(() => {
        setCurrentAdIndex((prev) => (prev + 1) % adSlides.length);
      }, 4800);
      return () => clearInterval(interval);
    }
  }, [adSlides.length]);

  // Auto-slide Lowest Go Green 100% EV & Sustainable Development Slider
  useEffect(() => {
    if (greenSlides.length > 1) {
      const interval = setInterval(() => {
        setCurrentGreenIndex((prev) => (prev + 1) % greenSlides.length);
      }, 5200);
      return () => clearInterval(interval);
    }
  }, [greenSlides.length]);

  // Auto-slide Hill Station Safari & Optional Local Cab Add-on Slider
  useEffect(() => {
    if (hillSlides.length > 1) {
      const interval = setInterval(() => {
        setCurrentHillIndex((prev) => (prev + 1) % hillSlides.length);
      }, 5500);
      return () => clearInterval(interval);
    }
  }, [hillSlides.length]);

  const loadHomeData = async () => {
    try {
      const hasAdminOverride = Boolean(localStorage.getItem(ADMIN_HOME_SLIDERS_KEY));
      const res = await getHomeContent();
      if (res && res.success && res.data && !hasAdminOverride) {
        if (Array.isArray(res.data.banners) && res.data.banners.length > 0) {
          setBanners(
            res.data.banners
              .filter((b) => b.isActive !== false)
              .map((b) => ({ ...b, image: getImageUrl(b.image) || DEFAULT_BANNERS[0].image }))
          );
        }
        if (Array.isArray(res.data.adBanners) && res.data.adBanners.length > 0) {
          const mappedAds = res.data.adBanners
            .filter((a) => a.isActive !== false)
            .map((a) => ({
              _id: a._id,
              title: a.title,
              subtitle: a.subTitle || a.subtitle || '',
              image: getImageUrl(a.image),
              ctaText: a.ctaText || 'Explore',
              targetRoute: a.link || '/yatra',
              badge: a.category || 'SPONSORED AD',
              category: a.category || 'Marketplace',
              isActive: true,
            }));
          const backendGreen = mappedAds.filter(isGreenBackendBanner);
          const backendHills = mappedAds.filter(isHillBackendBanner);
          const backendServiceAds = mappedAds.filter(
            (item) => !isGreenBackendBanner(item) && !isHillBackendBanner(item)
          );
          if (backendServiceAds.length > 0) setAdSlides(backendServiceAds);
          if (backendGreen.length > 0) setGreenSlides(backendGreen);
          if (backendHills.length > 0) setHillSlides(backendHills);
        }
      }
    } catch (e) {
      console.warn('Home content fetch fallback:', e);
    }
  };

  const handleSlideNavigate = (target) => {
    if (!target) {
      navigate('/yatra');
      return;
    }
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
    } else {
      navigate(target);
    }
  };

  const loadWalletBalance = async () => {
    if (!hasLiveBackendToken()) {
      setWalletBalance(1000);
      return;
    }
    try {
      const res = await api.get('/wallet');
      const bal = res?.data?.wallet?.balance ?? res?.wallet?.balance ?? res?.balance ?? 1000;
      setWalletBalance(bal);
    } catch {
      setWalletBalance(1000);
    }
  };

  const loadActiveBookings = async () => {
    if (!hasLiveBackendToken()) {
      setActiveBookings([]);
      return;
    }
    try {
      const userId = user?._id || user?.id;
      if (userId) {
        const res = await api.get(`/bookings/user/${userId}`, {
          params: { status: 'confirmed,boarded' },
        });
        const list = res?.data?.bookings || res?.bookings || [];
        setActiveBookings(list.slice(0, 1));
      }
    } catch {
      setActiveBookings([]);
    }
  };

  // Live Location Suggestions API
  const fetchLocationSuggestions = (query, type) => {
    if (!query || query.trim().length < 1) {
      if (type === 'source') {
        setSourceSuggestions([]);
        setShowSourceDropdown(false);
      } else {
        setDestSuggestions([]);
        setShowDestDropdown(false);
      }
      return;
    }

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const response = await api.get('/locations/search', {
          params: { query: query.trim() },
        });
        if (response && response.success && response.locations) {
          if (type === 'source') {
            setSourceSuggestions(response.locations);
            setShowSourceDropdown(true);
          } else {
            setDestSuggestions(response.locations);
            setShowDestDropdown(true);
          }
        }
      } catch (err) {
        console.warn('Location suggestion lookup error:', err);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 250);
  };

  const handleSourceChange = (val) => {
    setFromCity(val);
    fetchLocationSuggestions(val, 'source');
  };

  const handleDestChange = (val) => {
    setToCity(val);
    fetchLocationSuggestions(val, 'destination');
  };

  const handleSelectSource = (loc) => {
    setFromCity(loc.name);
    setShowSourceDropdown(false);
  };

  const handleSelectDest = (loc) => {
    setToCity(loc.name);
    setShowDestDropdown(false);
  };

  const handleSwapCities = () => {
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  const handleQuickDate = (daysFromToday) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    setTravelDate(d.toISOString().split('T')[0]);
  };

  const handleSearchBuses = () => {
    if (!fromCity.trim() || !toCity.trim()) {
      showToast('Please enter both origin and destination cities');
      return;
    }

    const from = fromCity.trim();
    const to = toCity.trim();
    const chosenPickup = `${from} Main Bus Stand`;
    const chosenDrop = `${to} Central Stand`;

    dispatch(
      setSearchCriteria({
        from,
        to,
        date: travelDate,
        pickupPoint: chosenPickup,
        dropPoint: chosenDrop,
        passengers: 1,
      })
    );

    navigate(
      `/results?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${travelDate}&pickup=${encodeURIComponent(chosenPickup)}&drop=${encodeURIComponent(chosenDrop)}`
    );
  };

  const firstName = user?.name ? user.name.split(' ')[0] : t('home.travelerFallback', 'Traveler');

  const quickServices = [
    {
      id: 'yatra',
      icon: Sparkles,
      label: t('home.srvYatraLabel', 'Yatra Pilgrimages'),
      sub: t('home.srvYatraSub', 'Temple & shrine packages'),
      color: '#8b5cf6',
      bg: '#f5f3ff',
      onClick: () => navigate('/yatra'),
    },
    {
      id: 'rentals',
      icon: Bus,
      label: t('home.srvRentalsLabel', 'Bus Charter'),
      sub: t('home.srvRentalsSub', 'Weddings & group tours'),
      color: '#6366f1',
      bg: '#eef2ff',
      onClick: () => navigate('/rentals'),
    },
    {
      id: 'tracking',
      icon: Radio,
      label: t('home.srvTrackingLabel', 'Live Tracking'),
      sub: t('home.srvTrackingSub', 'Real-time satellite GPS'),
      color: '#0ea5e9',
      bg: '#f0f9ff',
      onClick: () => navigate('/my-bookings'),
    },
    {
      id: 'tickets',
      icon: Ticket,
      label: t('home.srvBookingsLabel', 'My Bookings'),
      sub: t('home.srvBookingsSub', 'E-tickets & manifests'),
      color: '#10b981',
      bg: '#ecfdf5',
      onClick: () => navigate('/my-bookings'),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#f1f5f9', minHeight: '100%' }}>
      {/* ── Toast Notification ────────────────────────────────────────────── */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '56px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#0f172a',
          color: '#ffffff',
          padding: '10px 18px',
          borderRadius: '24px',
          fontSize: '13px',
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <CheckCircle2 size={16} color="#10b981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ─── Hero Gradient Header (Midnight Navy + Warm Amber Accent) ───────── */}
      <div style={{
        position: 'relative',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)',
        padding: '16px 16px 36px',
        borderBottomLeftRadius: '28px',
        borderBottomRightRadius: '28px',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.28)',
      }}>
        {/* Brand Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.35)',
            }}>
              <Bus size={18} />
            </div>
            <span style={{ fontSize: '17px', fontWeight: 900, color: '#ffffff', letterSpacing: '0.8px' }}>
              NIGHT <span style={{ color: '#fbbf24' }}>BUS</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
            {/* Quick Language Switcher Pill */}
            <button
              type="button"
              onClick={() => setShowHomeLangMenu((prev) => !prev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                padding: '4px 9px',
                borderRadius: '20px',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
              title="Change Language"
            >
              <Globe size={12} color="#fbbf24" />
              <span>{currentLanguageMeta.short}</span>
            </button>

            {showHomeLangMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: '36px',
                  right: '0',
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  padding: '6px',
                  boxShadow: '0 14px 32px rgba(15, 23, 42, 0.28)',
                  border: '1px solid #e2e8f0',
                  zIndex: 120,
                  minWidth: '150px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                {supportedLanguages.map((langOpt) => {
                  const isCur = language === langOpt.code;
                  return (
                    <button
                      key={langOpt.code}
                      type="button"
                      onClick={() => {
                        setLanguage(langOpt.code);
                        setShowHomeLangMenu(false);
                        showToast(`${langOpt.nativeName} selected`);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '7px 10px',
                        borderRadius: '9px',
                        border: 'none',
                        backgroundColor: isCur ? '#eef2ff' : 'transparent',
                        color: isCur ? '#4338ca' : '#0f172a',
                        fontSize: '12px',
                        fontWeight: isCur ? 800 : 600,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span>{langOpt.nativeName}</span>
                      <span style={{ fontSize: '10px', color: isCur ? '#4f46e5' : '#94a3b8' }}>
                        {isCur ? '✓' : langOpt.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Location Chip */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              padding: '4px 10px',
              borderRadius: '20px',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 700,
            }}>
              <MapPin size={12} color="#ffffff" />
              <span>{locationName}</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => navigate('/notifications')}
              style={{
                position: 'relative',
                background: 'rgba(255, 255, 255, 0.15)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                cursor: 'pointer',
              }}
              title="Notifications & Push Tester"
            >
              <Bell size={16} />
              {unreadNotifCount > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  fontSize: '9px',
                  fontWeight: 800,
                  borderRadius: '8px',
                  minWidth: '15px',
                  height: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {unreadNotifCount}
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Greeting & Wallet Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#c7d2fe', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {getGreeting()} 👋
            </div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', lineHeight: 1.2 }}>
              {firstName}
            </div>
            <div style={{ fontSize: '12px', color: '#e0e7ff', marginTop: '2px' }}>
              {t('home.whereTonight', 'Where are you traveling tonight?')}
            </div>
          </div>

          {/* Wallet Balance Pill */}
          <button
            onClick={() => navigate('/wallet')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '6px 12px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            }}
          >
            <Wallet size={14} color="#4f46e5" />
            <span style={{ fontSize: '13px', fontWeight: 800, color: '#4f46e5' }}>
              ₹{walletBalance.toLocaleString()}
            </span>
          </button>
        </div>

        {/* ─── HERO BUS SEARCH CARD (Front and Center) ────────────────────── */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          boxShadow: '0 12px 28px rgba(0, 0, 0, 0.15)',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          position: 'relative',
        }}>
          {/* Card Header Title */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Bus size={16} color="#6366f1" />
              <span>{t('home.bookIntercitySleeper', 'Book Intercity Sleeper Bus')}</span>
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '2px 7px', borderRadius: '6px' }}>
              {t('home.instantConfirm', 'Instant Confirm')}
            </span>
          </div>

          {/* FROM Input */}
          <div style={{ position: 'relative', zIndex: showSourceDropdown ? 90 : 2 }}>
            <div style={{
              background: '#f8fafc',
              border: showSourceDropdown ? '1.5px solid #6366f1' : '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <MapPin size={18} color="#6366f1" />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '10px', color: '#6366f1', fontWeight: 800, display: 'block', textTransform: 'uppercase' }}>
                  {t('home.from', 'FROM')}
                </span>
                <input
                  type="text"
                  value={fromCity}
                  onChange={(e) => handleSourceChange(e.target.value)}
                  onFocus={() => {
                    if (fromCity.trim().length >= 1) fetchLocationSuggestions(fromCity, 'source');
                  }}
                  placeholder={t('home.fromPlaceholder', 'Departure city (e.g. Katni)...')}
                  style={{
                    background: 'none',
                    border: 'none',
                    outline: 'none',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#0f172a',
                    width: '100%',
                  }}
                />
              </div>
              {fromCity && (
                <button
                  type="button"
                  onClick={() => { setFromCity(''); setSourceSuggestions([]); setShowSourceDropdown(false); }}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Source Suggestions Dropdown */}
            {showSourceDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                marginTop: '4px',
                background: '#ffffff',
                borderRadius: '12px',
                boxShadow: '0 12px 28px rgba(0,0,0,0.18)',
                border: '1.5px solid #6366f1',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 999,
              }}>
                {loadingSuggestions ? (
                  <div style={{ padding: '12px', textAlign: 'center', color: '#6366f1', fontSize: '12px' }}>
                    {t('home.searchingCities', 'Searching cities...')}
                  </div>
                ) : sourceSuggestions.length > 0 ? (
                  sourceSuggestions.map((loc) => (
                    <div
                      key={loc.id || loc.name}
                      onClick={() => handleSelectSource(loc)}
                      style={{ padding: '10px 12px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#0f172a' }}
                    >
                      {loc.name} {loc.state ? `(${loc.state})` : ''}
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                    {t('home.noMatchingCities', 'No matching cities')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '-14px 16px -14px auto', zIndex: 5 }}>
            <button
              type="button"
              onClick={handleSwapCities}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: '#6366f1',
                border: '2px solid #ffffff',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(99, 102, 241, 0.4)',
              }}
              title="Swap From and To"
            >
              <ArrowUpDown size={14} />
            </button>
          </div>

          {/* TO Input */}
          <div style={{ position: 'relative', zIndex: showDestDropdown ? 90 : 1 }}>
            <div style={{
              background: '#f8fafc',
              border: showDestDropdown ? '1.5px solid #ef4444' : '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <MapPin size={18} color="#ef4444" />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: 800, display: 'block', textTransform: 'uppercase' }}>
                  {t('home.to', 'TO')}
                </span>
                <input
                  type="text"
                  value={toCity}
                  onChange={(e) => handleDestChange(e.target.value)}
                  onFocus={() => {
                    if (toCity.trim().length >= 1) fetchLocationSuggestions(toCity, 'destination');
                  }}
                  placeholder={t('home.toPlaceholder', 'Destination city (e.g. Rupnath)...')}
                  style={{
                    background: 'none',
                    border: 'none',
                    outline: 'none',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#0f172a',
                    width: '100%',
                  }}
                />
              </div>
              {toCity && (
                <button
                  type="button"
                  onClick={() => { setToCity(''); setDestSuggestions([]); setShowDestDropdown(false); }}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Destination Suggestions Dropdown */}
            {showDestDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                marginTop: '4px',
                background: '#ffffff',
                borderRadius: '12px',
                boxShadow: '0 12px 28px rgba(0,0,0,0.18)',
                border: '1.5px solid #ef4444',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 999,
              }}>
                {loadingSuggestions ? (
                  <div style={{ padding: '12px', textAlign: 'center', color: '#ef4444', fontSize: '12px' }}>
                    {t('home.searchingCities', 'Searching cities...')}
                  </div>
                ) : destSuggestions.length > 0 ? (
                  destSuggestions.map((loc) => (
                    <div
                      key={loc.id || loc.name}
                      onClick={() => handleSelectDest(loc)}
                      style={{ padding: '10px 12px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#0f172a' }}
                    >
                      {loc.name} {loc.state ? `(${loc.state})` : ''}
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                    {t('home.noMatchingCities', 'No matching cities')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date Selector Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              flex: 1,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '6px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <Calendar size={15} color="#6366f1" />
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                style={{
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0f172a',
                  width: '100%',
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => handleQuickDate(0)}
              style={{
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '8px 10px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              {t('home.today', 'Today')}
            </button>
            <button
              type="button"
              onClick={() => handleQuickDate(1)}
              style={{
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '8px 10px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              {t('home.tomorrow', 'Tomorrow')}
            </button>
          </div>

          {/* SEARCH BUSES CTA BUTTON */}
          <button
            type="button"
            onClick={handleSearchBuses}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '13px 16px',
              fontSize: '14px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(30, 27, 75, 0.35)',
            }}
          >
            <span>{t('home.searchBuses', 'SEARCH BUSES')}</span>
            <ArrowRight size={17} />
          </button>

          {/* Popular Fast Corridors */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', paddingTop: '2px' }}>
            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>{t('home.popular', 'Popular:')}</span>
            {[
              { from: 'Katni', to: 'Rupnath' },
              { from: 'Bhopal', to: 'Indore' },
              { from: 'Indore', to: 'Jabalpur' },
            ].map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setFromCity(p.from);
                  setToCity(p.to);
                }}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '3px 8px',
                  fontSize: '11px',
                  color: '#475569',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {p.from} ➔ {p.to}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Scrollable Body Content ──────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '16px 16px 130px' }}>

        {/* Animated NightBus Expressway Strip */}
        <NightBusHighwayStrip
          variant="night"
          durationSec={3.0}
          label={
            firstName && firstName !== t('home.travelerFallback', 'Traveler')
              ? `${firstName.toUpperCase()} IS TRAVELLING • LIVE MOTION`
              : 'NIGHT BUS • EXPRESSWAY LIVE'
          }
          routeAd={(() => {
            try {
              return localStorage.getItem('nightbus_admin_highway_ad') || 'Bhopal ➔ Ujjain • NightBus Food Junction';
            } catch {
              return 'NightBus Food Junction • Live Highway';
            }
          })()}
        />

        {/* Emergency SOS 3-Second Press & Hold Safety Panel (For Seniors, Women & All Passengers) */}
        <div
          style={{
            background: sosDispatched
              ? 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)'
              : 'linear-gradient(135deg, #fff1f2 0%, #fff7ed 100%)',
            borderRadius: '18px',
            border: '1.5px solid #fda4af',
            padding: '14px',
            boxShadow: '0 6px 16px rgba(225, 29, 72, 0.12)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '10px',
                backgroundColor: '#e11d48',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <AlertTriangle size={16} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: 900, color: '#881337' }}>
                {t('sos.title', 'Emergency SOS')}
              </span>
            </div>
            <span style={{
              fontSize: '9.5px',
              fontWeight: 900,
              color: '#be123c',
              backgroundColor: '#ffe4e6',
              padding: '3px 8px',
              borderRadius: '99px',
            }}>
              {t('sos.badge', 'EMERGENCY SAFETY')}
            </span>
          </div>

          <p style={{ margin: '0 0 10px', fontSize: '11.5px', color: '#9f1239', lineHeight: 1.4, fontWeight: 600 }}>
            {t('sos.sub', 'For seniors, women & urgent onboard help — notifies Booked Bus Captain & Bus Owner immediately.')}
          </p>

          {sosDispatched ? (
            <div style={{
              backgroundColor: '#ffffff',
              border: '1.5px solid #fb7185',
              borderRadius: '14px',
              padding: '12px',
            }}>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#be123c' }}>
                🚨 {t('sos.dispatchedTitle', 'SOS Alert Dispatched!')} ({sosDispatched.id})
              </div>
              <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '4px', lineHeight: 1.4 }}>
                {t('sos.dispatchedSub', 'Bus Captain & Bus Owner received your emergency seat, PNR & GPS location.')}
              </div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                Coach: {sosDispatched.busNumber} • PNR: {sosDispatched.pnr}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                <a
                  href="tel:112"
                  style={{
                    flex: 1,
                    textDecoration: 'none',
                    backgroundColor: '#e11d48',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '8px 10px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px',
                  }}
                >
                  <PhoneCall size={13} />
                  <span>{t('sos.call112', 'Call 112 Police')}</span>
                </a>
                <a
                  href="tel:1091"
                  style={{
                    flex: 1,
                    textDecoration: 'none',
                    backgroundColor: '#be123c',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '8px 10px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px',
                  }}
                >
                  <PhoneCall size={13} />
                  <span>{t('sos.callWomen', '1091 Women Helpline')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => { setSosDispatched(null); setSosProgress(0); }}
                  style={{
                    backgroundColor: '#f1f5f9',
                    color: '#334155',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {t('sos.resetBtn', 'Done')}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onMouseDown={handleSosPressStart}
                onMouseUp={handleSosPressEnd}
                onMouseLeave={handleSosPressEnd}
                onTouchStart={handleSosPressStart}
                onTouchEnd={handleSosPressEnd}
                onTouchCancel={handleSosPressEnd}
                style={{
                  position: 'relative',
                  width: '100%',
                  overflow: 'hidden',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '13px 16px',
                  background: 'linear-gradient(135deg, #dc2626 0%, #be123c 100%)',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 900,
                  letterSpacing: '0.4px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                  boxShadow: sosHolding ? '0 0 0 4px rgba(225, 29, 72, 0.28)' : '0 4px 12px rgba(220, 38, 38, 0.3)',
                }}
              >
                {/* Live 3-Second Hold Fill Bar */}
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: `${sosProgress}%`,
                    backgroundColor: 'rgba(255, 255, 255, 0.28)',
                    transition: 'width 50ms linear',
                    pointerEvents: 'none',
                  }}
                />
                <span style={{ position: 'relative', zIndex: 1 }}>
                  {sosHolding
                    ? `🚨 ${t('sos.holdingLabel', 'KEEP HOLDING...')} (${Math.max(1, Math.ceil((3000 - sosProgress * 30) / 1000))}s)`
                    : `🆘 ${t('sos.holdButton', 'HOLD 3 SEC FOR SOS')}`}
                </span>
              </button>
              {sosHint && (
                <div style={{ marginTop: '6px', fontSize: '11px', fontWeight: 700, color: '#be123c', textAlign: 'center' }}>
                  {sosHint}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Active Booking Banner */}
        {activeBookings.length > 0 && (
          <div style={{
            background: '#ecfdf5',
            borderRadius: '14px',
            padding: '12px 14px',
            border: '1px solid #a7f3d0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
              <div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#065f46', display: 'block' }}>
                  {t('home.upcomingTrip', 'Upcoming Trip')}: {activeBookings[0].from} → {activeBookings[0].to}
                </span>
                <span style={{ fontSize: '10px', color: '#047857' }}>
                  PNR: {activeBookings[0].pnr || 'NB88492019'}
                </span>
              </div>
            </div>
            <button
              onClick={() => navigate('/my-bookings')}
              style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
            >
              {t('home.viewTicket', 'View Ticket')}
            </button>
          </div>
        )}

        {/* ── Quick Services Grid ─────────────────────────────────────────── */}
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
            {t('home.quickServices', 'Quick Services')}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
            {quickServices.map((srv) => {
              const IconComp = srv.icon;
              return (
                <div
                  key={srv.id}
                  onClick={srv.onClick}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    cursor: 'pointer',
                    minWidth: 0,
                    overflow: 'hidden'
                  }}
                >
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: srv.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <IconComp size={20} color={srv.color} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                    <div style={{ 
                      fontSize: '12px', 
                      fontWeight: 800, 
                      color: '#0f172a', 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis' 
                    }}>
                      {srv.label}
                    </div>
                    <div style={{ 
                      fontSize: '10px', 
                      color: '#64748b', 
                      marginTop: '1px', 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis' 
                    }}>
                      {srv.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Yatra Pilgrimage Slider ─────────────────────────────────────── */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              {t('home.specialYatraTours', 'Special Yatra Tours')}
            </h2>
            <button
              onClick={() => navigate('/yatra')}
              style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              {t('home.seeAll', 'See All →')}
            </button>
          </div>

          <div style={{
            position: 'relative',
            borderRadius: '18px',
            overflow: 'hidden',
            height: '170px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
          }}>
            <img
              src={getImageUrl(banners[currentBannerIndex]?.image) || DEFAULT_BANNERS[0].image}
              alt="Yatra Tour"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.src = DEFAULT_BANNERS[0].image; }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.85) 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: '16px',
            }}>
              <span style={{ fontSize: '16px', fontWeight: 900, color: '#ffffff' }}>
                {banners[currentBannerIndex]?.title || t('home.defaultYatraTitle', 'Char Dham Pilgrimage')}
              </span>
              <span style={{ fontSize: '12px', color: '#e2e8f0', marginTop: '2px' }}>
                {banners[currentBannerIndex]?.subtitle || t('home.defaultYatraSub', 'Sleeper coach tour with VIP temple darshan')}
              </span>
              <button
                onClick={() => navigate('/yatra')}
                style={{
                  alignSelf: 'flex-start',
                  marginTop: '10px',
                  background: '#6366f1',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '20px',
                  padding: '6px 14px',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {t('home.bookPackage', 'Book Package')}
              </button>
            </div>
          </div>
        </div>

        {/* ── Popular Destinations ────────────────────────────────────────── */}
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
            {t('home.topDestinations', 'Top Destinations')}
          </h2>
          <div style={{ 
            display: 'flex', 
            gap: '12px', 
            overflowX: 'auto', 
            paddingBottom: '8px',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            {FALLBACK_DESTINATIONS.map((dest) => (
              <div
                key={dest.id}
                onClick={() => {
                  setToCity(dest.name.split(' ')[0]);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  showToast(`Selected destination: ${dest.name}`);
                }}
                style={{
                  flexShrink: 0,
                  width: '130px',
                  background: '#ffffff',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  border: '1px solid #f1f5f9',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ height: '80px', width: '100%', overflow: 'hidden' }}>
                  <img
                    src={dest.image}
                    alt={dest.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: '8px 10px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {dest.name}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', color: '#64748b' }}>{t('home.fromFare', 'From')}</span>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#10b981' }}>{dest.fare}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Passenger Trust & Safety Badges ─────────────────────────────── */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '14px',
          border: '1px solid #e2e8f0',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={20} color="#10b981" />
            <div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{t('home.verifiedFleets', 'Verified Fleets')}</div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>{t('home.rtoCertified', 'RTO & KYC Certified')}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={20} color="#6366f1" />
            <div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{t('home.onTimeRate', '98% On-Time')}</div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>{t('home.gpsMonitored', 'GPS Monitored')}</div>
            </div>
          </div>
        </div>

        {/* ── Bottom Advertisement Slider (Tirth Yatra • Daily Bus • Marketplace Services — Admin Controlled) ── */}
        {adSlides.length > 0 && (() => {
          const safeAdIdx = currentAdIndex % adSlides.length;
          const activeAd = translateSlide(adSlides[safeAdIdx] || DEFAULT_AD_SLIDES[0]);
          const adImage = getImageUrl(activeAd.image) || DEFAULT_AD_SLIDES[0].image;
          return (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Megaphone size={16} color="#4f46e5" />
                  <h2 style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                    {t('home.servicesMarketplaceAds', 'Services & Marketplace Ads')}
                  </h2>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {(activeRole === 'admin' || activeRole === 'developer') && (
                    <button
                      type="button"
                      onClick={() => navigate('/developer?tab=homeCms')}
                      style={{
                        background: '#eef2ff',
                        border: '1px solid #c7d2fe',
                        color: '#4338ca',
                        borderRadius: '8px',
                        padding: '3px 8px',
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {t('home.manageAds', 'Manage Ads')}
                    </button>
                  )}
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', background: '#e2e8f0', padding: '2px 7px', borderRadius: '99px' }}>
                    {t('home.yatraBusServicesTag', 'Yatra • Bus • Services')}
                  </span>
                </div>
              </div>

              <div style={{
                position: 'relative',
                borderRadius: '18px',
                overflow: 'hidden',
                height: '188px',
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.1)',
                border: '1px solid #e2e8f0',
              }}>
                <img
                  src={adImage}
                  alt={activeAd.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.src = DEFAULT_AD_SLIDES[0].image; }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.88) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '14px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      background: activeAd.accent || '#4f46e5',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '4px 9px',
                      borderRadius: '99px',
                      letterSpacing: '0.4px',
                    }}>
                      {activeAd.badge || activeAd.category || 'FEATURED AD'}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#e2e8f0', background: 'rgba(15,23,42,0.55)', padding: '3px 8px', borderRadius: '99px' }}>
                      {safeAdIdx + 1} / {adSlides.length}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: 900, color: '#ffffff', lineHeight: 1.25 }}>
                      {activeAd.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#e2e8f0', marginTop: '4px', lineHeight: 1.35 }}>
                      {activeAd.subtitle}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                      <button
                        type="button"
                        onClick={() => handleSlideNavigate(activeAd.targetRoute)}
                        style={{
                          background: '#ffffff',
                          color: '#1e1b4b',
                          border: 'none',
                          borderRadius: '20px',
                          padding: '6px 14px',
                          fontSize: '11px',
                          fontWeight: 900,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <span>{activeAd.ctaText || t('home.exploreNow', 'Explore Now')}</span>
                        <ArrowRight size={13} />
                      </button>

                      {adSlides.length > 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            aria-label="Previous advertisement"
                            onClick={() => setCurrentAdIndex((prev) => (prev - 1 + adSlides.length) % adSlides.length)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid rgba(255,255,255,0.35)',
                              background: 'rgba(15,23,42,0.6)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronLeft size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Next advertisement"
                            onClick={() => setCurrentAdIndex((prev) => (prev + 1) % adSlides.length)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid rgba(255,255,255,0.35)',
                              background: 'rgba(15,23,42,0.6)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {adSlides.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '8px' }}>
                  {adSlides.map((s, idx) => (
                    <button
                      key={s._id || idx}
                      type="button"
                      aria-label={`Ad slide ${idx + 1}`}
                      onClick={() => setCurrentAdIndex(idx)}
                      style={{
                        width: idx === safeAdIdx ? '20px' : '7px',
                        height: '7px',
                        borderRadius: '99px',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        background: idx === safeAdIdx ? '#4f46e5' : '#cbd5e1',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── Lowest Slider: Go Green • 100% Emission-Free EV & Sustainable Development ── */}
        {greenSlides.length > 0 && (() => {
          const safeGreenIdx = currentGreenIndex % greenSlides.length;
          const activeGreen = translateSlide(greenSlides[safeGreenIdx] || DEFAULT_GREEN_SLIDES[0]);
          const greenImage = getImageUrl(activeGreen.image) || DEFAULT_GREEN_SLIDES[0].image;
          return (
            <div style={{ marginBottom: '26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Leaf size={17} color="#059669" />
                  <h2 style={{ fontSize: '15px', fontWeight: 900, color: '#065f46', margin: 0 }}>
                    {t('home.goGreenTitle', 'Go Green • 100% Emission-Free EV')}
                  </h2>
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 900,
                  color: '#065f46',
                  background: '#d1fae5',
                  padding: '3px 8px',
                  borderRadius: '99px',
                }}>
                  {t('home.goGreenTag', 'Zero Smoke • SDG')}
                </span>
              </div>

              <div style={{
                position: 'relative',
                borderRadius: '18px',
                overflow: 'hidden',
                height: '192px',
                boxShadow: '0 6px 18px rgba(5, 150, 105, 0.16)',
                border: '1.5px solid #6ee7b7',
                background: '#064e3b',
              }}>
                <img
                  src={greenImage}
                  alt={activeGreen.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.src = DEFAULT_GREEN_SLIDES[0].image; }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(6,78,59,0.28) 0%, rgba(6,78,59,0.92) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '14px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      background: '#10b981',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '4px 9px',
                      borderRadius: '99px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}>
                      <Leaf size={11} />
                      <span>{activeGreen.badge || '100% EMISSION-FREE EV'}</span>
                    </span>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      color: '#d1fae5',
                      background: 'rgba(6, 78, 59, 0.72)',
                      border: '1px solid rgba(167, 243, 208, 0.4)',
                      padding: '3px 8px',
                      borderRadius: '99px',
                    }}>
                      {activeGreen.impactNote || 'Zero Pollution'}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: 900, color: '#ffffff', lineHeight: 1.25 }}>
                      {activeGreen.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#d1fae5', marginTop: '4px', lineHeight: 1.35 }}>
                      {activeGreen.subtitle}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleSlideNavigate(activeGreen.targetRoute)}
                          style={{
                            background: '#a7f3d0',
                            color: '#064e3b',
                            border: 'none',
                            borderRadius: '20px',
                            padding: '6px 12px',
                            fontSize: '11px',
                            fontWeight: 900,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <Wind size={12} />
                          <span>{activeGreen.ctaText || t('home.goGreenExplore', 'Explore EV Fleet')}</span>
                        </button>
                        <span style={{ fontSize: '10px', color: '#ecfdf5', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <Droplets size={11} color="#6ee7b7" />
                          {t('home.airWaterSafe', 'Air & Water Safe')}
                        </span>
                      </div>

                      {greenSlides.length > 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            aria-label="Previous Go Green slide"
                            onClick={() => setCurrentGreenIndex((prev) => (prev - 1 + greenSlides.length) % greenSlides.length)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid rgba(167,243,208,0.45)',
                              background: 'rgba(6,78,59,0.75)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronLeft size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Next Go Green slide"
                            onClick={() => setCurrentGreenIndex((prev) => (prev + 1) % greenSlides.length)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid rgba(167,243,208,0.45)',
                              background: 'rgba(6,78,59,0.75)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {greenSlides.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '8px' }}>
                  {greenSlides.map((s, idx) => (
                    <button
                      key={s._id || idx}
                      type="button"
                      aria-label={`Go Green slide ${idx + 1}`}
                      onClick={() => setCurrentGreenIndex(idx)}
                      style={{
                        width: idx === safeGreenIdx ? '20px' : '7px',
                        height: '7px',
                        borderRadius: '99px',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        background: idx === safeGreenIdx ? '#059669' : '#a7f3d0',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── Hill Station Tours, Safari & Optional Local Taxi Slider (Below Go Green) ── */}
        {hillSlides.length > 0 && (() => {
          const safeHillIdx = currentHillIndex % hillSlides.length;
          const activeHill = translateSlide(hillSlides[safeHillIdx] || DEFAULT_HILL_STATION_SLIDES[0]);
          const hillImage = getImageUrl(activeHill.image) || DEFAULT_HILL_STATION_SLIDES[0].image;
          return (
            <div style={{ marginBottom: '26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mountain size={17} color="#0284c7" />
                  <h2 style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                    {t('home.hillTitle', 'Hill Station Safari & Cab Add-ons')}
                  </h2>
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 900,
                  color: '#0369a1',
                  background: '#e0f2fe',
                  padding: '3px 8px',
                  borderRadius: '99px',
                }}>
                  {t('home.hillTag', 'Optional • Marketplace')}
                </span>
              </div>

              <div style={{
                position: 'relative',
                borderRadius: '18px',
                overflow: 'hidden',
                height: '198px',
                boxShadow: '0 6px 18px rgba(2, 132, 199, 0.16)',
                border: '1.5px solid #bae6fd',
                background: '#0c4a6e',
              }}>
                <img
                  src={hillImage}
                  alt={activeHill.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.src = DEFAULT_HILL_STATION_SLIDES[0].image; }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(12,74,110,0.28) 0%, rgba(15,23,42,0.92) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '14px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      background: '#0284c7',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '4px 9px',
                      borderRadius: '99px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}>
                      <Mountain size={11} />
                      <span>{activeHill.region || 'Hill Station'}</span>
                    </span>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      color: '#bae6fd',
                      background: 'rgba(15, 23, 42, 0.72)',
                      border: '1px solid rgba(186, 230, 253, 0.4)',
                      padding: '3px 8px',
                      borderRadius: '99px',
                    }}>
                      {activeHill.badge || 'SPONSORED ADD-ON'}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: 900, color: '#ffffff', lineHeight: 1.25 }}>
                      {activeHill.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#e0f2fe', marginTop: '4px', lineHeight: 1.35 }}>
                      {activeHill.subtitle}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleSlideNavigate(activeHill.targetRoute)}
                        style={{
                          background: '#bae6fd',
                          color: '#0c4a6e',
                          border: 'none',
                          borderRadius: '20px',
                          padding: '6px 12px',
                          fontSize: '11px',
                          fontWeight: 900,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <span>{activeHill.ctaText || t('home.hillCtaFallback', 'Book Optional Add-on')}</span>
                        <ArrowRight size={12} />
                      </button>

                      {hillSlides.length > 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            aria-label="Previous Hill Station slide"
                            onClick={() => setCurrentHillIndex((prev) => (prev - 1 + hillSlides.length) % hillSlides.length)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid rgba(186,230,253,0.45)',
                              background: 'rgba(12,74,110,0.75)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronLeft size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Next Hill Station slide"
                            onClick={() => setCurrentHillIndex((prev) => (prev + 1) % hillSlides.length)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid rgba(186,230,253,0.45)',
                              background: 'rgba(12,74,110,0.75)',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {hillSlides.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '8px' }}>
                  {hillSlides.map((s, idx) => (
                    <button
                      key={s._id || idx}
                      type="button"
                      aria-label={`Hill Station slide ${idx + 1}`}
                      onClick={() => setCurrentHillIndex(idx)}
                      style={{
                        width: idx === safeHillIdx ? '20px' : '7px',
                        height: '7px',
                        borderRadius: '99px',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        background: idx === safeHillIdx ? '#0284c7' : '#bae6fd',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── Sponsored Local Partner Stores & Highway Brand Ads Slider (Admin Controlled) ── */}
        {localPartnerSlides.length > 0 && (() => {
          const safeLpIdx = currentLocalPartnerIndex % localPartnerSlides.length;
          const activeLp = localPartnerSlides[safeLpIdx] || DEFAULT_LOCAL_PARTNER_ADS[0];
          const lpImage = getImageUrl(activeLp.image) || DEFAULT_LOCAL_PARTNER_ADS[0].image;
          return (
            <div style={{ marginBottom: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                    🏪 {t('home.localPartnerAdsTitle', 'Local Stores, Pharmacy & Brand Showcase')}
                  </h2>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '1px' }}>
                    {t('home.localPartnerAdsSub', 'Travel medicines, baby essentials, water, kirana & highway brand advertisements')}
                  </div>
                </div>
                {(activeRole === 'admin' || activeRole === 'developer') && (
                  <button
                    type="button"
                    onClick={() => navigate('/developer?tab=homeCms')}
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fcd34d',
                      color: '#92400e',
                      borderRadius: '8px',
                      padding: '4px 9px',
                      fontSize: '10px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    + Manage Local Ads
                  </button>
                )}
              </div>

              <div style={{
                position: 'relative',
                borderRadius: '18px',
                overflow: 'hidden',
                height: '205px',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.14)',
                border: '1.5px solid #fed7aa',
                background: '#0f172a',
              }}>
                <img
                  src={lpImage}
                  alt={activeLp.shopName || activeLp.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.src = DEFAULT_LOCAL_PARTNER_ADS[0].image; }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(15,23,42,0.22) 0%, rgba(15,23,42,0.92) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '14px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      background: activeLp.accent || '#d97706',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '4px 9px',
                      borderRadius: '99px',
                    }}>
                      {activeLp.badge || activeLp.shopCategory || 'SPONSORED AD'}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: '#fef3c7', background: 'rgba(15,23,42,0.65)', padding: '3px 8px', borderRadius: '99px' }}>
                      {safeLpIdx + 1} / {localPartnerSlides.length}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: 900, color: '#ffffff', lineHeight: 1.25 }}>
                      {activeLp.shopName || activeLp.title}
                    </div>
                    {activeLp.title && activeLp.shopName && activeLp.title !== activeLp.shopName && (
                      <div style={{ fontSize: '12px', fontWeight: 800, color: '#fde68a', marginTop: '2px' }}>
                        {activeLp.title}
                      </div>
                    )}
                    {activeLp.address && (
                      <div style={{ fontSize: '11.5px', color: '#a7f3d0', fontWeight: 800, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} /> {activeLp.address}
                      </div>
                    )}
                    <div style={{ fontSize: '11px', color: '#e2e8f0', marginTop: '3px', lineHeight: 1.35 }}>
                      {activeLp.subtitle}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      <span style={{
                        background: 'rgba(255,255,255,0.18)',
                        color: '#ffffff',
                        borderRadius: '99px',
                        padding: '4px 10px',
                        fontSize: '10px',
                        fontWeight: 800,
                      }}>
                        {activeLp.shopCategory || 'Local Partner'} • Advertising Partner
                      </span>

                      {localPartnerSlides.length > 1 && (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            aria-label="Previous Local Partner slide"
                            onClick={() => setCurrentLocalPartnerIndex((prev) => (prev - 1 + localPartnerSlides.length) % localPartnerSlides.length)}
                            style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(15,23,42,0.65)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          >
                            <ChevronLeft size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Next Local Partner slide"
                            onClick={() => setCurrentLocalPartnerIndex((prev) => (prev + 1) % localPartnerSlides.length)}
                            style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(15,23,42,0.65)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          >
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {localPartnerSlides.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '8px' }}>
                  {localPartnerSlides.map((s, idx) => (
                    <button
                      key={s._id || idx}
                      type="button"
                      aria-label={`Local partner ad ${idx + 1}`}
                      onClick={() => setCurrentLocalPartnerIndex(idx)}
                      style={{
                        width: idx === safeLpIdx ? '20px' : '7px',
                        height: '7px',
                        borderRadius: '99px',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        background: idx === safeLpIdx ? '#d97706' : '#cbd5e1',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── Colorful "Made in India / Crafted for Bharat" Footer (Strictly Brand Pride, No Army Mixed) ── */}
        <footer
          style={{
            marginTop: '6px',
            marginBottom: '6px',
            borderRadius: '22px',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #fff7ed 0%, #fefce8 28%, #eef2ff 68%, #ecfdf5 100%)',
            border: '1.5px solid #fed7aa',
            boxShadow: '0 8px 22px rgba(234, 88, 12, 0.1)',
          }}
        >
          {/* Vibrant Tricolor Ribbon Accent */}
          <div style={{ height: '5px', background: 'linear-gradient(90deg, #f97316 0%, #ffffff 50%, #10b981 100%)' }} />

          <div style={{ padding: '20px 18px' }}>
            <div style={{
              fontSize: '30px',
              fontWeight: 900,
              letterSpacing: '-1px',
              lineHeight: 1.08,
              background: 'linear-gradient(90deg, #ea580c 0%, #6366f1 52%, #059669 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              {t('home.bharatHeadingLine1', 'Mile by Mile,')}
              <br />
              {t('home.bharatHeadingLine2', 'Crafted for Bharat.')}
            </div>

            <div style={{
              marginTop: '14px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#ffffff',
                padding: '6px 12px',
                borderRadius: '99px',
                fontSize: '12px',
                fontWeight: 900,
                boxShadow: '0 4px 10px rgba(234, 88, 12, 0.25)',
              }}>
                <Heart size={12} color="#ffffff" fill="#ffffff" />
                <span>{t('home.madeInIndia', 'Made in India 🇮🇳')}</span>
              </span>

              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: '#eef2ff',
                border: '1px solid #c7d2fe',
                color: '#4338ca',
                padding: '5px 11px',
                borderRadius: '99px',
                fontSize: '11px',
                fontWeight: 800,
              }}>
                <Sparkles size={11} color="#6366f1" />
                <span>{t('home.prideTag', 'Bharat Pride • Swadeshi Mobility')}</span>
              </span>
            </div>

            <div style={{
              marginTop: '11px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#475569',
              lineHeight: 1.45,
            }}>
              {t('home.bharatBody', 'Crafted across Bharat with joy, comfort & vibrant spirit for pilgrims, daily families and bus captains.')}
            </div>
          </div>
        </footer>

        {/* ── Separate Standalone Indian Army Salute Card (Pure Respect, Zero Official Affiliation) ── */}
        <section
          aria-label="Salute to the Indian Army"
          style={{
            marginTop: '6px',
            marginBottom: '14px',
            padding: '16px 18px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)',
            border: '1.5px solid #34d399',
            boxShadow: '0 8px 20px rgba(6, 78, 59, 0.18)',
            color: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: 'rgba(52, 211, 153, 0.18)',
                border: '1px solid rgba(52, 211, 153, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Shield size={16} color="#6ee7b7" />
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#ecfdf5' }}>
                {t('home.armyTitle', 'A Heartfelt Salute to the Indian Army')}
              </div>
            </div>

            <span style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#a7f3d0',
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(110, 231, 183, 0.35)',
              padding: '3px 9px',
              borderRadius: '99px',
            }}>
              {t('home.armyTag', 'Salute & Gratitude')}
            </span>
          </div>

          <p style={{
            margin: '10px 0 0',
            fontSize: '11.5px',
            fontWeight: 500,
            color: '#d1fae5',
            lineHeight: 1.5,
          }}>
            {t('home.armyBody', 'No official affiliation — just deepest respect & gratitude. Because of our brave Indian Army, we travel safely from city to city across Bharat.')}
          </p>
        </section>

      </div>
      <AppWalkthroughGuide user={user} activeRole={activeRole} />
    </div>
  );
};

export default HomeScreen;
