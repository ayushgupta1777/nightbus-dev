// ==================== src/utils/operationsComplianceStore.js ====================
// Shared client persistence & export utilities for Admin Privacy Locks, SOS Alert Routing,
// Offline Manifest + Sync Queue, Luggage Tagging, Breakdown Bus Shifts, FASTag Toll Profit,
// WhatsApp Alert Preferences, and Staff Wallet / Online Bhatta / Crew Settlements.

const PRIVACY_KEY = 'nightbus_admin_privacy_policy_v1';
const SOS_KEY = 'nightbus_sos_alerts';
const LUGGAGE_KEY = 'nightbus_luggage_tags_v1';
const OFFLINE_MANIFEST_KEY = 'nightbus_offline_manifest_cache_v1';
const OFFLINE_SYNC_QUEUE_KEY = 'nightbus_offline_sync_queue_v1';
const BUS_SHIFT_KEY = 'nightbus_breakdown_seat_shifts_v1';
const TOLL_FASTAG_KEY = 'nightbus_fastag_toll_ledger_v1';
const WHATSAPP_PREF_KEY = 'nightbus_whatsapp_prefs_v1';
const STAFF_WALLET_KEY = 'nightbus_staff_wallet_bhatta_v1';
const CREW_PROFILES_KEY = 'nightbus_crew_performance_profiles_v1';

const safeRead = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeWrite = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    window.dispatchEvent(new CustomEvent('nightbus_ops_sync', { detail: { key } }));
  } catch {}
};

// ── 1. Role-Based Passenger Privacy Policy ────────────────────────────────────
export const getPrivacyPolicy = () =>
  safeRead(PRIVACY_KEY, {
    blockThirdPartyAndUnassignedStaff: true,
    allowOwnerFullManifest: true,
    allowAssignedConductorOnly: true,
    updatedBy: 'Admin Oversight',
    updatedAt: new Date().toISOString(),
  });

