// ==================== src/components/AppWalkthroughGuide.jsx ====================
import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Bus,
  ShoppingBag,
  Navigation,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Compass,
} from 'lucide-react';

export const APP_GUIDE_REPLAY_KEY = 'nightbus_app_guide_replay_requested';
export const APP_GUIDE_OPEN_EVENT = 'nightbus:open-app-guide';

const GUIDE_STEPS = [
  {
    id: 'bus-search',
    badge: 'STEP 1 OF 5 • BUS BOOKING',
    title: 'Search Local & Intercity Buses',
    subtitle: 'Book overnight sleeper coaches or short local routes in seconds.',
    description:
      'Enter your From & To city in the search card, pick a travel date, compare verified AC / Non-AC coaches, and choose your exact Lower or Upper berth.',
    highlight: 'Supports local stops, highway pickups, and instant PNR + 6-digit Boarding OTP.',
    accent: '#4f46e5',
    bg: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
    Icon: Search,
  },
  {
    id: 'yatra',
    badge: 'STEP 2 OF 5 • TIRTH YATRA',
    title: 'Pilgrimage & Yatra Tour Packages',
    subtitle: 'All-inclusive sacred group journeys with stays & Satvik meals.',
    description:
      'Tap "Yatra Tours" from Quick Services or the bottom tab to explore Char Dham, Jyotirlinga, and heritage tours with seat/berth selection and VIP darshan assistance.',
    highlight: 'Pick individual Lower/Upper berths and Pure Veg / Jain meal preferences.',
    accent: '#d97706',
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    Icon: Sparkles,
  },
  {
    id: 'rental',
    badge: 'STEP 3 OF 5 • BUS RENTALS',
    title: 'Private Bus Rentals & Charters',
    subtitle: 'Hire a full coach for weddings, family trips, or college tours.',
    description:
      'Open "Rentals" to choose AC or Non-AC coaches, luggage capacity, trip dates, and your minimum/maximum budget to get instant fleet quotes.',
    highlight: 'Flexible charter booking with verified drivers and transparent pricing.',
    accent: '#059669',
    bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
    Icon: Bus,
  },
  {
    id: 'marketplace',
    badge: 'STEP 4 OF 5 • FOOD & MARKETPLACE',
    title: 'Onboard Food & Travel Marketplace',
    subtitle: 'Order fresh meals at highway food halts & explore local services.',
    description:
      'Use "Food Order" during your trip to pre-order pure veg / Jain thalis delivered straight to your berth at scheduled highway rest stops.',
    highlight: 'Browse curated partner services & travel essentials right from Home.',
    accent: '#ea580c',
    bg: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
    Icon: ShoppingBag,
  },
  {
    id: 'live-gps',
    badge: 'STEP 5 OF 5 • LIVE TRACKING & PASS',
    title: 'Live Bus Location & Smart QR Pass',
    subtitle: 'Track your bus on the map and board smoothly with OTP/QR.',
    description:
      'Visit "Bookings" or "Track Bus" to view live GPS location, ETA, conductor contact, digital QR boarding pass, and 24×7 SOS safety support.',
    highlight: 'You can replay this guide anytime from Account ➔ How to Use NightBus.',
    accent: '#0284c7',
    bg: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
    Icon: Navigation,
  },
];

const getUserGuideStorageKey = (user) => {
  const idPart = user?._id || user?.id || user?.phone || user?.email || 'guest';
  return `nightbus_app_guide_seen_${String(idPart).trim()}`;
};

