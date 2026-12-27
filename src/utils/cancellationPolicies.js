// ==================== src/utils/cancellationPolicies.js ====================
// Admin-defined preset cancellation policy bundles.
// Bus Owners can ONLY choose from Admin's active preset bundles (never free-type custom rules).
// Selected policies are highlighted to customers during booking and enforced on cancellation.

const ADMIN_POLICIES_STORAGE_KEY = 'nightbus_admin_cancellation_policies';
const OWNER_ENTITY_POLICY_MAP_KEY = 'nightbus_owner_entity_policies';

export const DEFAULT_ADMIN_POLICY_BUNDLES = [
  {
    id: 'pol_flex_standard',
    name: 'Flexi Saver Multi-Tier Policy',
    badge: 'Recommended • High Trust',
    accentColor: '#059669',
    summary: 'Balanced tiered refund window with instant wallet credit and free boarding point edits.',
    isActive: true,
    createdBy: 'Admin',
    slabs: [
      { minHours: 24, maxHours: null, label: 'More than 24 hrs before departure', refundPercent: 90, note: '10% nominal platform fee' },
      { minHours: 12, maxHours: 24, label: '12 to 24 hrs before departure', refundPercent: 75, note: '25% cancellation deduction' },
      { minHours: 4, maxHours: 12, label: '4 to 12 hrs before departure', refundPercent: 50, note: '50% late cancellation deduction' },
      { minHours: 0, maxHours: 4, label: 'Less than 4 hrs / After departure', refundPercent: 0, note: 'No cash refund • Eligible for 20% reschedule voucher' },
    ],
    terms: [
      'Instant automated refund processed directly to Night Bus Wallet / original payment source within 2-4 hours.',
      'Free passenger name or boarding/drop point update allowed up to 2 hours prior to departure.',
      '100% full refund if coach is cancelled or delayed by more than 3 hours by the operator.',
      'Partial berth cancellation allowed on multi-seat bookings without cancelling the entire PNR.',
    ],
  },
  {
    id: 'pol_pilgrim_easy',
    name: 'Pilgrim & Yatra Easy Cancel Shield',
    badge: 'Pilgrim Friendly • Up to 100%',
    accentColor: '#4f46e5',
    summary: 'Designed for Yatra tours & family trips with 100% early cancellation and medical emergency protection.',
    isActive: true,
    createdBy: 'Admin',
    slabs: [
      { minHours: 48, maxHours: null, label: '48+ hrs before journey start', refundPercent: 100, note: 'Zero deduction • Full 100% refund' },
      { minHours: 24, maxHours: 48, label: '24 to 48 hrs before journey start', refundPercent: 85, note: '15% tour reservation fee' },
      { minHours: 6, maxHours: 24, label: '6 to 24 hrs before journey start', refundPercent: 60, note: '40% hotel & meal prep retention' },
      { minHours: 0, maxHours: 6, label: 'Under 6 hrs before journey start', refundPercent: 25, note: '25% credit to Night Bus Wallet' },
    ],
    terms: [
      '100% full refund guarantee when cancelled at least 48 hours prior to departure.',
      'Family seat / pilgrim substitution allowed free of cost up to 6 hours before departure.',
      'Medical or weather-disruption emergency waiver eligible for 80% wallet credit.',
      'All Satvik meal & temple darshan pass refunds settled automatically in a single breakdown.',
    ],
  },
  {
    id: 'pol_strict_peak',
    name: 'Peak Express Saver (Strict)',
    badge: 'Festival / Peak Season',
    accentColor: '#d97706',
    summary: 'Reduced fare protection bundle for peak holiday corridors and last-minute express coaches.',
    isActive: true,
    createdBy: 'Admin',
    slabs: [
      { minHours: 72, maxHours: null, label: 'More than 72 hrs before departure', refundPercent: 70, note: '30% seat hold fee' },
      { minHours: 24, maxHours: 72, label: '24 to 72 hrs before departure', refundPercent: 40, note: '60% peak demand retention' },
      { minHours: 0, maxHours: 24, label: 'Within 24 hrs of departure', refundPercent: 0, note: 'Non-refundable peak-season seat' },
    ],
    terms: [
      'Seats confirmed under Peak Express Saver cannot be cancelled for cash within 24 hours of departure.',
      'Passenger transfer to another family member allowed up to 4 hours before departure.',
      '100% refund still applies if the bus operator cancels the trip.',
    ],
  },
];

export const getAdminPolicyBundles = () => {
  try {
    if (typeof window === 'undefined') return DEFAULT_ADMIN_POLICY_BUNDLES;
    const raw = window.localStorage.getItem(ADMIN_POLICIES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_ADMIN_POLICY_BUNDLES;
};

export const saveAdminPolicyBundles = (bundles) => {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ADMIN_POLICIES_STORAGE_KEY, JSON.stringify(bundles));
  } catch {}
};

