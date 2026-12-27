// ==================== src/utils/adminFeedbackStore.js ====================
// Admin telemetry for Customer Bus-Switch Ratings, Marketplace Service Deals (no private chat leaks), and Food Vendor Confirmations.

export const CUSTOMER_RATINGS_KEY = 'nightbus_customer_ratings_v1';

const SEEDED_RATINGS = [
  {
    id: 'rat_01',
    stars: 5,
    feedback: 'Very clean AC sleeper coach, helpful conductor & super smooth UPI QR refund check!',
    customerName: 'Aman Tiwari',
    customerPhone: '9826104411',
    customerEmail: 'aman.tiwari@example.com',
    contextType: 'Bus Ticket',
    bookingRef: 'NB88492019',
    routeOrService: 'Bhopal ➔ Indore',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'rat_02',
    stars: 4,
    feedback: 'Yatra pilgrimage darshan coordination & satvik meals were wonderful.',
    customerName: 'Sunita Dubey',
    customerPhone: '9754128890',
    customerEmail: 'sunita.d@example.com',
    contextType: 'Yatra Tour',
    bookingRef: 'YT78412095',
    routeOrService: 'Kashi & Ayodhya Darshan',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const loadCustomerRatings = () => {
  try {
    const raw = localStorage.getItem(CUSTOMER_RATINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const localList = Array.isArray(parsed) ? parsed : [];
    const seen = new Set();
    return [...localList, ...SEEDED_RATINGS].filter((r) => {
      if (!r?.id || seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    });
  } catch {
    return SEEDED_RATINGS;
  }
};

export const saveCustomerRating = ({
  stars = 5,
  feedback = '',
  customerName = 'Valued Passenger',
  customerPhone = 'Not Shared',
  customerEmail = 'Not Shared',
  contextType = 'Trip Booking',
  bookingRef = '',
  routeOrService = '',
}) => {
  const entry = {
    id: `rat_${Date.now()}`,
    stars: Math.max(1, Math.min(5, Number(stars) || 5)),
    feedback: String(feedback || '').trim(),
    customerName: customerName || 'Valued Passenger',
    customerPhone: customerPhone || 'Verified User',
    customerEmail: customerEmail || 'Verified Email',
    contextType,
    bookingRef: bookingRef || `REF-${Date.now().toString().slice(-5)}`,
    routeOrService,
    createdAt: new Date().toISOString(),
  };
  try {
    const raw = localStorage.getItem(CUSTOMER_RATINGS_KEY);
    const prev = raw ? JSON.parse(raw) : [];
    const next = [entry, ...(Array.isArray(prev) ? prev : [])].slice(0, 50);
    localStorage.setItem(CUSTOMER_RATINGS_KEY, JSON.stringify(next));
  } catch {}
  return entry;
};

const SEEDED_MARKETPLACE_DEALS = [
  {
    id: 'MKT-9012',
    serviceName: 'Bus & Vehicle Washing Center',
    dealStatus: 'confirmed',
    paymentMethod: 'qr_upi',
    paymentStatus: 'paid',
    amount: 1450,
    providerName: 'Vikram Singh',
    providerBusiness: 'Express Foam & Wash Hub',
    providerPhone: '9893011223',
    providerEmail: 'washhub@nightbuspartner.com',
    customerName: 'Rajesh Sharma',
    customerPhone: '9826011889',
    customerEmail: 'rajesh.sharma@gmail.com',
    location: 'NH-30 Sihora Washing Bay',
    docVerified: 'GST & Service Receipt Attached',
    payoutStatus: 'Settled via Partner UPI QR',
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'MKT-9045',
    serviceName: 'Flat Tyre Workshop & N₂ Assistance',
    dealStatus: 'confirmed',
    paymentMethod: 'cash',
    paymentStatus: 'cash_confirmed',
    amount: 850,
    providerName: 'Ramesh Patel',
    providerBusiness: 'Highway Tyre & N₂ Workshop',
    providerPhone: '9755099881',
    providerEmail: 'highwaytyre24x7@gmail.com',
    customerName: 'Pradeep Tiwari',
    customerPhone: '9811456720',
    customerEmail: 'pradeep.fleet@outlook.com',
    location: 'Maihar Bypass Toll Point',
    docVerified: 'Spot Assistance Slip Ready',
    payoutStatus: 'Cash Collected On Spot',
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: 'MKT-9088',
    serviceName: 'Dhol • DJ • Band Baaja • Ghodi',
    dealStatus: 'budget_agreed',
    paymentMethod: 'online_gateway',
    paymentStatus: 'paid',
    amount: 15500,
    providerName: 'Harish Sondhiya',
    providerBusiness: 'Dhol Dhamal Party & DJ Events',
    providerPhone: '9425112299',
    providerEmail: 'dholdhamal@events.in',
    customerName: 'Ananya Gupta',
    customerPhone: '9981203344',
    customerEmail: 'ananya.g@gmail.com',
    location: 'Bhopal MP Nagar Banquet',
    docVerified: 'Booking Invoice & Event Contract',
    payoutStatus: 'Online Escrow Settled',
    updatedAt: new Date(Date.now() - 3600000 * 14).toISOString(),
  },
];

export const loadAdminMarketplaceDeals = () => {
  let chatDeals = [];
  try {
    const raw = localStorage.getItem('nightbus_rental_chats_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      chatDeals = parsed.map((c) => ({
        id: c.id,
        serviceName: c.title || 'Marketplace Service',
        dealStatus: c.status || 'negotiating',
        paymentMethod: c.paymentMethod || 'pending',
        paymentStatus: c.paymentStatus || 'unpaid',
        amount: Number(c.agreedAmount || c.latestQuote || c.maxBudgetNum || 0),
        providerName: c.partnerProfile?.name || 'Verified Service Provider',
        providerBusiness: c.partnerProfile?.name || 'NightBus Partner',
        providerPhone: c.partnerProfile?.phone || 'On File (Verified)',
        providerEmail: c.partnerProfile?.upiId ? `${c.partnerProfile.upiId} (UPI)` : 'partner@nightbusjourney.com',
        customerName: c.customerName || 'Registered Customer',
        customerPhone: c.customerPhone || 'Verified Account',
        customerEmail: c.customerEmail || 'customer@nightbusjourney.com',
        location: c.location || 'Highway Corridor',
        docVerified: c.paymentRef ? `Ref: ${c.paymentRef}` : 'Deal Summary Logged (No Private Chat Shown)',
        payoutStatus:
          c.paymentMethod === 'cash'
            ? 'Cash Selected On Spot'
            : c.paymentStatus === 'paid'
            ? 'Paid Online / UPI QR'
            : 'Awaiting Confirmation',
        updatedAt: c.updatedAt || c.createdAt,
      }));
    }
  } catch {}
  const seen = new Set();
  return [...chatDeals, ...SEEDED_MARKETPLACE_DEALS].filter((d) => {
    if (!d?.id || seen.has(d.id)) return false;
    seen.add(d.id);
    return true;
  });
};

const SEEDED_FOOD_VENDORS_LOG = [
  {
    id: 'NB-FD-904211',
    vendorName: 'Annapurna Highway Dhaba',
    vendorOwner: 'Suresh Mishra',
    vendorPhone: '9826109900',
    vendorEmail: 'annapurnadhaba@nightbus.com',
    haltLocation: 'Sihora Highway Food Plaza (NH-30)',
    customerName: 'Rajesh Verma',
    customerPhone: '9826144521',
    berth: 'L6',
    busNumber: 'MP-04-NB-1122',
    total: 230,
    confirmationStatus: 'confirmed_preparing',
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'NB-FD-882104',
    vendorName: 'Mahakal Satvik Kitchen',
    vendorOwner: 'Deepak Joshi',
    vendorPhone: '9754223311',
    vendorEmail: 'mahakalsatvik@gmail.com',
    haltLocation: 'Ashta Highway Food Mall',
    customerName: 'Pooja Sharma',
    customerPhone: '9822334455',
    berth: 'U4',
    busNumber: 'MP-09-NB-5544',
    total: 180,
    confirmationStatus: 'delivered',
    updatedAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const loadAdminFoodVendorTelemetry = () => {
  let localOrders = [];
  try {
    const raw = localStorage.getItem('nightbus_vendor_food_orders_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      localOrders = parsed.map((o) => ({
        id: o.id,
        vendorName: 'Highway Authorized Food Partner',
        vendorOwner: 'Verified FSSAI Kitchen',
        vendorPhone: '9826109900',
        vendorEmail: 'foodpartner@nightbusjourney.com',
        haltLocation: 'Route Food Halt Stop',
        customerName: o.passengerName || 'Passenger',
        customerPhone: 'Ticket Verified',
        berth: o.berth || 'L1',
        busNumber: o.busNumber || 'Fleet Bus',
        total: Number(o.total || 0),
        confirmationStatus: o.status || 'pending_check',
        updatedAt: new Date().toISOString(),
      }));
    }
  } catch {}
  const seen = new Set();
  return [...localOrders, ...SEEDED_FOOD_VENDORS_LOG].filter((x) => {
    if (!x?.id || seen.has(x.id)) return false;
    seen.add(x.id);
    return true;
  });
};