const AppWalkthroughGuide = ({ user, activeRole }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const storageKey = getUserGuideStorageKey(user);

  useEffect(() => {
    try {
      const replayRequested = localStorage.getItem(APP_GUIDE_REPLAY_KEY) === 'true';
      if (replayRequested) {
        localStorage.removeItem(APP_GUIDE_REPLAY_KEY);
        setStepIdx(0);
        setIsOpen(true);
        return;
      }

      const role = activeRole || user?.role || 'customer';
      const hasLoggedInUser = Boolean(user && (user._id || user.id || user.phone || user.email));
      if (role === 'customer' && hasLoggedInUser) {
        const alreadySeen = localStorage.getItem(storageKey) === 'true';
        if (!alreadySeen) {
          setStepIdx(0);
          setIsOpen(true);
        }
      }
    } catch {}
  }, [storageKey, activeRole, user]);

  useEffect(() => {
    const handleOpen = () => {
      setStepIdx(0);
      setIsOpen(true);
    };
    window.addEventListener(APP_GUIDE_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(APP_GUIDE_OPEN_EVENT, handleOpen);
  }, []);

  const markSeenAndClose = () => {
    try {
      localStorage.setItem(storageKey, 'true');
      localStorage.removeItem(APP_GUIDE_REPLAY_KEY);
    } catch {}
    setIsOpen(false);
  };

  if (!isOpen) return null;

  const step = GUIDE_STEPS[stepIdx] || GUIDE_STEPS[0];
  const StepIcon = step.Icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === GUIDE_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="NightBus App Introduction Guide"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        zIndex: 100020,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '370px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.35)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Assistant Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)',
            padding: '14px 16px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '11px',
                backgroundColor: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Compass size={19} color="#fde047" />
            </div>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 900, lineHeight: 1.15 }}>
                Welcome to NightBus
              </div>
              <div style={{ fontSize: '10.5px', color: '#c7d2fe', fontWeight: 600 }}>
                Quick Interactive Tour
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={markSeenAndClose}
            style={{
              backgroundColor: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.28)',
              color: '#ffffff',
              borderRadius: '99px',
              padding: '5px 11px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>Skip</span>
            <X size={12} />
          </button>
        </div>

        {/* Step Card Body */}
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              background: step.bg,
              borderRadius: '16px',
              padding: '14px',
              border: `1.5px solid ${step.accent}33`,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                backgroundColor: step.accent,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 6px 14px ${step.accent}40`,
              }}
            >
              <StepIcon size={22} />
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 900,
                  color: step.accent,
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                }}
              >
                {step.badge}
              </div>
              <h3 style={{ margin: '4px 0 3px', fontSize: '16px', fontWeight: 900, color: '#0f172a', lineHeight: 1.25 }}>
                {step.title}
              </h3>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>
                {step.subtitle}
              </div>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '12.5px', color: '#334155', lineHeight: 1.55, fontWeight: 500 }}>
            {step.description}
          </p>

          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '11px',
              padding: '9px 11px',
              fontSize: '11.5px',
              fontWeight: 700,
              color: '#065f46',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '7px',
            }}
          >
            <CheckCircle2 size={15} color="#059669" style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{step.highlight}</span>
          </div>

          {/* Progress Dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', paddingTop: '2px' }}>
            {GUIDE_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to step ${idx + 1}`}
                onClick={() => setStepIdx(idx)}
                style={{
                  width: idx === stepIdx ? '22px' : '8px',
                  height: '8px',
                  borderRadius: '99px',
                  border: 'none',
                  padding: 0,
                  backgroundColor: idx === stepIdx ? step.accent : '#cbd5e1',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              />
            ))}
          </div>

          {/* Footer Navigation Controls: Back + Next/Finish */}
          <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              style={{
                flex: 0.9,
                padding: '11px 12px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                backgroundColor: isFirst ? '#f8fafc' : '#ffffff',
                color: isFirst ? '#94a3b8' : '#334155',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: isFirst ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <ChevronLeft size={16} />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  markSeenAndClose();
                } else {
                  setStepIdx((i) => Math.min(GUIDE_STEPS.length - 1, i + 1));
                }
              }}
              style={{
                flex: 1.5,
                padding: '11px 14px',
                borderRadius: '12px',
                border: 'none',
                background: `linear-gradient(135deg, ${step.accent} 0%, #312e81 100%)`,
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                boxShadow: `0 4px 12px ${step.accent}45`,
              }}
            >
              <span>{isLast ? 'Start Exploring' : 'Next'}</span>
              {!isLast && <ChevronRight size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppWalkthroughGuide;
