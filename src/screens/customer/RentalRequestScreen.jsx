// ==================== src/screens/customer/RentalRequestScreen.jsx ====================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { 
  Briefcase, 
  Bus, 
  MapPin, 
  Calendar, 
  Users, 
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
  Navigation
} from 'lucide-react';

const COACH_OPTIONS_BY_AC = {
  AC: ['AC Sleeper (2+1)', 'AC Semi-Sleeper / Seater', 'AC Volvo Multi-Axle', 'AC Mini Luxury Coach'],
  'Non-AC': ['Non-AC Sleeper (2+1)', 'Non-AC Push-Back Seater', 'Non-AC Express Bus', 'Non-AC Mini Bus'],
};

const LUGGAGE_TYPE_OPTIONS = [
  'Suitcases & Trolley Bags (Belly Boot)',
  'Wedding Trunks & Heavy Boxes (Roof + Boot)',
  'Pilgrimage Bags & Ration Supplies',
  'Corporate / Event Equipment',
  'Light Handbags / Backpacks Only',
];

const ADDITIONAL_SERVICES_CATALOG = [
  {
    id: 'taxi',
    icon: Car,
    accent: '#0284c7',
    bg: '#e0f2fe',
    badge: 'Cab & Chauffeur',
    titleKey: 'marketplace.taxiTitle',
    defaultTitle: 'Taxi & Driver Service',
    desc: 'City cabs, airport drops, hill-station SUVs & experienced highway drivers.',
    options: ['Sedan / Dzire Cab', 'Innova / Ertiga 7-Seater', 'Hire Personal Driver Only', 'Outstation Hill Cab'],
  },
  {
    id: 'tyre',
    icon: Wrench,
    accent: '#dc2626',
    bg: '#fee2e2',
    badge: '24x7 Roadside + N₂',
    titleKey: 'marketplace.tyreTitle',
    defaultTitle: 'Tyre Puncture & Nitrogen Air',
    desc: 'On-spot puncture van or nearest shop with Nitrogen (N₂) air pressure service.',
    hasNitrogen: true,
    options: ['Heavy Bus / Coach Tyre', 'SUV / Car Tubeless Puncture', 'Stepney Swap & Jack Assist', 'Nitrogen Air Filling & Balance'],
  },
  {
    id: 'wash',
    icon: Droplets,
    accent: '#0d9488',
    bg: '#ccfbf1',
    badge: 'Nearest Bay',
    titleKey: 'marketplace.washTitle',
    defaultTitle: 'Bus & Vehicle Washing Center',
    desc: 'High-pressure foam wash, interior sanitizing & nearest highway wash bays.',
    options: ['Full Sleeper Coach Exterior + Interior', 'SUV / Car Foam Wash', 'Steam Cabin Sanitization'],
  },
  {
    id: 'autoparts',
    icon: Settings,
    accent: '#d97706',
    bg: '#fef3c7',
    badge: 'Spare Parts',
    titleKey: 'marketplace.partsTitle',
    defaultTitle: 'Auto Parts & Breakdown Help',
    desc: 'Genuine bus/car belts, filters, coolant, battery jump-start & mechanic support.',
    options: ['Battery / Alternator Support', 'AC Belt / Coolant / Hose', 'Brake Pad / Air Pipe', 'Full Mechanic Dispatch'],
  },
  {
    id: 'hotel',
    icon: Building2,
    accent: '#7c3aed',
    bg: '#ede9fe',
    badge: 'Photos & Rooms',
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
    titleKey: 'marketplace.photoTitle',
    defaultTitle: 'Photographer & Video',
    desc: 'Wedding shoots, pre-wedding, yatra group reel & drone coverage by date & venue.',
    options: ['Candid Photo + 4K Video', 'Drone Aerial Coverage', '1-Day Family Tour Photographer'],
  },
  {
    id: 'dhol_dj',
    icon: Music,
    accent: '#ea580c',
    bg: '#ffedd5',
    badge: 'Baraat Combo',
    titleKey: 'marketplace.dholTitle',
    defaultTitle: 'Dhol • DJ • Band Baaja • Ghodi',
    desc: 'Complete Baraat & festive sound package: DJ truck, Punjabi Dhol, Band & Ghodi.',
    multiChecks: ['Dhol Party', 'DJ Sound & Lighting', 'Brass Band Baaja', 'Decorated Ghodi & Baggi'],
    options: ['Full Baraat Mega Combo', 'Dhol + Ghodi Only', 'DJ Night Setup'],
  },
  {
    id: 'events_decor',
    icon: Flower2,
    accent: '#059669',
    bg: '#d1fae5',
    badge: 'Wedding & Events',
    titleKey: 'marketplace.eventTitle',
    defaultTitle: 'Event Organizer & Flower Decor',
    desc: 'Stage floral decor, car decoration, catering coordination & full event management.',
    options: ['Fresh Marigold & Rose Stage Decor', 'Wedding Car Floral Setup', 'End-to-End Event Management'],
  },
];

