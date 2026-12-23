// ==================== src/screens/customer/RentalRequestScreen.jsx ====================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLanguage } from '../../context/LanguageContext';
import RentalChatModal, { formatPrettyDateTime } from '../../components/RentalChatModal';
import {
  MapPin,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Snowflake,
  Luggage,
  IndianRupee,
  Car,
  Wrench,
  Droplets,
  Settings,
  Building2,
  Camera,
  Music,
  Flower2,
  X,
  Clock,
  Navigation,
  MessageSquare,
  ShieldCheck,
  QrCode,
  Banknote
} from 'lucide-react';

const RENTAL_CHATS_STORAGE_KEY = 'nightbus_rental_chats_v1';

const COACH_OPTIONS_BY_AC = {
  AC: ['AC Sleeper (2+1)', 'AC Seater (2+2)', 'AC Semi-Sleeper / Seater', 'AC Volvo Multi-Axle', 'AC Mini Luxury Coach'],
  'Non-AC': ['Non-AC Seater (Push-Back)', 'Non-AC Standard Seater', 'Non-AC Sleeper (2+1)', 'Non-AC Express Bus', 'Non-AC Mini Bus'],
};

const LUGGAGE_TYPE_OPTIONS = [
  'Suitcases & Trolley Bags (Belly Boot)',
  'Wedding Trunks & Heavy Boxes (Roof + Boot)',
  'Pilgrimage Bags & Ration Supplies',
  'Corporate / Event Equipment',
  'Light Handbags / Backpacks Only',
];

const QUICK_TIME_SLOTS = [
  { label: '08:00 AM', value: '08:00' },
  { label: '11:00 AM', value: '11:00' },
  { label: '03:00 PM', value: '15:00' },
  { label: '07:30 PM', value: '19:30' },
];

const CHARTER_BUDGET_PRESETS = ['25000', '40000', '60000', '90000'];
const SERVICE_BUDGET_PRESETS = ['500', '1500', '3000', '5000', '10000'];

const ADDITIONAL_SERVICES_CATALOG = [
  {
    id: 'taxi',
    icon: Car,
    accent: '#0284c7',
    bg: '#e0f2fe',
    badge: 'Cab & Chauffeur',
    companyName: 'NightBus City & Highway Cabs',
    titleKey: 'marketplace.taxiTitle',
    defaultTitle: 'Taxi & Driver Service',
    desc: 'City cabs, airport drops, hill-station SUVs & experienced highway drivers.',
    photo: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&auto=format&fit=crop&q=80',
    options: ['Sedan / Dzire Cab', 'Innova / Ertiga 7-Seater', 'Hire Personal Driver Only', 'Outstation Hill Cab'],
  },
  {
    id: 'tyre',
    icon: Wrench,
    accent: '#dc2626',
    bg: '#fee2e2',
    badge: '24x7 Flat Tyre + N₂',
    companyName: 'Highway Tyre & N₂ Workshop',
    titleKey: 'marketplace.tyreTitle',
    defaultTitle: 'Flat Tyre Workshop & 24x7 Assistance',
    desc: 'टायर पंचर एवं नाइट्रोजन एयर सहायता • On-spot puncture repair van or nearest shop with Nitrogen (N₂) air.',
    photo: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&auto=format&fit=crop&q=80',
    hasVehicleField: true,
    hasNitrogen: true,
    options: ['Heavy Bus / Coach Tyre', 'SUV / Car Tubeless Puncture', 'Stepney Swap & Jack Assist', 'Nitrogen Air Filling & Balance'],
  },
  {
    id: 'wash',
    icon: Droplets,
    accent: '#0d9488',
    bg: '#ccfbf1',
    badge: 'Nearest Bay',
    companyName: 'Express Foam & Wash Hub',
    titleKey: 'marketplace.washTitle',
    defaultTitle: 'Bus & Vehicle Washing Center',
    desc: 'Select exterior body, interior, front glass, foam/water wash or polish items with vendor rate menu.',
    photo: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=600&auto=format&fit=crop&q=80',
    hasVehicleField: true,
    multiChecks: [
      'Exterior Body Wash (₹600)',
      'Deep Interior Clean (₹450)',
      'Front Cabin & Glass (₹200)',
      'Foam & Shampoo Wash (₹350)',
      'Water Jet Underbody (₹300)',
      'Polish & Tyre Shine (₹250)',
    ],
    options: ['Full Sleeper Coach Exterior + Interior', 'Exterior Body + Water Jet Only', 'SUV / Car Foam Wash', 'Steam Cabin Sanitization'],
  },
  {
    id: 'autoparts',
    icon: Settings,
    accent: '#d97706',
    bg: '#fef3c7',
    badge: 'Spare Parts',
    companyName: 'Bharat Auto Spares & Mechanic',
    titleKey: 'marketplace.partsTitle',
    defaultTitle: 'Auto Parts & Breakdown Help',
    desc: 'Genuine bus/car belts, filters, coolant, battery jump-start & mechanic support.',
    photo: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&auto=format&fit=crop&q=80',
    options: ['Battery / Alternator Support', 'AC Belt / Coolant / Hose', 'Brake Pad / Air Pipe', 'Full Mechanic Dispatch'],
  },
  {
    id: 'hotel',
    icon: Building2,
    accent: '#7c3aed',
    bg: '#ede9fe',
    badge: 'Photos & Rooms',
    companyName: 'Royal Yatri Stay & Banquet',
    titleKey: 'marketplace.hotelTitle',
    defaultTitle: 'Hotel & Banquet / Venue',
    desc: 'Verified family rooms, dharamshalas & marriage banquet halls with real photos.',
    photo: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80',
    options: ['AC Deluxe Family Room', 'Group Dormitory / Pilgrims Hall', 'Marriage Banquet & Lawn Venue'],
  },
  {
    id: 'photographer',
    icon: Camera,
    accent: '#db2777',
    bg: '#fce7f3',
    badge: 'Candid & Drone',
    companyName: 'Candid Lens & Drone Studio',
    titleKey: 'marketplace.photoTitle',
    defaultTitle: 'Photographer & Video',
    desc: 'Wedding shoots, pre-wedding, yatra group reel & drone coverage by date & venue.',
    photo: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
    options: ['Candid Photo + 4K Video', 'Drone Aerial Coverage', '1-Day Family Tour Photographer'],
  },
  {
    id: 'dhol_dj',
    icon: Music,
    accent: '#ea580c',
    bg: '#ffedd5',
    badge: 'Baraat Combo',
    companyName: 'Dhol Dhamal Party & DJ Events',
    titleKey: 'marketplace.dholTitle',
    defaultTitle: 'Dhol • DJ • Band Baaja • Ghodi',
    desc: 'Complete Baraat & festive sound package: DJ truck, Punjabi Dhol, Band & Ghodi.',
    photo: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    multiChecks: ['Dhol Party', 'DJ Sound & Lighting', 'Brass Band Baaja', 'Decorated Ghodi & Baggi'],
    options: ['Full Baraat Mega Combo', 'Dhol + Ghodi Only', 'DJ Night Setup'],
  },
  {
    id: 'events_decor',
    icon: Flower2,
    accent: '#059669',
    bg: '#d1fae5',
    badge: 'Wedding & Events',
    companyName: 'Shubh Floral & Wedding Planners',
    titleKey: 'marketplace.eventTitle',
    defaultTitle: 'Event Organizer & Flower Decor',
    desc: 'Stage floral decor, car decoration, catering coordination & full event management.',
    photo: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&auto=format&fit=crop&q=80',
    options: ['Fresh Marigold & Rose Stage Decor', 'Wedding Car Floral Setup', 'End-to-End Event Management'],
  },
];

