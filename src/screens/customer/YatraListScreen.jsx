// ==================== src/screens/customer/YatraListScreen.jsx (100% AUTHENTIC MOBILE APP REPLICA) ====================
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getYatraPackages } from '../../services/yatraService';
import { getYatraBookingWindowInfo, formatTourDate } from '../../utils/tripLifecycle';
import { useLanguage } from '../../context/LanguageContext';
import YatraShareModal from '../../components/YatraShareModal';
import { 
  Compass, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Star, 
  ArrowRight, 
  Search, 
  Filter, 
  Sparkles, 
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Share2
} from 'lucide-react';

const FILTERS = [
  { label: 'All', value: '' },
  { label: '🕌 Pilgrimage', value: 'pilgrimage' },
  { label: '🏛️ Heritage', value: 'heritage' },
  { label: '⛰️ Adventure', value: 'adventure' },
  { label: '🌴 Leisure', value: 'leisure' },
];

const matchesCategoryFilter = (pkgCategory, filterValue) => {
  if (!filterValue) return true;
  const cat = (pkgCategory || '').toLowerCase();
  if (filterValue === 'pilgrimage') {
    return cat === 'pilgrimage' || cat === 'religious';
  }
  return cat === filterValue;
};

const getCategoryBadgeLabel = (pkgCategory) => {
  const cat = (pkgCategory || '').toLowerCase();
  if (cat === 'religious' || cat === 'pilgrimage') return '🕌 Pilgrimage';
  if (cat === 'heritage') return '🏛️ Heritage';
  if (cat === 'adventure') return '⛰️ Adventure';
  if (cat === 'leisure') return '🌴 Leisure';
  return '✨ Tour';
};

const getFutureDateIso = (daysAhead = 5) =>
  new Date(Date.now() + 86400000 * daysAhead).toISOString().split('T')[0];

const DEFAULT_YATRAS = [
  {
    _id: 'yatra_01',
    title: 'Char Dham Deluxe Pilgrimage',
    category: 'religious',
    destinationCity: 'Badrinath & Kedarnath',
    description: '11-day AC Sleeper pilgrimage covering Yamunotri, Gangotri, Kedarnath & Badrinath with Satvik meals, hotel stay, and tour doctor.',
    coachType: 'AC Sleeper 2+1',
    departurePoint: { city: 'Haridwar', time: '06:00 AM', address: 'Haridwar Railway Station Gateway' },
    pickupPoints: ['Haridwar Railway Station', 'Rishikesh Bypass', 'Dehradun ISBT'],
    dropPoints: ['Badrinath Bus Terminal', 'Sonprayag Base', 'Haridwar Return Stand'],
    startDate: getFutureDateIso(5),
    endDate: getFutureDateIso(15),
    pricePerPerson: 18999,
    totalSeats: 40,
    bookedSeats: 16,
    images: ['https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=600&auto=format&fit=crop&q=80'],
    highlights: ['VIP Darshan Assist', 'AC Sleeper Coach', 'Helicopter Option', 'Pure Veg Meals'],
    rating: 4.9,
    confirmationMode: 'auto',
    status: 'active',
  },
  {
    _id: 'yatra_02',
    title: 'Jyotirlinga Darshan Corridor',
    category: 'religious',
    destinationCity: 'Ujjain & Omkareshwar',
    description: 'Overnight sleeper corridor tour with Mahakal Bhasma Aarti pass, Narmada Ghat cruise, and pure veg / Jain meal plan.',
    coachType: 'Multi-Axle Volvo Sleeper',
    departurePoint: { city: 'Indore', time: '07:30 AM', address: 'Vijay Nagar Bus Terminal' },
    pickupPoints: ['Indore Vijay Nagar', 'Indore Sarwate Stand', 'Dewas Naka'],
    dropPoints: ['Mahakal Corridor Gate', 'Omkareshwar Temple Parking', 'Indore Return'],
    startDate: getFutureDateIso(8),
    endDate: getFutureDateIso(12),
    pricePerPerson: 8999,
    totalSeats: 40,
    bookedSeats: 18,
    images: ['https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=600&auto=format&fit=crop&q=80'],
    highlights: ['Bhasma Aarti Access', 'Night Sleeper Berths', 'Temple Transfers', 'Jain Food Available'],
    rating: 4.8,
    confirmationMode: 'auto',
    status: 'active',
  },
  {
    _id: 'yatra_03',
    title: 'Pachmari Highland Nature Retreat',
    category: 'adventure',
    destinationCity: 'Pachmari Hill Station',
    description: 'Guided highland retreat covering Bee Falls, Dhoopgarh Sunset, luxury camp stay, bonfire, and all-inclusive meals.',
    coachType: 'AC Sleeper 2+1',
    departurePoint: { city: 'Bhopal', time: '05:30 AM', address: 'Bhopal ISBT Gate 2' },
    pickupPoints: ['Bhopal ISBT', 'Habibganj Naka', 'Mandideep Bypass'],
    dropPoints: ['Pachmarhi Main Stand', 'Satpura Eco Camp', 'Bhopal ISBT'],
    startDate: getFutureDateIso(11),
    endDate: getFutureDateIso(14),
    pricePerPerson: 6499,
    totalSeats: 40,
    bookedSeats: 14,
    images: ['https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80'],
    highlights: ['Waterfall Trekking', 'Luxury Tent Stay', 'Bonfire & Stargazing', 'All Meals Included'],
    rating: 4.7,
    confirmationMode: 'manual',
    status: 'active',
  },
  {
    _id: 'yatra_04',
    title: 'Kashi Vishwanath & Ayodhya Ram Mandir Darshan',
    category: 'heritage',
    destinationCity: 'Varanasi & Ayodhya',
    description: 'Heritage & spiritual sleeper journey with Ganga Aarti boat cruise, Ram Mandir VIP darshan assist, and local guide.',
    coachType: 'AC Volvo Sleeper',
    departurePoint: { city: 'Jabalpur', time: '08:00 PM', address: 'Jabalpur ISBT Damoh Naka' },
    pickupPoints: ['Jabalpur ISBT', 'Katni New Bus Stand', 'Maihar Bypass', 'Rewa Old Stand'],
    dropPoints: ['Ayodhya Dham Parking', 'Varanasi Dashashwamedh Ghat', 'Jabalpur ISBT'],
    startDate: getFutureDateIso(16),
    endDate: getFutureDateIso(20),
    pricePerPerson: 11499,
    totalSeats: 40,
    bookedSeats: 20,
    images: ['https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=600&auto=format&fit=crop&q=80'],
    highlights: ['Ganga Aarti Boat Cruise', 'Ram Mandir VIP Pass', 'AC Volvo Sleeper', 'Guide Assist'],
    rating: 4.9,
    confirmationMode: 'manual',
    status: 'active',
  },
];

