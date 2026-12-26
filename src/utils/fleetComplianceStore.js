// ==================== src/utils/fleetComplianceStore.js ====================
// Shared state helpers for:
// 1) Crew Roster (Captain compulsory, Conductor compulsory, Cleaner optional) + Emergency Driver OTP Authority
// 2) 24-72h Admin Bus Document Verification Queue synced between BusManagementScreen & Admin Dashboard

export const BUSES_STORAGE_KEY = 'nightbus_owner_buses';
export const CREW_AUTH_REQUESTS_KEY = 'nightbus_crew_authority_requests_v1';
export const ADMIN_BUS_DECISIONS_KEY = 'nightbus_admin_bus_decisions_v1';

export const loadCrewAuthorityRequests = () => {
  try {
    const raw = localStorage.getItem(CREW_AUTH_REQUESTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveCrewAuthorityRequests = (list) => {
  try {
    localStorage.setItem(CREW_AUTH_REQUESTS_KEY, JSON.stringify((list || []).slice(0, 40)));
  } catch {}
};

export const addCrewAuthorityRequest = (payload) => {
  const req = {
    id: `CREW-REQ-${Date.now().toString().slice(-6)}`,
    busId: payload.busId || '',
    busNumber: payload.busNumber || 'MP-04-NB-1122',
    busName: payload.busName || 'Night Bus Coach',
    conductorName: payload.conductorName || 'Bus Conductor',
    driverName: payload.driverName || 'Bus Captain / Driver',
    issueType: payload.issueType || 'Mobile Damaged / Screen Broken',
    notes: payload.notes || '',
    status: 'pending', // 'pending' | 'approved' | 'rejected' | 'revoked'
    requestedAt: new Date().toISOString(),
  };
  const next = [req, ...loadCrewAuthorityRequests()];
  saveCrewAuthorityRequests(next);
  return req;
};

export const decideCrewAuthorityRequest = (reqId, decision = 'approved') => {
  const next = loadCrewAuthorityRequests().map((r) =>
    r.id === reqId
      ? { ...r, status: decision, decidedAt: new Date().toISOString() }
      : r
  );
  saveCrewAuthorityRequests(next);
  return next;
};

export const loadAdminBusDecisions = () => {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_BUS_DECISIONS_KEY) || '{}') || {};
  } catch {
    return {};
  }
};

export const saveAdminBusDecision = (busId, status, reason = '') => {
  if (!busId) return;
  try {
    const map = loadAdminBusDecisions();
    map[String(busId)] = {
      verificationStatus: status, // 'approved' | 'rejected' | 'pending_approval'
      rejectionReason: status === 'rejected' ? reason : '',
      verifiedAt: status === 'approved' ? new Date().toISOString() : undefined,
      isActive: status === 'approved',
    };
    localStorage.setItem(ADMIN_BUS_DECISIONS_KEY, JSON.stringify(map));

    // Also mirror directly into nightbus_owner_buses if present
    const raw = localStorage.getItem(BUSES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const updated = parsed.map((b) =>
          String(b._id) === String(busId) ? { ...b, ...map[String(busId)] } : b
        );
        localStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify(updated));
      }
    }
  } catch {}
};

export const formatSlaRemaining = (submittedAt, slaHours = 48) => {
  if (!submittedAt) return '24–72h Admin Document Check';
  const start = new Date(submittedAt).getTime();
  if (Number.isNaN(start)) return '24–72h Admin Document Check';
  const deadline = start + slaHours * 3600000;
  const hrsLeft = Math.max(0, Math.round((deadline - Date.now()) / 3600000));
  if (hrsLeft === 0) return 'SLA window ready for Admin approval (24–72h check)';
  return `Est. ${hrsLeft}h left in ${slaHours}h verification window (24–72h SLA)`;
};