export const savePrivacyPolicy = (patch) => {
  const next = {
    ...getPrivacyPolicy(),
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  safeWrite(PRIVACY_KEY, next);
  return next;
};

export const canViewSensitivePassengerData = ({ role = 'staff', staffRole = 'conductor', isAssignedToBus = true } = {}) => {
  const policy = getPrivacyPolicy();
  const r = String(role || '').toLowerCase();
  if (r === 'admin') return true;
  if (r === 'owner') return policy.allowOwnerFullManifest !== false;
  if (!policy.blockThirdPartyAndUnassignedStaff) return true;
  const sr = String(staffRole || '').toLowerCase();
  const isConductorOrCaptain = sr === 'conductor' || sr === 'captain' || sr === 'driver';
  return isConductorOrCaptain && Boolean(isAssignedToBus);
};

export const maskPassengerField = (value, type = 'text') => {
  const str = String(value || '').trim();
  if (!str) return 'Protected';
  if (type === 'otp') return '••••';
  if (type === 'phone') return str.length >= 4 ? `******${str.slice(-4)}` : 'Protected';
  return str.length > 2 ? `${str[0]}***${str.slice(-1)}` : '***';
};

// ── 2. Passenger SOS Alert Receiver (Synced with HomeScreen) ──────────────────
export const loadSosAlerts = () => {
  const list = safeRead(SOS_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const updateSosAlertStatus = (id, status, responderName = 'Bus Captain / Owner') => {
  const list = loadSosAlerts();
  const next = list.map((item) =>
    String(item.id) === String(id)
      ? { ...item, status, acknowledgedBy: responderName, updatedAt: new Date().toISOString() }
      : item
  );
  safeWrite(SOS_KEY, next);
  return next;
};

// ── 3. Luggage & Bag Tagging Store ────────────────────────────────────────────
const SEEDED_LUGGAGE = [
  {
    id: 'lug_seed_1',
    pnr: 'NB88492019',
    seatNumber: '4B',
    passengerName: 'Aman Tiwari',
    bagCount: 2,
    tagNumbers: '#NB-LUG-104, #NB-LUG-105',
    notes: '2 Suitcases loaded in left undercarriage boot',
    status: 'loaded',
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
];

export const loadLuggageTags = () => {
  const saved = safeRead(LUGGAGE_KEY, null);
  return Array.isArray(saved) ? saved : SEEDED_LUGGAGE;
};

export const upsertLuggageTag = (entry) => {
  const prev = loadLuggageTags();
  const id = entry.id || `lug_${Date.now()}`;
  const clean = {
    ...entry,
    id,
    bagCount: Math.max(1, Number(entry.bagCount) || 1),
    status: entry.status || 'loaded',
    updatedAt: new Date().toISOString(),
  };
  const exists = prev.some((x) => x.id === id || (x.pnr === clean.pnr && x.seatNumber === clean.seatNumber));
  const next = exists
    ? prev.map((x) => (x.id === id || (x.pnr === clean.pnr && x.seatNumber === clean.seatNumber) ? { ...x, ...clean } : x))
    : [clean, ...prev];
  safeWrite(LUGGAGE_KEY, next);
  return next;
};

// ── 4. Offline Manifest Cache, Sync Queue & CSV/PDF Reports ───────────────────
export const saveOfflineManifestSnapshot = (entries = []) => {
  const payload = {
    cachedAt: new Date().toISOString(),
    count: entries.length,
    entries,
  };
  safeWrite(OFFLINE_MANIFEST_KEY, payload);
  return payload;
};

export const loadOfflineManifestSnapshot = () =>
  safeRead(OFFLINE_MANIFEST_KEY, { cachedAt: null, count: 0, entries: [] });

export const loadOfflineSyncQueue = () => {
  const q = safeRead(OFFLINE_SYNC_QUEUE_KEY, []);
  return Array.isArray(q) ? q : [];
};

export const enqueueOfflineVerification = (item) => {
  const prev = loadOfflineSyncQueue();
  const entry = {
    id: `sync_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ...item,
    syncStatus: 'pending_sync',
    queuedAt: new Date().toISOString(),
  };
  const next = [entry, ...prev];
  safeWrite(OFFLINE_SYNC_QUEUE_KEY, next);
  return next;
};

export const markOfflineQueueSynced = (ids = null) => {
  if (!ids) {
    safeWrite(OFFLINE_SYNC_QUEUE_KEY, []);
    return [];
  }
  const idSet = new Set(ids);
  const next = loadOfflineSyncQueue().filter((x) => !idSet.has(x.id));
  safeWrite(OFFLINE_SYNC_QUEUE_KEY, next);
  return next;
};

export const downloadCsvFile = (filename, headers = [], rows = []) => {
  const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const openPrintableManifestPdf = ({ title = 'NightBus Official Offline Manifest & Expense Audit', manifest = [], summaryRows = [] }) => {
  const win = window.open('', '_blank', 'width=840,height=720');
  if (!win) return false;
  const rowsHtml = manifest
    .map(
      (m, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${m.pnr || '-'}</strong></td>
        <td>${m.seatNumber || (Array.isArray(m.seats) ? m.seats.join(', ') : '-')}</td>
        <td>${m.passengerName || 'Passenger'}</td>
        <td>${m.passengerPhone || '-'}</td>
        <td>${m.from || '-'} -> ${m.to || '-'}</td>
        <td>${m.isDropped ? 'DROPPED' : m.isBoarded ? 'BOARDED' : m.offlinePendingSync ? 'PENDING SYNC' : 'PENDING'}</td>
      </tr>`
    )
    .join('');

  const summaryHtml = summaryRows
    .map((s) => `<div class="stat"><span>${s.label}</span><strong>${s.value}</strong></div>`)
    .join('');

  win.document.write(`<!doctype html>
  <html><head><title>${title}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;padding:24px;color:#0f172a}
    h1{font-size:18px;margin:0 0 4px} .meta{font-size:12px;color:#475569;margin-bottom:14px}
    .stats{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px}
    .stat{border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;min-width:130px}
    .stat span{display:block;font-size:10px;color:#64748b;text-transform:uppercase;font-weight:700}
    .stat strong{font-size:14px;color:#0f172a}
    table{width:100%;border-collapse:collapse;font-size:12px}
    th,td{border:1px solid #cbd5e1;padding:7px 8px;text-align:left}
    th{background:#f1f5f9;font-size:11px;text-transform:uppercase}
  </style></head>
  <body>
    <h1>${title}</h1>
    <div class="meta">Generated: ${new Date().toLocaleString('en-IN')} • Valid for Offline Police / Toll / Highway Inspection</div>
    <div class="stats">${summaryHtml}</div>
    <table>
      <thead><tr><th>#</th><th>PNR</th><th>Seat/Berth</th><th>Passenger</th><th>Contact</th><th>Route</th><th>Status</th></tr></thead>
      <tbody>${rowsHtml || '<tr><td colspan="7">No passenger records</td></tr>'}</tbody>
    </table>
    <script>window.onload=function(){setTimeout(function(){window.print();},250);};</script>
  </body></html>`);
  win.document.close();
  return true;
};

// ── 5. Breakdown / Indirect Seat & Bus Shift Transfer ─────────────────────────
export const loadSeatShifts = () => {
  const list = safeRead(BUS_SHIFT_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const recordSeatShiftTransfer = (shift) => {
  const entry = {
    id: `shf_${Date.now()}`,
    ...shift,
    transferredAt: new Date().toISOString(),
  };
  const next = [entry, ...loadSeatShifts()];
  safeWrite(BUS_SHIFT_KEY, next);
  return next;
};

// ── 6. FASTag Toll Tracking & WhatsApp Integration ────────────────────────────
const DEFAULT_TOLL_LEDGER = {
  fastagBalance: 4850,
  entries: [
    { id: 'tl_1', busNumber: 'MP-04-NB-1122', fastagId: 'FASTAG-NB-441122', plazaName: 'Mandideep Toll Plaza (NH-46)', amount: 285, tripDate: 'Today 01:40 AM', status: 'auto_deducted' },
    { id: 'tl_2', busNumber: 'MP-04-NB-1122', fastagId: 'FASTAG-NB-441122', plazaName: 'Sihora Highway Plaza (NH-30)', amount: 340, tripDate: 'Today 04:15 AM', status: 'auto_deducted' },
  ],
};

export const loadTollLedger = () => safeRead(TOLL_FASTAG_KEY, DEFAULT_TOLL_LEDGER);

export const addFastagTollExpense = (entry) => {
  const cur = loadTollLedger();
  const amt = Math.max(0, Number(entry.amount) || 0);
  const next = {
    fastagBalance: Math.max(0, Number(cur.fastagBalance || 0) - amt),
    entries: [
      {
        id: `tl_${Date.now()}`,
        ...entry,
        amount: amt,
        tripDate: entry.tripDate || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        status: 'auto_deducted',
      },
      ...(cur.entries || []),
    ],
  };
  safeWrite(TOLL_FASTAG_KEY, next);
  return next;
};

export const loadWhatsappPrefs = () =>
  safeRead(WHATSAPP_PREF_KEY, {
    enabled: true,
    whatsappNumber: '+91 98260 11223',
    sendTollAlerts: true,
    sendLiveTracking: true,
    sendManifestDigest: true,
    lastDispatchedText: '',
  });

export const saveWhatsappPrefs = (patch) => {
  const next = { ...loadWhatsappPrefs(), ...patch, updatedAt: new Date().toISOString() };
  safeWrite(WHATSAPP_PREF_KEY, next);
  return next;
};

// ── 7. Staff Digital Wallet, Online Bhatta, Commission & Crew Settlement ───────
const DEFAULT_STAFF_WALLET = {
  balance: 4650,
  bhattaPending: 850,
  commissionEarned: 1420,
  transactions: [
    { id: 'tx_1', title: 'Online Trip Bhatta (Katni ➔ Bhopal)', category: 'bhatta', type: 'credit', amount: 650, status: 'credited', timestamp: 'Today, 07:30 AM' },
    { id: 'tx_2', title: 'Verified Boarding Incentive (32 Pax)', category: 'commission', type: 'credit', amount: 480, status: 'credited', timestamp: 'Yesterday, 11:20 PM' },
    { id: 'tx_3', title: 'Instant UPI Withdrawal to Bank ••4109', category: 'withdrawal', type: 'debit', amount: 1500, status: 'settled', timestamp: '2 days ago' },
  ],
};

export const loadStaffWalletState = () => safeRead(STAFF_WALLET_KEY, DEFAULT_STAFF_WALLET);

export const creditStaffWalletOrBhatta = ({ title, category = 'bhatta', amount = 0, type = 'credit' }) => {
  const cur = loadStaffWalletState();
  const amt = Math.max(1, Number(amount) || 0);
  const nextBal = type === 'credit' ? Number(cur.balance || 0) + amt : Math.max(0, Number(cur.balance || 0) - amt);
  const next = {
    ...cur,
    balance: nextBal,
    bhattaPending: category === 'bhatta' && type === 'credit' ? Math.max(0, Number(cur.bhattaPending || 0) - amt) : cur.bhattaPending,
    commissionEarned: category === 'commission' && type === 'credit' ? Number(cur.commissionEarned || 0) + amt : cur.commissionEarned,
    transactions: [
      {
        id: `tx_${Date.now()}`,
        title,
        category,
        type,
        amount: amt,
        status: type === 'credit' ? 'settled' : 'withdrawn',
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
      ...(cur.transactions || []),
    ],
  };
  safeWrite(STAFF_WALLET_KEY, next);
  return next;
};

// ── 8. Crew Performance Profiles ──────────────────────────────────────────────
const DEFAULT_CREW_PROFILES = [
  {
    id: 'crew_rajveer',
    name: 'Rajveer Yadav',
    role: 'Captain / Driver',
    phone: '+91 98265 44120',
    licenseNo: 'MP04-2018-0094122',
    experienceYears: 9,
    availability: 'On Duty',
    assignedBus: 'MP-04-NB-1122',
    assignedShift: 'Night Express (21:30 - 06:00)',
    rating: 4.9,
    onTimePct: 98,
    safetyScore: '100% Zero-Incident',
    attendancePct: 97,
    trainingStatus: 'Highway Night-Safety Certified',
    tripsCompleted: 142,
    bhattaPerTrip: 500,
    salaryDue: 18500,
  },
  {
    id: 'crew_mahesh',
    name: 'Mahesh Tiwari',
    role: 'Conductor',
    phone: '+91 97532 88104',
    licenseNo: 'COND-MP04-77219',
    experienceYears: 6,
    availability: 'On Duty',
    assignedBus: 'MP-04-NB-1122',
    assignedShift: 'Night Express (21:30 - 06:00)',
    rating: 4.8,
    onTimePct: 97,
    safetyScore: 'Verified OTP Handler',
    attendancePct: 95,
    trainingStatus: 'Luggage & SOS Drill Passed',
    tripsCompleted: 118,
    bhattaPerTrip: 350,
    salaryDue: 14200,
  },
];

export const loadCrewProfiles = () => safeRead(CREW_PROFILES_KEY, DEFAULT_CREW_PROFILES);

export const updateCrewProfile = (id, patch) => {
  const next = loadCrewProfiles().map((c) => (String(c.id) === String(id) ? { ...c, ...patch } : c));
  safeWrite(CREW_PROFILES_KEY, next);
  return next;
};