const YATRA_STORAGE_KEY = 'nightbus_owner_yatra_packages';

const loadOwnerGeneratedYatras = () => {
  try {
    const raw = localStorage.getItem(YATRA_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const mergeYatraPackages = (...lists) => {
  const seen = new Set();
  const merged = [];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item) continue;
      const key = item._id || item.title;
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      merged.push(item);
    }
  }
  return merged;
};

const YatraListScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const user = useSelector((state) => state.auth.user);
  const [sharePkg, setSharePkg] = useState(null);

  useEffect(() => {
    try {
      const refParam = new URLSearchParams(location.search).get('ref');
      if (refParam) {
        localStorage.setItem('nightbus_applied_referral', refParam);
      }
    } catch {}
  }, [location.search]);

  const [packages, setPackages] = useState(() =>
    mergeYatraPackages(loadOwnerGeneratedYatras(), DEFAULT_YATRAS)
  );
  const [filtered, setFiltered] = useState(() =>
    mergeYatraPackages(loadOwnerGeneratedYatras(), DEFAULT_YATRAS)
  );
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadPackages();
  }, []);

  useEffect(() => {
    let list = [...packages];
    if (activeFilter) {
      list = list.filter((p) => matchesCategoryFilter(p.category, activeFilter));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.destinationCity?.toLowerCase().includes(q) ||
          p.departurePoint?.city?.toLowerCase().includes(q)
      );
    }
    setFiltered(list);
  }, [packages, activeFilter, search]);

  const loadPackages = async () => {
    setLoading(true);
    const ownerLocal = loadOwnerGeneratedYatras();
    try {
      const res = await getYatraPackages();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setPackages(mergeYatraPackages(ownerLocal, res.data, DEFAULT_YATRAS));
      } else {
        setPackages(mergeYatraPackages(ownerLocal, DEFAULT_YATRAS));
      }
    } catch (e) {
      console.warn('Using seeded + owner yatra tours:', e);
      setPackages(mergeYatraPackages(ownerLocal, DEFAULT_YATRAS));
    } finally {
      setLoading(false);
    }
  };

  const getDuration = (start, end) => {
    if (!start || !end) return 'Multi-Day';
    const diff = Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)) + 1;
    return `${diff} Days / ${diff - 1} Nights`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', minHeight: '100%' }}>
      {/* ── Native Purple Header ────────────────────────────────────────── */}
      <div style={{
        backgroundColor: '#4f46e5',
        padding: '22px 18px 24px',
        color: '#ffffff',
        borderBottomLeftRadius: '26px',
        borderBottomRightRadius: '26px',
        boxShadow: '0 4px 15px rgba(79, 70, 229, 0.25)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => navigate('/')}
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
              <h1 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>
                {t('yatra.title', 'Yatra & Pilgrimage Tours 🛕')}
              </h1>
              <p style={{ fontSize: '12px', color: '#c7d2fe', margin: '2px 0 0' }}>
                {t('yatra.sub', 'Curated spiritual journeys with overnight berths & VIP darshan')}
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar Input */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        }}>
          <Search size={16} color="#6366f1" />
          <input
            type="text"
            placeholder={t('yatra.searchPlaceholder', 'Search shrine, destination or city...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              width: '100%',
              fontSize: '13px',
              fontWeight: 600,
              color: '#0f172a',
              background: 'transparent',
            }}
          />
        </div>
      </div>

      {/* ── Category Filters Row ────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '14px 16px 8px',
      }}>
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.value;
          const filterLabel =
            f.value === ''
              ? t('yatra.filterAll', 'All')
              : f.value === 'pilgrimage'
                ? t('yatra.filterPilgrimage', f.label)
                : f.value === 'heritage'
                  ? t('yatra.filterHeritage', f.label)
                  : f.value === 'adventure'
                    ? t('yatra.filterAdventure', f.label)
                    : t('yatra.filterLeisure', f.label);
          const count = f.value
            ? packages.filter((p) => matchesCategoryFilter(p.category, f.value)).length
            : packages.length;
          return (
            <button
              key={f.value || 'all'}
              type="button"
              onClick={() => setActiveFilter(f.value)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 13px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 800,
                border: isActive ? '1.5px solid #4f46e5' : '1.5px solid #e2e8f0',
                cursor: 'pointer',
                backgroundColor: isActive ? '#4f46e5' : '#ffffff',
                color: isActive ? '#ffffff' : '#334155',
                boxShadow: isActive ? '0 3px 10px rgba(79, 70, 229, 0.24)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{filterLabel}</span>
              <span style={{
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : '#f1f5f9',
                color: isActive ? '#ffffff' : '#64748b',
                padding: '1px 6px',
                borderRadius: '10px',
                fontSize: '10.5px',
                fontWeight: 800,
              }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Yatra Packages List ─────────────────────────────────────────── */}
      <div style={{ padding: '10px 16px 100px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filtered.length === 0 ? (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            padding: '30px 20px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}>
            <Compass size={40} color="#cbd5e1" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>No Tours Found</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              Try searching with another destination keyword.
            </div>
          </div>
        ) : (
          filtered.map((item) => {
            const windowInfo = getYatraBookingWindowInfo(item);
            const seatsLeft = windowInfo.seatsLeft;
            const isFull = seatsLeft <= 0;
            const heroImage = item.images?.[0] || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80';

            return (
              <div
                key={item._id}
                onClick={() => navigate(`/yatra/${item._id}`)}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.06)',
                  cursor: 'pointer',
                  border: '1px solid #f1f5f9',
                  transition: 'transform 0.15s ease',
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                {/* Image Banner */}
                <div style={{ position: 'relative', height: '150px', width: '100%', overflow: 'hidden' }}>
                  <img
                    src={heroImage}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80';
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.7) 100%)',
                  }} />

                  {/* Badges on Hero */}
                  <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
                    <span style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      color: '#4f46e5',
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: 800,
                      textTransform: 'capitalize',
                    }}>
                      {getCategoryBadgeLabel(item.category)}
                    </span>
                  </div>

                  <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                    <span style={{
                      backgroundColor: isFull ? '#ef4444' : '#10b981',
                      color: '#ffffff',
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: 800,
                    }}>
                      {isFull ? 'Full' : `${seatsLeft} Berths Left`}
                    </span>
                  </div>

                  {/* Title overlay */}
                  <div style={{ position: 'absolute', bottom: '12px', left: '14px', right: '14px' }}>
                    <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 900, lineHeight: 1.2 }}>
                      {item.title}
                    </div>
                    <div style={{ color: '#c7d2fe', fontSize: '12px', fontWeight: 600, marginTop: '2px' }}>
                      {item.destinationCity} • {getDuration(item.startDate, item.endDate)}
                    </div>
                  </div>
                </div>

                {/* Card Content Body */}
                <div style={{ padding: '14px 16px' }}>
                  {/* Schedule Details */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '6px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #f1f5f9',
                    fontSize: '12px',
                    color: '#64748b',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} color="#6366f1" />
                      <span style={{ fontWeight: 700, color: '#334155' }}>
                        {formatTourDate(item.startDate)} → {formatTourDate(item.endDate)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={13} color="#f59e0b" />
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>
                        {item.departurePoint?.time || '06:00 AM'} • From {item.departurePoint?.city}
                      </span>
                    </div>
                  </div>

                  {/* Confirmation Mode & Coach Seat Layout Indicator */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                    <span style={{
                      backgroundColor: item.confirmationMode === 'manual' ? '#fffbeb' : '#ecfdf5',
                      color: item.confirmationMode === 'manual' ? '#b45309' : '#059669',
                      border: item.confirmationMode === 'manual' ? '1px solid #fde68a' : '1px solid #a7f3d0',
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '10.5px',
                      fontWeight: 800,
                    }}>
                      {item.confirmationMode === 'manual' ? '⏳ Manual Owner Approval' : '⚡ Auto-Confirmation'}
                    </span>

                    <span style={{
                      backgroundColor: '#eef2ff',
                      color: '#4338ca',
                      border: '1px solid #c7d2fe',
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '10.5px',
                      fontWeight: 800,
                    }}>
                      🪑 Seat Layout Available
                    </span>
                  </div>

                  {/* Full Tour Details + Pickup & Drop Points */}
                  {item.description && (
                    <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45, margin: '8px 0 8px' }}>
                      {item.description}
                    </p>
                  )}

                  <div style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '9px 11px',
                    margin: '8px 0 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '11.5px',
                  }}>
                    <div>
                      <span style={{ fontWeight: 800, color: '#059669' }}>🟢 {t('yatra.pickupPoints', 'Pickup Points')}: </span>
                      <span style={{ color: '#334155', fontWeight: 600 }}>
                        {(item.pickupPoints && item.pickupPoints.length > 0
                          ? item.pickupPoints
                          : [item.departurePoint?.address || `${item.departurePoint?.city || 'Origin'} Main Stand`]
                        ).join(' • ')}
                      </span>
                    </div>
                    <div>
                      <span style={{ fontWeight: 800, color: '#dc2626' }}>🔴 {t('yatra.dropPoints', 'Drop Points')}: </span>
                      <span style={{ color: '#334155', fontWeight: 600 }}>
                        {(item.dropPoints && item.dropPoints.length > 0
                          ? item.dropPoints
                          : [`${item.destinationCity || 'Shrine'} Main Gate`, `${item.departurePoint?.city || 'Origin'} Return Stand`]
                        ).join(' • ')}
                      </span>
                    </div>
                  </div>

                  {/* Highlights Chips */}
                  {item.highlights && item.highlights.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '8px 0 12px' }}>
                      {item.highlights.map((h, i) => (
                        <span
                          key={i}
                          style={{
                            backgroundColor: '#f1f5f9',
                            color: '#475569',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          ✓ {h}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Pricing and Action Button */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                        {t('yatra.perPilgrim', 'All-Inclusive Per Pilgrim')}
                      </span>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: '#059669' }}>
                        ₹{item.pricePerPerson?.toLocaleString()}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSharePkg(item);
                        }}
                        title="Share Yatra with Referral Link"
                        style={{
                          backgroundColor: '#eef2ff',
                          color: '#4338ca',
                          border: '1px solid #c7d2fe',
                          borderRadius: '12px',
                          padding: '10px 12px',
                          fontSize: '12.5px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          cursor: 'pointer',
                        }}
                      >
                        <Share2 size={14} />
                        <span>Share</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/yatra/${item._id}`);
                        }}
                        style={{
                          backgroundColor: windowInfo.isBookingClosed ? '#e2e8f0' : '#4f46e5',
                          color: windowInfo.isBookingClosed ? '#64748b' : '#ffffff',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '10px 16px',
                          fontSize: '13px',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                          boxShadow: windowInfo.isBookingClosed ? 'none' : '0 2px 8px rgba(79, 70, 229, 0.3)',
                        }}
                      >
                        <span>{windowInfo.isBookingClosed ? t('yatra.bookingClosed', windowInfo.statusLabel) : t('yatra.bookNow', 'View & Book')}</span>
                        {!windowInfo.isBookingClosed && <ArrowRight size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {sharePkg && (
        <YatraShareModal pkg={sharePkg} user={user} onClose={() => setSharePkg(null)} />
      )}
    </div>
  );
};

export default YatraListScreen;