const loadStoredChats = () => {
  try {
    const raw = localStorage.getItem(RENTAL_CHATS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const RentalRequestScreen = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user, activeRole } = useSelector((state) => state.auth);
  const [isCharterExpanded, setIsCharterExpanded] = useState(true);
  const [needSeparateLoader, setNeedSeparateLoader] = useState(false);

  const [chatThreads, setChatThreads] = useState(() => loadStoredChats());
  const [activeChatId, setActiveChatId] = useState(null);

  const [activeService, setActiveService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    location: '',
    vehicleNumber: '',
    date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    time: '10:00',
    selectedOption: '',
    serviceMode: 'on_spot',
    needNitrogen: false,
    extras: [],
    minBudget: '',
    maxBudget: '3000',
    notes: '',
  });
  const [serviceBudgetError, setServiceBudgetError] = useState('');
  const [gpsStatus, setGpsStatus] = useState('');

  // Full Bus Charter State
  const [purpose, setPurpose] = useState('Wedding / Family Function');
  const [source, setSource] = useState('Bhopal');
  const [destination, setDestination] = useState('Pachmarhi Hill Station');
  const [departureDate, setDepartureDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [departureTime, setDepartureTime] = useState('08:30');
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  );
  const [requiredSeats, setRequiredSeats] = useState(40);
  const [acPreference, setAcPreference] = useState('AC');
  const [busType, setBusType] = useState(COACH_OPTIONS_BY_AC.AC[0]);
  const [luggageNeed, setLuggageNeed] = useState('With Luggage');
  const [luggageType, setLuggageType] = useState(LUGGAGE_TYPE_OPTIONS[0]);
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('45000');
  const [budgetError, setBudgetError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const persistChats = (nextThreads) => {
    setChatThreads(nextThreads);
    try {
      localStorage.setItem(RENTAL_CHATS_STORAGE_KEY, JSON.stringify(nextThreads.slice(0, 25)));
    } catch {}
  };

  const handleUpdateChatThread = (updatedThread) => {
    const exists = chatThreads.some((c) => c.id === updatedThread.id);
    const nextThreads = exists
      ? chatThreads.map((c) => (c.id === updatedThread.id ? updatedThread : c))
      : [updatedThread, ...chatThreads];
    persistChats(nextThreads);
  };

  const createChatThread = ({
    id,
    title,
    date,
    time,
    location,
    vehicleNumber = '',
    serviceCategory = 'default',
    maxBudgetNum,
    summaryText,
    partnerDefaultName,
    partnerDefaultUpi,
  }) => {
    const initialQuote = maxBudgetNum && maxBudgetNum > 500 ? Math.round(maxBudgetNum * 0.92) : 2500;
    const newThread = {
      id,
      title,
      date,
      time,
      location,
      vehicleNumber,
      serviceCategory,
      maxBudgetNum: maxBudgetNum || null,
      latestQuote: initialQuote,
      agreedAmount: null,
      paymentStatus: 'unpaid',
      paymentMethod: null,
      paymentRef: null,
      status: 'negotiating',
      partnerProfile: {
        name: partnerDefaultName,
        upiId: partnerDefaultUpi,
        gatewayLabel: 'NightBus Instant UPI / Razorpay',
        customQrImage: '',
      },
      messages: [
        {
          id: `msg-${Date.now()}-1`,
          sender: 'customer',
          senderName: 'You (Customer)',
          type: 'text',
          text: summaryText,
          timestamp: new Date().toISOString(),
        },
        {
          id: `msg-${Date.now()}-2`,
          sender: 'partner',
          senderName: partnerDefaultName,
          type: 'quote',
          amount: initialQuote,
          text: `Hi! We checked your date & route. We can confirm this within your budget at ₹${initialQuote.toLocaleString('en-IN')}. Accept below or propose your budget — Company/Driver QR & Cash options are ready right here in chat!`,
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const nextThreads = [newThread, ...chatThreads];
    persistChats(nextThreads);
    setActiveChatId(newThread.id);
    return newThread;
  };

  const handleOpenServiceModal = (srv) => {
    setActiveService(srv);
    setGpsStatus('');
    setServiceBudgetError('');
    setServiceForm({
      location: '',
      vehicleNumber: '',
      date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      time: '10:00',
      selectedOption: srv.options?.[0] || '',
      serviceMode: 'on_spot',
      needNitrogen: Boolean(srv.hasNitrogen),
      extras: srv.multiChecks ? [...srv.multiChecks.slice(0, 2)] : [],
      minBudget: '',
      maxBudget: srv.id === 'hotel' || srv.id === 'dhol_dj' || srv.id === 'events_decor' ? '15000' : srv.id === 'wash' ? '1500' : '3000',
      notes: '',
    });
  };

  const handleDetectGpsLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('GPS unavailable — please type highway/city location.');
      return;
    }
    setGpsStatus('Detecting live GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsStr = `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
        setServiceForm((prev) => ({ ...prev, location: coordsStr }));
        setGpsStatus('Live GPS pinned!');
      },
      () => {
        setGpsStatus('Permission denied — enter nearby landmark.');
      },
      { timeout: 3000 }
    );
  };

  const handleSubmitMarketplaceService = (e) => {
    e.preventDefault();
    if (!activeService) return;

    const minVal = serviceForm.minBudget.trim() ? Number(serviceForm.minBudget.replace(/[^\d]/g, '')) : null;
    const maxVal = serviceForm.maxBudget.trim() ? Number(serviceForm.maxBudget.replace(/[^\d]/g, '')) : null;
    if (minVal && maxVal && minVal > maxVal) {
      setServiceBudgetError('Minimum budget cannot exceed maximum budget.');
      return;
    }
    setServiceBudgetError('');

    const reqId = `CHAT-${Date.now().toString().slice(-5)}`;
    const serviceTitle = t(activeService.titleKey, activeService.defaultTitle);
    const reqRecord = {
      id: reqId,
      serviceId: activeService.id,
      serviceName: serviceTitle,
      ...serviceForm,
      createdAt: new Date().toISOString(),
    };
    try {
      const raw = localStorage.getItem('nightbus_marketplace_service_requests');
      const prev = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        'nightbus_marketplace_service_requests',
        JSON.stringify([reqRecord, ...(Array.isArray(prev) ? prev : [])].slice(0, 30))
      );
    } catch {}

    const partnerLabel =
      activeRole === 'provider' && user?.companyName
        ? user.companyName
        : activeService.companyName || `${activeService.badge} Partner`;

    const cleanVehicle = serviceForm.vehicleNumber.trim().toUpperCase();
    const summary = [
      `📌 Service: ${serviceTitle} (${serviceForm.selectedOption})`,
      cleanVehicle ? `🚌 Vehicle No: ${cleanVehicle}` : '',
      `📅 Schedule: ${formatPrettyDateTime(serviceForm.date, serviceForm.time)}`,
      `📍 Location: ${serviceForm.location || 'Pinned Location'}`,
      `💰 Max Budget: ${maxVal ? `₹${maxVal.toLocaleString('en-IN')}` : 'Open for quote'}${minVal ? ` (Min ₹${minVal.toLocaleString('en-IN')})` : ''}`,
      serviceForm.extras?.length ? `✨ Selected Items: ${serviceForm.extras.join(', ')}` : '',
      serviceForm.notes ? `📝 Notes: ${serviceForm.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const svcCat = activeService.id;
    const svcUpi = `${activeService.id}.partner@upi`;
    setActiveService(null);
    createChatThread({
      id: reqId,
      title: serviceTitle,
      date: serviceForm.date,
      time: serviceForm.time,
      location: serviceForm.location,
      vehicleNumber: cleanVehicle,
      serviceCategory: svcCat,
      maxBudgetNum: maxVal,
      summaryText: summary,
      partnerDefaultName: partnerLabel,
      partnerDefaultUpi: svcUpi,
    });
  };

  const handleAcSelect = (mode) => {
    setAcPreference(mode);
    setBusType(COACH_OPTIONS_BY_AC[mode][0]);
  };

  const handleLuggageNeedSelect = (mode) => {
    setLuggageNeed(mode);
    if (mode === 'No Extra Luggage') {
      setLuggageType('Light Handbags / Backpacks Only');
    } else if (luggageType === 'Light Handbags / Backpacks Only') {
      setLuggageType(LUGGAGE_TYPE_OPTIONS[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const minVal = minBudget.trim() ? Number(minBudget.replace(/[^\d.]/g, '')) : null;
    const maxVal = maxBudget.trim() ? Number(maxBudget.replace(/[^\d.]/g, '')) : null;
    if (minVal !== null && maxVal !== null && !Number.isNaN(minVal) && !Number.isNaN(maxVal) && minVal > maxVal) {
      setBudgetError('Minimum budget cannot exceed maximum budget.');
      return;
    }
    setBudgetError('');

    const reqId = `RENT-${Date.now().toString().slice(-5)}`;
    const newReq = {
      id: reqId,
      purpose,
      source: source.trim(),
      destination: destination.trim(),
      departureDate,
      departureTime,
      returnDate,
      requiredSeats,
      acPreference,
      busType,
      luggageNeed,
      luggageType,
      minBudget: minBudget.trim(),
      maxBudget: maxBudget.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const existingRaw = localStorage.getItem('nightbus_customer_rental_requests');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const updated = Array.isArray(existing) ? [newReq, ...existing] : [newReq];
      localStorage.setItem('nightbus_customer_rental_requests', JSON.stringify(updated));
    } catch {}

    const summary = [
      `🚌 Full Bus Charter: ${source.trim()} → ${destination.trim()} (${purpose})`,
      `📅 Departure: ${formatPrettyDateTime(departureDate, departureTime)} | Return: ${formatPrettyDateTime(returnDate, '')}`,
      `💺 Coach: ${requiredSeats} Seats • ${acPreference} (${busType})`,
      `🧳 Luggage: ${luggageNeed} (${luggageType})${needSeparateLoader ? ' + SEPARATE LUGGAGE LOADER NEEDED' : ''}`,
      `💰 Budget Range: ${minVal ? `₹${minVal.toLocaleString('en-IN')}` : 'Any'} – ${maxVal ? `₹${maxVal.toLocaleString('en-IN')} Max` : 'Open'}`,
    ].join('\n');

    setSubmittedRequest(newReq);
    createChatThread({
      id: reqId,
      title: `Bus Charter: ${source.trim()} → ${destination.trim()}`,
      date: departureDate,
      time: departureTime,
      location: `${source.trim()} to ${destination.trim()}`,
      maxBudgetNum: maxVal || minVal || 45000,
      summaryText: summary,
      partnerDefaultName: 'NightBus Fleet Operator Desk',
      partnerDefaultUpi: 'nightbus.fleet@upi',
    });
  };

  const activeChatThread = chatThreads.find((c) => c.id === activeChatId) || null;

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', padding: '18px 16px 90px' }}>
      {/* Colorful Gradient Hero Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4338ca 0%, #7c3aed 55%, #ec4899 100%)',
          borderRadius: '22px',
          padding: '20px',
          color: '#ffffff',
          marginBottom: '18px',
          boxShadow: '0 14px 32px rgba(79, 70, 229, 0.25)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 900,
                  background: 'rgba(255,255,255,0.2)',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <ShieldCheck size={12} /> 100% Private In-App Chat • Phone Hidden
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 900,
                  background: '#fef3c7',
                  color: '#92400e',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <QrCode size={12} /> Company QR • Gateway • Cash in Chat
              </span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, margin: '10px 0 4px', color: '#ffffff' }}>
              {t('marketplace.title', 'Full Bus Charter & On-Demand Services')}
            </h1>
            <p style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.9)', margin: 0, lineHeight: 1.45 }}>
              {t(
                'marketplace.sub',
                'Set your schedule & max budget, negotiate directly in private chat without sharing phone numbers, and pay via Company/Driver QR, Online Gateway, or Cash.'
              )}
            </p>
          </div>

          {chatThreads.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveChatId(chatThreads[0].id)}
              style={{
                background: '#ffffff',
                color: '#4338ca',
                border: 'none',
                borderRadius: '14px',
                padding: '10px 14px',
                fontSize: '12px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 6px 14px rgba(15, 23, 42, 0.2)',
              }}
            >
              <MessageSquare size={15} /> Open Latest Chat ({chatThreads.length})
            </button>
          )}
        </div>
      </div>

      {/* Active Negotiation & Payment Chats Strip */}
      {chatThreads.length > 0 && (
        <div
          style={{
            background: '#ffffff',
            border: '1.5px solid #c7d2fe',
            borderRadius: '18px',
            padding: '14px',
            marginBottom: '20px',
            boxShadow: '0 6px 18px rgba(79, 70, 229, 0.08)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ fontSize: '13px', fontWeight: 900, color: '#312e81', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MessageSquare size={16} color="#4f46e5" />
              <span>Your Negotiation & Payment Chats</span>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748b' }}>
              {chatThreads.length} active {chatThreads.length === 1 ? 'thread' : 'threads'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))', gap: '10px' }}>
            {chatThreads.slice(0, 6).map((c) => {
              const isDone = c.paymentStatus === 'paid' || c.paymentStatus === 'cash_confirmed';
              return (
                <div
                  key={c.id}
                  onClick={() => setActiveChatId(c.id)}
                  style={{
                    background: isDone ? '#ecfdf5' : '#f8fafc',
                    border: isDone ? '1.5px solid #34d399' : '1.5px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '11px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '5px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 900, color: '#4f46e5' }}>{c.id}</span>
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 900,
                        padding: '2px 7px',
                        borderRadius: '99px',
                        background: isDone ? '#10b981' : '#fef3c7',
                        color: isDone ? '#ffffff' : '#92400e',
                      }}
                    >
                      {c.paymentMethod === 'cash'
                        ? '💵 Cash Confirmed'
                        : c.paymentStatus === 'paid'
                        ? '✅ Paid in Chat'
                        : c.agreedAmount
                        ? `🤝 ₹${c.agreedAmount}`
                        : '💬 Negotiating'}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a' }}>{c.title}</div>
                  <div style={{ fontSize: '11px', color: '#475569' }}>{formatPrettyDateTime(c.date, c.time)}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', fontSize: '11px', fontWeight: 800 }}>
                    <span style={{ color: '#059669' }}>
                      Max: {c.maxBudgetNum ? `₹${c.maxBudgetNum.toLocaleString('en-IN')}` : 'Open'}
                    </span>
                    <span style={{ color: '#4338ca' }}>Open Chat →</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Minimize / Maximize Bus Registration Form Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#ffffff',
        border: '1.5px solid #cbd5e1',
        borderRadius: '16px',
        padding: '10px 14px',
        marginBottom: '12px',
        gap: '10px',
      }}>
        <div>
          <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
            🚌 Bus Charter Registration Form
          </div>
          <div style={{ fontSize: '11px', color: '#64748b' }}>
            {isCharterExpanded
              ? 'Fill charter details or minimize to jump directly to Marketplace services'
              : 'Minimized — click Maximize to fill or edit your bus charter form'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsCharterExpanded((v) => !v)}
          style={{
            background: isCharterExpanded ? '#f1f5f9' : '#4f46e5',
            color: isCharterExpanded ? '#334155' : '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            padding: '7px 12px',
            fontSize: '11.5px',
            fontWeight: 800,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {isCharterExpanded ? 'Minimize Form ▲' : 'Maximize Form ▼'}
        </button>
      </div>

      {isCharterExpanded && (submittedRequest ? (
        <div
          className="animate-fade-in"
          style={{
            padding: '28px 20px',
            textAlign: 'center',
            background: 'linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%)',
            border: '2px solid #86efac',
            borderRadius: '22px',
            boxShadow: '0 12px 30px rgba(16, 185, 129, 0.12)',
          }}
        >
          <div
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              background: '#dcfce7',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px',
            }}
          >
            <CheckCircle2 size={32} color="#10b981" />
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#065f46', marginBottom: '6px' }}>
            Charter Request & Private Chat Created!
          </h2>
          <p style={{ color: '#475569', fontSize: '0.88rem', marginBottom: '16px' }}>
            Operators for <strong>{submittedRequest.source} → {submittedRequest.destination}</strong> are ready in your Private Chat. Negotiate final budget & pay via QR, Gateway, or Cash without sharing your phone number.
          </p>

          <div
            style={{
              textAlign: 'left',
              background: '#ffffff',
              border: '1px solid #bbf7d0',
              borderRadius: '14px',
              padding: '14px',
              marginBottom: '18px',
              fontSize: '0.83rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 700 }}>Schedule</div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>
                {formatPrettyDateTime(submittedRequest.departureDate, submittedRequest.departureTime)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 700 }}>Coach Preference</div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>
                {submittedRequest.acPreference} • {submittedRequest.busType}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 700 }}>Budget Range</div>
              <div style={{ fontWeight: 800, color: '#059669' }}>
                {submittedRequest.minBudget || submittedRequest.maxBudget
                  ? `₹${submittedRequest.minBudget || 'Any'} – ₹${submittedRequest.maxBudget || 'Open'}`
                  : 'Open for Quotes'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setActiveChatId(submittedRequest.id)}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '11px 18px',
                fontSize: '13px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <MessageSquare size={16} /> Open Negotiation & QR Chat
            </button>
            <button type="button" onClick={() => setSubmittedRequest(null)} className="btn btn-outline">
              New Charter Request
            </button>
            <button type="button" onClick={() => navigate('/')} className="btn btn-outline">
              Home
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{
            background: '#ffffff',
            borderRadius: '22px',
            padding: '20px',
            border: '1.5px solid #e2e8f0',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.06)',
          }}
        >
          {/* Section 1: Event & Route */}
          <div
            style={{
              background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)',
              border: '1.5px solid #c7d2fe',
              borderRadius: '16px',
              padding: '14px',
              marginBottom: '14px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 900, color: '#3730a3', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={15} /> 1. Event Type & Route
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Rental Event / Purpose</label>
              <select className="form-input" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                <option value="Wedding / Family Function">Wedding / Family Function</option>
                <option value="Pilgrimage & Religious Tour">Pilgrimage & Religious Tour</option>
                <option value="Corporate Retreat / Event">Corporate Retreat / Event</option>
                <option value="College / School Educational Tour">College / School Educational Tour</option>
                <option value="Private Group Holiday">Private Group Holiday</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Pickup City</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Destination City</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Clean Formatted Date, Time & Seats */}
          <div
            style={{
              background: 'linear-gradient(135deg, #ecfeff 0%, #eff6ff 100%)',
              border: '1.5px solid #a5f3fc',
              borderRadius: '16px',
              padding: '14px',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 900, color: '#0e7490', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={15} /> 2. Date, Pickup Time & Seats
              </span>
              <span style={{ fontSize: '11px', fontWeight: 800, background: '#ffffff', color: '#0369a1', padding: '3px 9px', borderRadius: '99px', border: '1px solid #bae6fd' }}>
                {formatPrettyDateTime(departureDate, departureTime)}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Departure Date</label>
                <input
                  type="date"
                  required
                  className="form-input"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Pickup Time</label>
                <input
                  type="time"
                  required
                  className="form-input"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Return Date</label>
                <input
                  type="date"
                  required
                  className="form-input"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Passenger Capacity</label>
                <select
                  className="form-input"
                  value={requiredSeats}
                  onChange={(e) => setRequiredSeats(Number(e.target.value))}
                >
                  <option value={30}>30 Seater Mini Luxury</option>
                  <option value={36}>36 Berth Sleeper (2+1)</option>
                  <option value={40}>40 Berth Multi-Axle</option>
                  <option value={50}>50 Seater Push-Back Coach</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Coach & Luggage */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', marginBottom: '14px' }}>
            <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '16px', padding: '14px' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', color: '#3730a3' }}>
                <Snowflake size={15} color="#4f46e5" />
                <span>3A. Coach Cooling & Category</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                {[
                  { key: 'AC', title: 'AC Coach', sub: 'Climate Control' },
                  { key: 'Non-AC', title: 'Non-AC', sub: 'Budget Friendly' },
                ].map((opt) => {
                  const active = acPreference === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleAcSelect(opt.key)}
                      style={{
                        textAlign: 'left',
                        padding: '9px 10px',
                        borderRadius: '11px',
                        border: active ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                        background: active ? '#eef2ff' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: active ? '#3730a3' : '#0f172a' }}>
                        {active ? '✓ ' : ''}{opt.title}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#64748b' }}>{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
              <select className="form-input" value={busType} onChange={(e) => setBusType(e.target.value)}>
                {COACH_OPTIONS_BY_AC[acPreference].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '16px', padding: '14px' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', color: '#065f46' }}>
                <Luggage size={15} color="#059669" />
                <span>3B. Luggage Requirement</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                {[
                  { key: 'With Luggage', sub: 'Belly / Roof Carrier' },
                  { key: 'No Extra Luggage', sub: 'Handbags Only' },
                ].map((opt) => {
                  const active = luggageNeed === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleLuggageNeedSelect(opt.key)}
                      style={{
                        textAlign: 'left',
                        padding: '9px 10px',
                        borderRadius: '11px',
                        border: active ? '2px solid #059669' : '1px solid #cbd5e1',
                        background: active ? '#dcfce7' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: active ? '#065f46' : '#0f172a' }}>
                        {active ? '✓ ' : ''}{opt.key}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#64748b' }}>{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
              <select className="form-input" value={luggageType} onChange={(e) => setLuggageType(e.target.value)}>
                {LUGGAGE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>

              {/* Separate Loader Vehicle Add-on + Dowry & Luggage Policy Notice */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '10px',
                padding: '8px 10px',
                borderRadius: '10px',
                background: needSeparateLoader ? '#fef3c7' : '#ffffff',
                border: '1px solid #a7f3d0',
                fontSize: '11.5px',
                fontWeight: 800,
                color: '#065f46',
                cursor: 'pointer',
              }}>
                <input
                  type="checkbox"
                  checked={needSeparateLoader}
                  onChange={(e) => setNeedSeparateLoader(e.target.checked)}
                />
                <span>
                  🚚 Heavy Wedding Cargo? Need Separate Luggage / Tempo Loader Vehicle (Notifies fleet & loader partners in Chat)
                </span>
              </label>

              <div style={{
                marginTop: '8px',
                padding: '8px 10px',
                borderRadius: '10px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                fontSize: '10.5px',
                color: '#991b1b',
                lineHeight: 1.45,
                fontWeight: 700,
              }}>
                {language === 'hi' || language === 'bho'
                  ? '⚠️ महत्वपूर्ण सूचना: यात्री बस में केवल छोटा व्यक्तिगत सामान ले जाने की अनुमति है। भारी शादी सामान के लिए ऊपर दिए गए अलग लोडर वाहन का विकल्प चुनें। दहेज का सामान (Dowry items) सरकारी कानून के तहत सख्त वर्जित है और बस में ले जाना वर्जित है।'
                  : '⚠️ Important Policy Notice: Passenger buses permit small travel luggage only. For heavy wedding cargo, select Separate Loader Vehicle above so nearby loader partners can assist. Note: Dowry items are strictly prohibited by Government Law and not permitted onboard.'}
              </div>
            </div>
          </div>

          {/* Section 4: Budget Range & Max Budget */}
          <div
            style={{
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              border: '1.5px solid #fcd34d',
              borderRadius: '16px',
              padding: '14px',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, color: '#92400e' }}>
                <IndianRupee size={15} color="#d97706" />
                <span>4. Budget Amount & Maximum Limit (₹)</span>
              </label>
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                {CHARTER_BUDGET_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setMaxBudget(amt);
                      if (budgetError) setBudgetError('');
                    }}
                    style={{
                      padding: '3px 9px',
                      borderRadius: '99px',
                      border: maxBudget === amt ? '1.5px solid #b45309' : '1px solid #f59e0b',
                      background: maxBudget === amt ? '#d97706' : '#ffffff',
                      color: maxBudget === amt ? '#ffffff' : '#92400e',
                      fontSize: '10.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Max ₹{Number(amt).toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Minimum Budget (₹ Optional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  placeholder="e.g. 25000"
                  value={minBudget}
                  onChange={(e) => {
                    setMinBudget(e.target.value);
                    if (budgetError) setBudgetError('');
                  }}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Maximum Budget (₹ Target Cap)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  placeholder="e.g. 45000"
                  value={maxBudget}
                  onChange={(e) => {
                    setMaxBudget(e.target.value);
                    if (budgetError) setBudgetError('');
                  }}
                />
              </div>
            </div>
            {budgetError && (
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', marginTop: '8px' }}>
                {budgetError}
              </div>
            )}
          </div>

          {/* Privacy Guarantee instead of Contact Phone */}
          <div
            style={{
              background: '#f5f3ff',
              border: '1px dashed #a78bfa',
              borderRadius: '14px',
              padding: '10px 14px',
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '12px',
              color: '#4c1d95',
              fontWeight: 700,
            }}
          >
            <ShieldCheck size={18} color="#7c3aed" style={{ flexShrink: 0 }} />
            <span>
              No contact phone number needed! All quotes, final budget lock, Company/Driver QR payment, and Cash option happen safely inside Private Chat.
            </span>
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #db2777 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              padding: '14px 18px',
              fontSize: '14.5px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 10px 22px rgba(79, 70, 229, 0.25)',
            }}
          >
            <Sparkles size={18} />
            <span>Start Request & Open Private Chat</span>
          </button>
        </form>
      ))}

      {/* ── ADDITIONAL MARKETPLACE & ROAD SERVICES SUPER-HUB ────────────────────────────────── */}
      <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '2px dashed #cbd5e1' }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
              {t('marketplace.additionalTitle', 'Additional Marketplace & Road Services')}
            </h2>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 900,
                color: '#7c2d12',
                backgroundColor: '#ffedd5',
                padding: '3px 9px',
                borderRadius: '99px',
              }}
            >
              Chat Quote • QR or Cash
            </span>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '5px', lineHeight: 1.45 }}>
            {t(
              'marketplace.additionalSub',
              'Book taxis, tyre puncture & nitrogen air, vehicle wash, auto parts, hotels, photographers & wedding celebrations with in-chat budget & QR/Cash pay.'
            )}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
          {ADDITIONAL_SERVICES_CATALOG.map((srv) => {
            const SrvIcon = srv.icon;
            return (
              <div
                key={srv.id}
                onClick={() => handleOpenServiceModal(srv)}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '18px',
                  border: `1.5px solid ${srv.bg}`,
                  borderTop: `4px solid ${srv.accent}`,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 6px 16px rgba(15, 23, 42, 0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {srv.photo && (
                  <img
                    src={srv.photo}
                    alt={srv.defaultTitle}
                    style={{ width: '100%', height: '95px', objectFit: 'cover' }}
                  />
                )}
                <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '12px',
                        backgroundColor: srv.bg,
                        color: srv.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <SrvIcon size={20} />
                    </div>
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 900,
                        color: srv.accent,
                        backgroundColor: srv.bg,
                        padding: '3px 8px',
                        borderRadius: '99px',
                      }}
                    >
                      {srv.badge}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                      {t(srv.titleKey, srv.defaultTitle)}
                    </div>
                    <div style={{ fontSize: '10.5px', fontWeight: 800, color: srv.accent, marginTop: '2px' }}>
                      {activeRole === 'provider' && user?.companyName ? user.companyName : (srv.companyName || 'Verified Service Partner')}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px', lineHeight: 1.4 }}>
                      {srv.desc}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: '8px',
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      color: srv.accent,
                      fontSize: '11.5px',
                      fontWeight: 800,
                    }}
                  >
                    <span>Set Budget & Open Chat</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── CLEAN COLORFUL SERVICE MODAL (DATE/TIME + MAX BUDGET + PRIVATE CHAT, NO PHONE FIELD) ── */}
      {activeService && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.74)',
            zIndex: 1005,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px',
            backdropFilter: 'blur(5px)',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '480px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 48px rgba(0,0,0,0.32)',
              overflowX: 'hidden',
            }}
          >
            {/* Modal Gradient Banner */}
            <div
              style={{
                background: `linear-gradient(135deg, ${activeService.accent} 0%, #4f46e5 100%)`,
                color: '#ffffff',
                padding: '16px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {React.createElement(activeService.icon, { size: 21 })}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#ffffff' }}>
                    {t(activeService.titleKey, activeService.defaultTitle)}
                  </h3>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.88)' }}>
                    Set date/time & max budget → Discuss & pay in Private Chat
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '18px' }}>
              {activeService.photo && (
                <img
                  src={activeService.photo}
                  alt={activeService.defaultTitle}
                  style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '14px', marginBottom: '12px' }}
                />
              )}

              <form onSubmit={handleSubmitMarketplaceService} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                    Required Package / Option
                  </label>
                  <select
                    value={serviceForm.selectedOption}
                    onChange={(e) => setServiceForm({ ...serviceForm, selectedOption: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '11px', border: '1.5px solid #cbd5e1', fontSize: '13px', fontWeight: 600 }}
                  >
                    {(activeService.options || []).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {activeService.hasNitrogen && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setServiceForm({ ...serviceForm, serviceMode: 'on_spot' })}
                        style={{
                          padding: '8px',
                          borderRadius: '9px',
                          border: serviceForm.serviceMode === 'on_spot' ? '1.5px solid #dc2626' : '1px solid #e2e8f0',
                          background: serviceForm.serviceMode === 'on_spot' ? '#ffffff' : 'transparent',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          color: '#991b1b',
                          cursor: 'pointer',
                        }}
                      >
                        🚐 Come to My Location
                      </button>
                      <button
                        type="button"
                        onClick={() => setServiceForm({ ...serviceForm, serviceMode: 'nearest_shop' })}
                        style={{
                          padding: '8px',
                          borderRadius: '9px',
                          border: serviceForm.serviceMode === 'nearest_shop' ? '1.5px solid #dc2626' : '1px solid #e2e8f0',
                          background: serviceForm.serviceMode === 'nearest_shop' ? '#ffffff' : 'transparent',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          color: '#991b1b',
                          cursor: 'pointer',
                        }}
                      >
                        📍 Visit Nearest Shop
                      </button>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 800, color: '#7f1d1d', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={serviceForm.needNitrogen}
                        onChange={(e) => setServiceForm({ ...serviceForm, needNitrogen: e.target.checked })}
                      />
                      <span>Include Nitrogen (N₂) Air Filling / Checkup</span>
                    </label>
                  </div>
                )}

                {activeService.multiChecks && (
                  <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', marginBottom: '6px' }}>
                      {activeService.id === 'wash'
                        ? 'Select Washing Items Needed (Body / Interior / Front / Foam / Polish):'
                        : 'Select Celebration Items Needed:'}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {activeService.multiChecks.map((chk) => {
                        const picked = serviceForm.extras.includes(chk);
                        return (
                          <button
                            key={chk}
                            type="button"
                            onClick={() =>
                              setServiceForm((prev) => ({
                                ...prev,
                                extras: picked ? prev.extras.filter((x) => x !== chk) : [...prev.extras, chk],
                              }))
                            }
                            style={{
                              padding: '5px 10px',
                              borderRadius: '99px',
                              border: picked ? '1.5px solid #ea580c' : '1px solid #cbd5e1',
                              background: picked ? '#ea580c' : '#ffffff',
                              color: picked ? '#ffffff' : '#334155',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            {picked ? '✓ ' : '+ '}{chk}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569' }}>
                      Location / Venue / Highway Landmark *
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectGpsLocation}
                      style={{
                        background: '#eef2ff',
                        border: 'none',
                        color: '#4338ca',
                        borderRadius: '6px',
                        padding: '3px 8px',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Navigation size={11} />
                      <span>Use GPS</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NH-30 Sihora Bypass / Hotel Palace / Airport"
                    value={serviceForm.location}
                    onChange={(e) => setServiceForm({ ...serviceForm, location: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '11px', border: '1.5px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  {gpsStatus && <div style={{ fontSize: '10.5px', color: '#4f46e5', marginTop: '3px', fontWeight: 700 }}>{gpsStatus}</div>}
                </div>

                {(activeService.hasVehicleField || activeService.id === 'taxi' || activeService.id === 'tyre' || activeService.id === 'autoparts') && (
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                      Vehicle / Bus Number (Optional — for instant clarity in chat)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MP09 AB 4455 (Bus / Car / SUV)"
                      value={serviceForm.vehicleNumber}
                      onChange={(e) => setServiceForm({ ...serviceForm, vehicleNumber: e.target.value })}
                      style={{ width: '100%', padding: '9px 10px', borderRadius: '11px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', textTransform: 'uppercase', boxSizing: 'border-box' }}
                    />
                  </div>
                )}

                {/* Formatted Date & Time Picker Box */}
                <div style={{ background: '#ecfeff', border: '1.5px solid #a5f3fc', borderRadius: '14px', padding: '11px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px', flexWrap: 'wrap', gap: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 900, color: '#0e7490', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> Date & Time Needed *
                    </span>
                    <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#0369a1', background: '#ffffff', padding: '2px 8px', borderRadius: '99px' }}>
                      {formatPrettyDateTime(serviceForm.date, serviceForm.time)}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '7px' }}>
                    <input
                      type="date"
                      required
                      value={serviceForm.date}
                      onChange={(e) => setServiceForm({ ...serviceForm, date: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '10px', border: '1px solid #67e8f9', fontSize: '12.5px', boxSizing: 'border-box', background: '#ffffff' }}
                    />
                    <input
                      type="time"
                      required
                      value={serviceForm.time}
                      onChange={(e) => setServiceForm({ ...serviceForm, time: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '10px', border: '1px solid #67e8f9', fontSize: '12.5px', boxSizing: 'border-box', background: '#ffffff' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    {QUICK_TIME_SLOTS.map((slot) => (
                      <button
                        key={slot.value}
                        type="button"
                        onClick={() => setServiceForm({ ...serviceForm, time: slot.value })}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '99px',
                          border: serviceForm.time === slot.value ? '1.5px solid #0284c7' : '1px solid #bae6fd',
                          background: serviceForm.time === slot.value ? '#0284c7' : '#ffffff',
                          color: serviceForm.time === slot.value ? '#ffffff' : '#0369a1',
                          fontSize: '10px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Maximum Budget Box */}
                <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: '14px', padding: '11px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 900, color: '#92400e', marginBottom: '7px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <IndianRupee size={13} color="#d97706" /> Your Budget (Min & Maximum Cap)
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    {SERVICE_BUDGET_PRESETS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setServiceForm({ ...serviceForm, maxBudget: amt });
                          if (serviceBudgetError) setServiceBudgetError('');
                        }}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '99px',
                          border: serviceForm.maxBudget === amt ? '1.5px solid #b45309' : '1px solid #fcd34d',
                          background: serviceForm.maxBudget === amt ? '#d97706' : '#ffffff',
                          color: serviceForm.maxBudget === amt ? '#ffffff' : '#92400e',
                          fontSize: '10px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Max ₹{Number(amt).toLocaleString('en-IN')}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input
                      type="number"
                      placeholder="Min ₹ (Optional)"
                      value={serviceForm.minBudget}
                      onChange={(e) => setServiceForm({ ...serviceForm, minBudget: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', border: '1px solid #fcd34d', fontSize: '12.5px', boxSizing: 'border-box', background: '#ffffff' }}
                    />
                    <input
                      type="number"
                      required
                      placeholder="Max Budget ₹ *"
                      value={serviceForm.maxBudget}
                      onChange={(e) => setServiceForm({ ...serviceForm, maxBudget: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', border: '1.5px solid #f59e0b', fontSize: '12.5px', fontWeight: 700, boxSizing: 'border-box', background: '#ffffff' }}
                    />
                  </div>
                  {serviceBudgetError && (
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#dc2626', marginTop: '5px' }}>
                      {serviceBudgetError}
                    </div>
                  )}
                </div>

                {/* Private Chat Replacement for Contact Number */}
                <div
                  style={{
                    background: '#f5f3ff',
                    border: '1px dashed #a78bfa',
                    borderRadius: '12px',
                    padding: '9px 11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '11.5px',
                    color: '#4c1d95',
                    fontWeight: 700,
                  }}
                >
                  <Banknote size={16} color="#7c3aed" style={{ flexShrink: 0 }} />
                  <span>
                    Contact number hidden! Submitting opens In-App Chat with budget negotiation, Company/Driver UPI QR code & Cash option.
                  </span>
                </div>

                <textarea
                  rows={2}
                  placeholder="Extra notes (e.g. luggage count, passenger pickup note, vehicle preference...)"
                  value={serviceForm.notes}
                  onChange={(e) => setServiceForm({ ...serviceForm, notes: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '11px', border: '1.5px solid #cbd5e1', fontSize: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />

                <button
                  type="submit"
                  style={{
                    background: `linear-gradient(135deg, ${activeService.accent} 0%, #4f46e5 100%)`,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '13px',
                    padding: '12px',
                    fontSize: '13.5px',
                    fontWeight: 900,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                  }}
                >
                  <MessageSquare size={16} />
                  <span>Start Private Chat & Get Quotes</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── LIVE IN-APP RENTAL CHAT + QR/GATEWAY/CASH PAYMENT MODAL ── */}
      {activeChatThread && (
        <RentalChatModal
          thread={activeChatThread}
          onClose={() => setActiveChatId(null)}
          onUpdateThread={handleUpdateChatThread}
        />
      )}
    </div>
  );
};

export default RentalRequestScreen;