const RentalRequestScreen = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [activeService, setActiveService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    location: '',
    date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    time: '10:00 AM',
    selectedOption: '',
    serviceMode: 'on_spot', // 'on_spot' | 'nearest_shop'
    needNitrogen: false,
    extras: [],
    notes: '',
    phone: '',
  });
  const [serviceSubmitted, setServiceSubmitted] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');

  const handleOpenServiceModal = (srv) => {
    setActiveService(srv);
    setServiceSubmitted(null);
    setGpsStatus('');
    setServiceForm({
      location: '',
      date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      time: '10:00 AM',
      selectedOption: srv.options?.[0] || '',
      serviceMode: 'on_spot',
      needNitrogen: Boolean(srv.hasNitrogen),
      extras: srv.multiChecks ? [...srv.multiChecks.slice(0, 2)] : [],
      notes: '',
      phone: '',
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
    const reqRecord = {
      id: `MKT-${Date.now().toString().slice(-6)}`,
      serviceId: activeService.id,
      serviceName: t(activeService.titleKey, activeService.defaultTitle),
      ...serviceForm,
      createdAt: new Date().toISOString(),
    };
    try {
      const raw = localStorage.getItem('nightbus_marketplace_service_requests');
      const prev = raw ? JSON.parse(raw) : [];
      localStorage.setItem('nightbus_marketplace_service_requests', JSON.stringify([reqRecord, ...(Array.isArray(prev) ? prev : [])].slice(0, 30)));
    } catch {}
    setServiceSubmitted(reqRecord);
  };

  const [purpose, setPurpose] = useState('Wedding / Family Function');
  const [source, setSource] = useState('Bhopal');
  const [destination, setDestination] = useState('Pachmarhi Hill Station');
  const [departureDate, setDepartureDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  );
  const [requiredSeats, setRequiredSeats] = useState(40);
  const [acPreference, setAcPreference] = useState('AC'); // 'AC' | 'Non-AC'
  const [busType, setBusType] = useState(COACH_OPTIONS_BY_AC.AC[0]);
  const [luggageNeed, setLuggageNeed] = useState('With Luggage'); // 'With Luggage' | 'No Extra Luggage'
  const [luggageType, setLuggageType] = useState(LUGGAGE_TYPE_OPTIONS[0]);
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [budgetError, setBudgetError] = useState('');
  const [submitted, setSubmitted] = useState(false);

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

    try {
      const existingRaw = localStorage.getItem('nightbus_customer_rental_requests');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newReq = {
        id: `RENT-${Date.now().toString().slice(-6)}`,
        purpose,
        source: source.trim(),
        destination: destination.trim(),
        departureDate,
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
      const updated = Array.isArray(existing) ? [newReq, ...existing] : [newReq];
      localStorage.setItem('nightbus_customer_rental_requests', JSON.stringify(updated));
    } catch {}

    setSubmitted(true);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.45rem', margin: 0 }}>{t('marketplace.title', 'Full Bus Charter & Rental')}</h1>
          <span className="badge badge-indigo">Primary • Direct Bidding</span>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
          {t('marketplace.sub', 'Rent entire buses directly from verified fleet owners for weddings, family tours, and corporate events.')}
        </p>
      </div>

      {submitted ? (
        <div className="glass-panel animate-fade-in" style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
          }}>
            <CheckCircle2 size={32} color="#10b981" />
          </div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Charter Request Broadcasted!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '18px' }}>
            Verified bus owners operating in the {source} - {destination} corridor have received your request and will submit their lowest quotes shortly.
          </p>

          <div style={{
            textAlign: 'left',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '14px 16px',
            marginBottom: '22px',
            fontSize: '0.85rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '10px',
          }}>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Coach Preference</div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>{acPreference} • {busType}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Luggage Requirement</div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>{luggageNeed} ({luggageType})</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Target Budget Range</div>
              <div style={{ fontWeight: 800, color: '#059669' }}>
                {minBudget || maxBudget
                  ? `₹${minBudget || 'Any'} – ₹${maxBudget || 'Open'}`
                  : 'Open for Owner Quotes'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setSubmitted(false)} className="btn btn-outline">
              Edit / New Request
            </button>
            <button onClick={() => navigate('/')} className="btn btn-primary">
              Back to Home
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '24px' }}>
          {/* Trip Purpose */}
          <div className="form-group">
            <label className="form-label">Rental Event / Purpose</label>
            <select
              className="form-input"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            >
              <option value="Wedding / Family Function">Wedding / Family Function</option>
              <option value="Pilgrimage & Religious Tour">Pilgrimage & Religious Tour</option>
              <option value="Corporate Retreat / Event">Corporate Retreat / Event</option>
              <option value="College / School Educational Tour">College / School Educational Tour</option>
              <option value="Private Group Holiday">Private Group Holiday</option>
            </select>
          </div>

          {/* AC vs Non-AC Selective Option Box + Bus Coach Type */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '16px',
          }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Snowflake size={15} color="#4f46e5" />
              <span>Coach Cooling Type (Select AC or Non-AC)</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {[
                { key: 'AC', title: 'AC Coach Request', sub: 'Climate Controlled Comfort' },
                { key: 'Non-AC', title: 'Non-AC Coach Request', sub: 'Budget Friendly Ventilated' },
              ].map((opt) => {
                const active = acPreference === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleAcSelect(opt.key)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      border: active ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                      background: active ? '#eef2ff' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 800, color: active ? '#3730a3' : '#0f172a' }}>
                      {active ? '✓ ' : ''}{opt.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Select Bus Coach Category ({acPreference})</label>
              <select
                className="form-input"
                value={busType}
                onChange={(e) => setBusType(e.target.value)}
              >
                {COACH_OPTIONS_BY_AC[acPreference].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '16px',
          }}>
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

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '16px',
          }}>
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

          {/* Luggage Selective Requirement & Type of Luggage */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '16px',
          }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Luggage size={15} color="#059669" />
              <span>Luggage & Type of Luggage (Selective Options)</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {[
                { key: 'With Luggage', sub: 'Dedicated Belly / Roof Carrier' },
                { key: 'No Extra Luggage', sub: 'Light Cabin Handbags Only' },
              ].map((opt) => {
                const active = luggageNeed === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleLuggageNeedSelect(opt.key)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      border: active ? '2px solid #059669' : '1px solid #cbd5e1',
                      background: active ? '#ecfdf5' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 800, color: active ? '#065f46' : '#0f172a' }}>
                      {active ? '✓ ' : ''}{opt.key}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Select Type of Luggage</label>
              <select
                className="form-input"
                value={luggageType}
                onChange={(e) => setLuggageType(e.target.value)}
              >
                {LUGGAGE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Blank Minimum Budget & Maximum Budget Manual Input Boxes */}
          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '16px',
          }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', color: '#92400e' }}>
              <IndianRupee size={15} color="#d97706" />
              <span>Your Budget Range (Enter Manually)</span>
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Minimum Budget (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  placeholder="Enter min budget (e.g. 25000)"
                  value={minBudget}
                  onChange={(e) => {
                    setMinBudget(e.target.value);
                    if (budgetError) setBudgetError('');
                  }}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Maximum Budget (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  placeholder="Enter max budget (e.g. 45000)"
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

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <Sparkles size={18} />
            <span>Request Owner Quotations</span>
          </button>
        </form>
      )}

      {/* ── ADDITIONAL MARKETPLACE & ROAD SERVICES SUPER-HUB ────────────────────────────────── */}
      <div style={{
        marginTop: '32px',
        paddingTop: '24px',
        borderTop: '2px dashed #cbd5e1',
      }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
              {t('marketplace.additionalTitle', 'Additional Marketplace & Road Services')}
            </h2>
            <span style={{
              fontSize: '10px',
              fontWeight: 900,
              color: '#b45309',
              backgroundColor: '#fef3c7',
              padding: '3px 9px',
              borderRadius: '99px',
            }}>
              All Shops • On-Demand
            </span>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '5px', lineHeight: 1.45 }}>
            {t('marketplace.additionalSub', 'Request local taxis, tyre puncture & nitrogen air, vehicle wash, auto parts, hotels, photographers & wedding celebrations.')}
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '12px',
        }}>
          {ADDITIONAL_SERVICES_CATALOG.map((srv) => {
            const SrvIcon = srv.icon;
            return (
              <div
                key={srv.id}
                onClick={() => handleOpenServiceModal(srv)}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '18px',
                  border: '1.5px solid #e2e8f0',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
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
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '12px',
                      backgroundColor: srv.bg,
                      color: srv.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <SrvIcon size={20} />
                    </div>
                    <span style={{
                      fontSize: '9.5px',
                      fontWeight: 900,
                      color: srv.accent,
                      backgroundColor: srv.bg,
                      padding: '3px 8px',
                      borderRadius: '99px',
                    }}>
                      {srv.badge}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                      {t(srv.titleKey, srv.defaultTitle)}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px', lineHeight: 1.4 }}>
                      {srv.desc}
                    </div>
                  </div>

                  <div style={{
                    marginTop: 'auto',
                    paddingTop: '8px',
                    borderTop: '1px solid #f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: srv.accent,
                    fontSize: '11.5px',
                    fontWeight: 800,
                  }}>
                    <span>Open Requirement Form</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── INTERACTIVE MARKETPLACE SERVICE REQUIREMENT MODAL ── */}
      {activeService && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          zIndex: 1005,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '22px',
            width: '100%',
            maxWidth: '460px',
            maxHeight: '88vh',
            overflowY: 'auto',
            padding: '20px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '12px',
                  backgroundColor: activeService.bg,
                  color: activeService.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {React.createElement(activeService.icon, { size: 20 })}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
                    {t(activeService.titleKey, activeService.defaultTitle)}
                  </h3>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Fill requirement • Share location & timing</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} color="#475569" />
              </button>
            </div>

            {activeService.photo && (
              <img
                src={activeService.photo}
                alt={activeService.defaultTitle}
                style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '14px', marginBottom: '12px' }}
              />
            )}

            {serviceSubmitted ? (
              <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                <CheckCircle2 size={42} color="#10b981" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '16px', fontWeight: 900, color: '#065f46' }}>
                  Service Request Dispatched ({serviceSubmitted.id})
                </div>
                <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
                  Local <strong>{serviceSubmitted.serviceName}</strong> partners near <strong>{serviceSubmitted.location || 'your pinned location'}</strong> for <strong>{serviceSubmitted.date}</strong> ({serviceSubmitted.time}) have received your requirement.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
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
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitMarketplaceService} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                    Required Package / Option
                  </label>
                  <select
                    value={serviceForm.selectedOption}
                    onChange={(e) => setServiceForm({ ...serviceForm, selectedOption: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '13px', fontWeight: 600 }}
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
                      Select Celebration Items Needed:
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
                      style={{ background: '#eef2ff', border: 'none', color: '#4338ca', borderRadius: '6px', padding: '3px 8px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Navigation size={11} />
                      <span>Use GPS</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NH-30 Sihora Bypass / Hotel Palace / Venue City"
                    value={serviceForm.location}
                    onChange={(e) => setServiceForm({ ...serviceForm, location: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  {gpsStatus && <div style={{ fontSize: '10.5px', color: '#4f46e5', marginTop: '3px', fontWeight: 700 }}>{gpsStatus}</div>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>Date</label>
                    <input
                      type="date"
                      value={serviceForm.date}
                      onChange={(e) => setServiceForm({ ...serviceForm, date: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>Preferred Time</label>
                    <input
                      type="text"
                      placeholder="10:00 AM"
                      value={serviceForm.time}
                      onChange={(e) => setServiceForm({ ...serviceForm, time: e.target.value })}
                      style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <input
                  type="tel"
                  placeholder="Contact Mobile Number"
                  value={serviceForm.phone}
                  onChange={(e) => setServiceForm({ ...serviceForm, phone: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />

                <textarea
                  rows={2}
                  placeholder="What exactly needs to be fulfilled? (e.g. Tyre size, guests count, decor colors...)"
                  value={serviceForm.notes}
                  onChange={(e) => setServiceForm({ ...serviceForm, notes: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />

                <button
                  type="submit"
                  style={{
                    background: `linear-gradient(135deg, ${activeService.accent} 0%, #4f46e5 100%)`,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px',
                    fontSize: '13.5px',
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  {t('marketplace.requestQuote', 'Submit Service Request')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalRequestScreen;
