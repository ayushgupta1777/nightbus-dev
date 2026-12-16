// ==================== src/utils/homeContentStore.js ====================
// Shared Admin-Operated Home Page Slider & Advertisement CMS Store
// Synchronizes between Super Admin / Developer Cockpit and Customer HomeScreen.

export const ADMIN_HOME_SLIDERS_KEY = 'nightbus_admin_home_sliders';
export const HOME_SLIDERS_UPDATED_EVENT = 'nightbus_home_sliders_updated';

export const DEFAULT_AD_SLIDES = [
  {
    _id: 'ad_yatra_01',
    category: 'Tirth Yatra',
    badge: 'TIRTH YATRA AD',
    title: 'Char Dham & Jyotirlinga Yatra Packages',
    subtitle: 'Verified AC Sleeper pilgrimage coaches with VIP temple darshan & Satvik meals.',
    image: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Explore Yatra',
    targetRoute: '/yatra',
    accent: '#f59e0b',
    isActive: true,
  },
  {
    _id: 'ad_daily_bus_02',
    category: 'Daily Bus',
    badge: 'DAILY BUS SERVICE',
    title: 'Daily Overnight Intercity AC Sleeper Express',
    subtitle: 'Confirmed 2+1 luxury berths across Katni, Jabalpur, Bhopal & Indore with live GPS.',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Book Daily Bus',
    targetRoute: '/results',
    accent: '#4f46e5',
    isActive: true,
  },
  {
    _id: 'ad_marketplace_03',
    category: 'Marketplace',
    badge: 'MARKETPLACE SERVICES',
    title: 'Onboard Satvik Dining & Marketplace Offers',
    subtitle: 'Order fresh thalis, travel essentials & verified highway dhaba stops to your berth.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Visit Marketplace',
    targetRoute: '/food',
    accent: '#ea580c',
    isActive: true,
  },
  {
    _id: 'ad_rental_04',
    category: 'Marketplace',
    badge: 'CHARTER & RENTAL',
    title: 'Wedding & Group Bus Rentals — Direct Bids',
    subtitle: 'Hire AC or Non-AC coaches with luggage boot & transparent owner quotes.',
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Request Rental',
    targetRoute: '/rentals',
    accent: '#0284c7',
    isActive: true,
  },
];

export const DEFAULT_GREEN_SLIDES = [
  {
    _id: 'green_ev_01',
    category: '100% EV Coach',
    badge: 'GO GREEN • 100% EMISSION-FREE EV',
    title: 'Zero-Smoke 100% Electric Bus Fleet',
    subtitle: 'Pure electric sleeper coaches with zero tailpipe fumes, zero diesel noise & clean air.',
    impactNote: '0g CO₂ Tailpipe Emission',
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Book Zero-Emission EV',
    targetRoute: '/results',
    isActive: true,
  },
  {
    _id: 'green_air_02',
    category: 'Clean Air & Water',
    badge: 'AIR & WATER CONSERVATION',
    title: 'Fighting Air Pollution on Indian Highways',
    subtitle: 'Each electric bus corridor prevents tonnes of particulate smoke & preserves breathable cities.',
    impactNote: 'Clean Air Initiative',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'View Green Routes',
    targetRoute: '/yatra',
    isActive: true,
  },
  {
    _id: 'green_sdg_03',
    category: 'Sustainable Development',
    badge: 'SUSTAINABLE DEVELOPMENT',
    title: 'Solar Depots, Water Recycling & Eco Mobility',
    subtitle: 'Recycled bus-wash water systems, solar EV charging hubs & zero-plastic Yatra coaches.',
    impactNote: 'Save Water • Protect Earth',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Our Green Mission',
    targetRoute: '/yatra',
    isActive: true,
  },
];

export const DEFAULT_HILL_STATION_SLIDES = [
  {
    _id: 'hill_pachmarhi_01',
    region: 'Madhya Pradesh',
    badge: 'OPTIONAL TOUR ADD-ON • MARKETPLACE',
    title: 'Pachmarhi Jungle Safari & Dhoopgarh Cabs',
    subtitle: 'Optional open Gypsy safari, Bee Falls taxi & cave sightseeing add-ons curated in our Marketplace.',
    tag: 'Optional • Instant Cab & Safari',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Book Safari / Taxi Add-on',
    targetRoute: '/rentals',
    isActive: true,
  },
  {
    _id: 'hill_munnar_02',
    region: 'South India • Kerala',
    badge: 'SOUTH HILL STATION SPECIAL',
    title: 'Munnar & Thekkady Tea Valley SUVs & Safari',
    subtitle: 'Verified hill-permit cabs, Eravikulam viewpoints & Periyar wildlife boat add-ons paired with bus tours.',
    tag: 'Verified Local Partners',
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Add South Tour Cab',
    targetRoute: '/rentals',
    isActive: true,
  },
  {
    _id: 'hill_ooty_03',
    region: 'South India • Nilgiris',
    badge: 'NILGIRI HILL MOBILITY AD',
    title: 'Ooty, Coonoor & Kodaikanal Point-to-Point Taxis',
    subtitle: 'Pre-book optional Toy Train station transfers, Doddabetta cabs & mist-valley tour Gypsies effortlessly.',
    tag: 'Zero Surge • Admin Verified',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Explore Hill Add-ons',
    targetRoute: '/rentals',
    isActive: true,
  },
  {
    _id: 'hill_coorg_04',
    region: 'South India • Karnataka',
    badge: 'OPTIONAL ADVENTURE PACK',
    title: 'Coorg & Chikmagalur 4x4 Jeep & Falls Transfer',
    subtitle: 'Coffee estate trails, Abbey Falls local taxis & Mullayanagiri jeep add-ons directly via NightBus Marketplace.',
    tag: 'Book Optional Add-on',
    image: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1000&auto=format&fit=crop&q=80',
    ctaText: 'Reserve 4x4 & Cabs',
    targetRoute: '/rentals',
    isActive: true,
  },
];