export const getOwnerEntityPolicyMap = () => {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(OWNER_ENTITY_POLICY_MAP_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const setOwnerEntityPolicyId = (entityId, policyId) => {
  if (!entityId || !policyId) return;
  try {
    const map = getOwnerEntityPolicyMap();
    map[entityId] = policyId;
    window.localStorage.setItem(OWNER_ENTITY_POLICY_MAP_KEY, JSON.stringify(map));
  } catch {}
};

export const getPolicyBundleById = (policyId, fallbackId = 'pol_flex_standard') => {
  const bundles = getAdminPolicyBundles();
  const found = bundles.find((b) => b.id === policyId);
  if (found) return found;
  return bundles.find((b) => b.id === fallbackId) || bundles[0] || DEFAULT_ADMIN_POLICY_BUNDLES[0];
};

export const getPolicyForEntity = (entity, isYatra = false) => {
  const defaultId = isYatra ? 'pol_pilgrim_easy' : 'pol_flex_standard';
  if (!entity) return getPolicyBundleById(defaultId, defaultId);
  if (entity.cancellationPolicy && Array.isArray(entity.cancellationPolicy.slabs)) {
    return entity.cancellationPolicy;
  }
  const map = getOwnerEntityPolicyMap();
  const mappedId = entity.cancellationPolicyId || map[entity._id] || map[entity.busId] || map[entity.packageId] || defaultId;
  return getPolicyBundleById(mappedId, defaultId);
};

const parseTimeTo24Hr = (timeVal = '21:30') => {
  const str = String(timeVal || '').trim();
  const match = str.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if (!match) return '21:30:00';
  let hours = Number(match[1]);
  const mins = Number(match[2]);
  const mer = (match[3] || '').toUpperCase();
  if (mer === 'PM' && hours < 12) hours += 12;
  if (mer === 'AM' && hours === 12) hours = 0;
  if (Number.isNaN(hours) || Number.isNaN(mins) || hours < 0 || hours > 23 || mins < 0 || mins > 59) {
    return '21:30:00';
  }
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;
};

export const computeDepartureDate = (dateVal, timeVal = '21:30') => {
  if (!dateVal) return new Date(Date.now() + 36 * 3600 * 1000);
  const str = String(dateVal).trim();
  let parsed = null;
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const cleanTime = parseTimeTo24Hr(timeVal);
    parsed = new Date(`${str.slice(0, 10)}T${cleanTime}`);
  } else {
    parsed = new Date(`${str} ${timeVal || ''}`.trim());
  }
  if (!parsed || isNaN(parsed.getTime())) {
    return new Date(Date.now() + 36 * 3600 * 1000);
  }
  return parsed;
};

export const calculateRefundBreakdown = (policyBundle, departureDateVal, departureTimeVal, totalAmount) => {
  const policy = policyBundle && Array.isArray(policyBundle.slabs) ? policyBundle : DEFAULT_ADMIN_POLICY_BUNDLES[0];
  const amount = Math.max(0, Number(totalAmount) || 0);
  const depDate = computeDepartureDate(departureDateVal, departureTimeVal);
  const rawHours = (depDate.getTime() - Date.now()) / (1000 * 60 * 60);
  const hoursRemaining = Math.max(0, rawHours);

  let matchedSlab = null;
  if (rawHours < 0) {
    matchedSlab = { label: 'After departure (No refund)', refundPercent: 0, note: 'Departure time has passed' };
  } else {
    const sortedSlabs = [...policy.slabs].sort((a, b) => Number(b.minHours || 0) - Number(a.minHours || 0));
    matchedSlab = sortedSlabs[sortedSlabs.length - 1];
    for (const slab of sortedSlabs) {
      const minH = Number(slab.minHours || 0);
      const maxH = slab.maxHours !== null && slab.maxHours !== undefined ? Number(slab.maxHours) : Infinity;
      if (rawHours >= minH && rawHours <= maxH) {
        matchedSlab = slab;
        break;
      }
    }
  }

  const refundPercent = Math.max(0, Math.min(100, Number(matchedSlab?.refundPercent ?? 0)));
  const refundAmount = Math.round((amount * refundPercent) / 100);
  const cancellationFee = Math.max(0, amount - refundAmount);

  return {
    policy,
    hoursRemaining: Math.round(hoursRemaining * 10) / 10,
    matchedSlab,
    refundPercent,
    refundAmount,
    cancellationFee,
    originalAmount: amount,
  };
};