export const DEFAULT_HERO_BANNERS = [
  {
    _id: 'b1',
    title: 'Char Dham Special Yatra',
    subtitle: 'Flat 20% OFF on all Sleeper Coach Bookings',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1000&auto=format&fit=crop&q=80',
    link: '/yatra',
    isActive: true,
  },
  {
    _id: 'b2',
    title: 'Ujjain & Omkareshwar Circuit',
    subtitle: 'Weekend Luxury Sleeper Tour with Guided Darshan',
    image: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=1000&auto=format&fit=crop&q=80',
    link: '/yatra',
    isActive: true,
  },
];

export const loadAdminHomeSliders = () => {
  try {
    const raw = localStorage.getItem(ADMIN_HOME_SLIDERS_KEY);
    if (!raw) {
      return {
        adSlides: DEFAULT_AD_SLIDES,
        greenSlides: DEFAULT_GREEN_SLIDES,
        hillSlides: DEFAULT_HILL_STATION_SLIDES,
        heroBanners: DEFAULT_HERO_BANNERS,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      adSlides: Array.isArray(parsed?.adSlides) && parsed.adSlides.length > 0
        ? parsed.adSlides
        : DEFAULT_AD_SLIDES,
      greenSlides: Array.isArray(parsed?.greenSlides) && parsed.greenSlides.length > 0
        ? parsed.greenSlides
        : DEFAULT_GREEN_SLIDES,
      hillSlides: Array.isArray(parsed?.hillSlides) && parsed.hillSlides.length > 0
        ? parsed.hillSlides
        : DEFAULT_HILL_STATION_SLIDES,
      heroBanners: Array.isArray(parsed?.heroBanners) && parsed.heroBanners.length > 0
        ? parsed.heroBanners
        : DEFAULT_HERO_BANNERS,
    };
  } catch {
    return {
      adSlides: DEFAULT_AD_SLIDES,
      greenSlides: DEFAULT_GREEN_SLIDES,
      hillSlides: DEFAULT_HILL_STATION_SLIDES,
      heroBanners: DEFAULT_HERO_BANNERS,
    };
  }
};

export const saveAdminHomeSliders = (sliders) => {
  try {
    const payload = {
      adSlides: Array.isArray(sliders?.adSlides) ? sliders.adSlides : DEFAULT_AD_SLIDES,
      greenSlides: Array.isArray(sliders?.greenSlides) ? sliders.greenSlides : DEFAULT_GREEN_SLIDES,
      hillSlides: Array.isArray(sliders?.hillSlides) ? sliders.hillSlides : DEFAULT_HILL_STATION_SLIDES,
      heroBanners: Array.isArray(sliders?.heroBanners) ? sliders.heroBanners : DEFAULT_HERO_BANNERS,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(ADMIN_HOME_SLIDERS_KEY, JSON.stringify(payload));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(HOME_SLIDERS_UPDATED_EVENT, { detail: payload }));
    }
    return payload;
  } catch {
    return sliders;
  }
};

export const isGreenBackendBanner = (ad = {}) => {
  const hay = `${ad.title || ''} ${ad.subTitle || ''} ${ad.subtitle || ''} ${ad.ctaText || ''}`.toLowerCase();
  return (
    hay.includes('[green]') ||
    hay.includes('go green') ||
    hay.includes('emission') ||
    hay.includes('electric bus') ||
    hay.includes('sustainable') ||
    hay.includes('pollution')
  );
};

export const isHillBackendBanner = (ad = {}) => {
  const hay = `${ad.title || ''} ${ad.subTitle || ''} ${ad.subtitle || ''} ${ad.category || ''} ${ad.ctaText || ''}`.toLowerCase();
  return (
    hay.includes('[hill]') ||
    hay.includes('pachmarhi') ||
    hay.includes('hill station') ||
    hay.includes('safari') ||
    hay.includes('munnar') ||
    hay.includes('ooty') ||
    hay.includes('coorg')
  );
};
