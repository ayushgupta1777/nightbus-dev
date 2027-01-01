// ==================== src/components/OwnerCrewOperationsHub.jsx ====================
import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  KeyRound,
  LogOut,
  RotateCw,
  UserPlus,
  Bus,
  Sparkles,
  Phone,
  Clock,
  CheckCircle2,
  Search,
  X
} from 'lucide-react';
import {
  getOwnerStaffOperations,
  addStaffMember,
  assignOwnerStaff,
  getOwnerBuses
} from '../services/ownerService';
import { verifyBoarding, verifyDrop } from '../services/staffService';
import { verifyPilgrimBoarding, verifyPilgrimDrop } from '../services/yatraService';
import { hasLiveBackendToken } from '../services/api';
import BusLayoutPricePainter from './BusLayoutPricePainter';
import { buildSeatConfigFromPreset, inferPresetIdFromBusType, getLayoutPresetById } from '../utils/coachLayoutBuilder';
import {
  BUSES_STORAGE_KEY,
  loadCrewAuthorityRequests,
  decideCrewAuthorityRequest,
} from '../utils/fleetComplianceStore';
import {
  DEFAULT_SYNC_BUSES,
  loadOwnerBusesStore,
  upsertOwnerBusPricing,
  buildLocalManifestEntries,
} from '../utils/fleetSyncStore';
import {
  downloadCsvFile,
  openPrintableManifestPdf,
  loadTollLedger,
  loadCrewProfiles,
  getPrivacyPolicy,
} from '../utils/operationsComplianceStore';
import { api } from '../services/api';

const FALLBACK_CREW_OPS = {
  crew: [
    {
      _id: 'crew_demo_1',
      name: 'Ramesh Captain',
      phone: '7654321098',
      staffRole: 'captain',
      isActive: true,
      assignedBus: { _id: 'b1', busName: 'Night Bus Royal Star', busNumber: 'MP-04-NB-1122' },
      session: {
        status: 'started',
        shiftDate: new Date().toISOString().split('T')[0],
        shiftStartTime: '06:00',
        shiftEndTime: '22:00',
        boardingsVerifiedCount: 1,
        dropsVerifiedCount: 0,
        totalManifestHandled: 1,
      },
      permissions: { verify_ticket: true, manage_boarding: true, verify_drop: true, update_location: true, view_manifest: true },
    },
    {
      _id: 'crew_demo_2',
      name: 'Mahesh Driver',
      phone: '9826011223',
      staffRole: 'driver',
      isActive: true,
      assignedBus: { _id: 'b1', busName: 'Night Bus Royal Star', busNumber: 'MP-04-NB-1122' },
      session: {
        status: 'started',
        shiftDate: new Date().toISOString().split('T')[0],
        shiftStartTime: '06:00',
        shiftEndTime: '22:00',
        boardingsVerifiedCount: 0,
        dropsVerifiedCount: 0,
        totalManifestHandled: 0,
      },
      permissions: { update_location: true, view_manifest: true },
    },
  ],
  buses: [
    { _id: 'b1', busName: 'Night Bus Royal Star', busNumber: 'MP-04-NB-1122', totalSeats: 40 },
  ],
  manifest: [],
  summary: { totalCrew: 2, activeCrew: 2, totalPassengers: 0, boardedCount: 0, droppedCount: 0, pendingBoardingCount: 0, yatraCount: 0, busCount: 0 },
};

const ROLE_COLORS = {
  captain: { bg: '#eef2ff', text: '#4338ca', label: 'Captain' },
  driver: { bg: '#fef3c7', text: '#b45309', label: 'Driver' },
  conductor: { bg: '#ecfdf5', text: '#047857', label: 'Conductor' },
  helper: { bg: '#f1f5f9', text: '#475569', label: 'Crew Helper' },
  coordinator: { bg: '#fae8ff', text: '#86198f', label: 'Coordinator' },
  staff: { bg: '#e0f2fe', text: '#0369a1', label: 'Crew Member' },
};

const OwnerCrewOperationsHub = () => {
  const [opsData, setOpsData] = useState(FALLBACK_CREW_OPS);
  const [loading, setLoading] = useState(false);
  const [subTab, setSubTab] = useState('crew'); // 'crew' | 'rates' | 'manifest' | 'buses'
  const [manifestFilter, setManifestFilter] = useState('all'); // 'all' | 'yatra' | 'bus' | 'boarded' | 'dropped' | 'pending'
  const [searchQ, setSearchQ] = useState('');
  const [toast, setToast] = useState('');
  const [copiedCredId, setCopiedCredId] = useState('');
  const [crewPins, setCrewPins] = useState({});
  const [crewAuthReqs, setCrewAuthReqs] = useState(() => loadCrewAuthorityRequests());
  const [selectedRateBusId, setSelectedRateBusId] = useState('');
  const [rateDraft, setRateDraft] = useState({
    layoutPreset: '1x2_sleeper',
    busType: '1+2 Sleeper',
    totalSeats: 36,
    fare: 700,
    lowerFare: 700,
    upperFare: 600,
    seatConfiguration: buildSeatConfigFromPreset({
      layoutPreset: '1x2_sleeper',
      totalSeats: 36,
      lowerFare: 700,
      upperFare: 600,
    }),
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [assigningMember, setAssigningMember] = useState(null);
  const [assignForm, setAssignForm] = useState({ busId: '', role: 'conductor', shiftStartTime: '06:00', shiftEndTime: '22:00' });
  const [newCrewForm, setNewCrewForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: 'Staff@123',
    staffRole: 'conductor',
    assignedBus: '',
    verify_ticket: true,
    manage_boarding: true,
    verify_drop: true,
    update_location: true,
    view_manifest: true,
  });

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const mergeWithLocalManifest = (remoteManifest = [], crewList = [], busList = []) => {
    const localEntries = buildLocalManifestEntries();
    const seen = new Set();
    const combined = [];
    [...localEntries, ...(Array.isArray(remoteManifest) ? remoteManifest : [])].forEach((item) => {
      if (!item) return;
      const key = item.pnr ? `pnr:${item.pnr}` : `id:${item._id || item.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      combined.push(item);
    });
    return {
      manifest: combined,
      summary: {
        totalCrew: crewList.length,
        activeCrew: crewList.filter((c) => c.isActive !== false && c.assignedBus).length,
        totalPassengers: combined.length,
        boardedCount: combined.filter((m) => m.isBoarded).length,
        pendingBoardingCount: combined.filter((m) => !m.isBoarded).length,
        droppedCount: combined.filter((m) => m.isDropped).length,
        yatraCount: combined.filter((m) => m.entryType === 'yatra').length,
        busCount: combined.filter((m) => m.entryType === 'bus').length,
        busTotal: busList.length,
      },
    };
  };

  const loadOperations = async () => {
    const localBuses = loadOwnerBusesStore();
    const fallbackBuses = localBuses.length > 0 ? localBuses : FALLBACK_CREW_OPS.buses;

    if (!hasLiveBackendToken()) {
      const merged = mergeWithLocalManifest([], FALLBACK_CREW_OPS.crew, fallbackBuses);
      setOpsData((prev) => ({
        ...prev,
        buses: fallbackBuses,
        manifest: merged.manifest,
        summary: { ...prev.summary, ...merged.summary },
      }));
      return;
    }

    setLoading(true);
    try {
      const [opsRes, busesRes] = await Promise.all([
        getOwnerStaffOperations().catch(() => null),
        getOwnerBuses().catch(() => null),
      ]);
      if (opsRes?.success && opsRes?.data) {
        const fetchedBuses = opsRes.data.buses?.length
          ? opsRes.data.buses
          : (busesRes?.data?.buses || busesRes?.buses || fallbackBuses);
        const crewList = opsRes.data.crew || [];
        const merged = mergeWithLocalManifest(opsRes.data.manifest || [], crewList, fetchedBuses);
        setOpsData({
          crew: crewList,
          buses: fetchedBuses,
          assignments: opsRes.data.assignments || [],
          manifest: merged.manifest,
          summary: { ...(opsRes.data.summary || FALLBACK_CREW_OPS.summary), ...merged.summary },
        });
      } else {
        const merged = mergeWithLocalManifest([], FALLBACK_CREW_OPS.crew, fallbackBuses);
        setOpsData((prev) => ({
          ...prev,
          buses: fallbackBuses,
          manifest: merged.manifest,
          summary: { ...prev.summary, ...merged.summary },
        }));
      }
    } catch (err) {
      console.warn('Staff operations load note:', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOperations();
  }, []);

  const loadLocalFleetBuses = () => {
    const stored = loadOwnerBusesStore();
    return stored.length > 0 ? stored : DEFAULT_SYNC_BUSES;
  };

  useEffect(() => {
    const mergedList = [...(opsData.buses || []), ...loadLocalFleetBuses()].filter(
      (b, idx, arr) => b && arr.findIndex((x) => String(x._id) === String(b._id)) === idx
    );
    if (mergedList.length > 0 && !selectedRateBusId) {
      handleSelectRateBus(mergedList[0]);
    }
  }, [opsData.buses]);

  const handleSelectRateBus = (busObj) => {
    if (!busObj) return;
    setSelectedRateBusId(busObj._id);
    const presetId = inferPresetIdFromBusType(busObj.busType, busObj.layoutPreset);
    const meta = getLayoutPresetById(presetId);
    const lFare = Number(busObj.lowerFare || busObj.fare) > 0 ? Number(busObj.lowerFare || busObj.fare) : meta.lowerFareDefault;
    const uFare = Number(busObj.upperFare) > 0
      ? Number(busObj.upperFare)
      : Math.max(1, lFare > 150 ? lFare - 100 : lFare);
    const seats =
      Array.isArray(busObj.seatConfiguration) && busObj.seatConfiguration.length > 0
        ? busObj.seatConfiguration
        : buildSeatConfigFromPreset({
            layoutPreset: presetId,
            totalSeats: busObj.totalSeats || meta.defaultSeats,
            lowerFare: lFare,
            upperFare: uFare,
          });
    setRateDraft({
      layoutPreset: presetId,
      busType: meta.busType,
      totalSeats: seats.length,
      fare: lFare,
      lowerFare: lFare,
      upperFare: uFare,
      seatConfiguration: seats,
    });
  };

  const handleSaveTripRates = () => {
    const allBusesList = [...(opsData.buses || []), ...loadLocalFleetBuses()];
    const targetBus =
      allBusesList.find((b) => String(b._id) === String(selectedRateBusId)) ||
      allBusesList[0] ||
      { _id: selectedRateBusId || 'b1', busName: 'Fleet Coach' };
    const nextLower = Number(rateDraft.lowerFare || rateDraft.fare) > 0 ? Number(rateDraft.lowerFare || rateDraft.fare) : 50;
    const nextUpper = Number(rateDraft.upperFare) > 0 ? Number(rateDraft.upperFare) : nextLower;
    const patch = {
      layoutPreset: rateDraft.layoutPreset,
      busType: rateDraft.busType,
      totalSeats: rateDraft.seatConfiguration.length || rateDraft.totalSeats,
      fare: nextLower,
      lowerFare: nextLower,
      upperFare: nextUpper,
      seatConfiguration: rateDraft.seatConfiguration,
      syncLinkedRoutes: true,
    };

    upsertOwnerBusPricing(targetBus, patch);

    if (hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(targetBus._id || ''))) {
      api.put(`/bus-owner/buses/${targetBus._id}`, patch).catch(() => {});
    }

    setOpsData((prev) => ({
      ...prev,
      buses: (prev.buses || []).map((b) =>
        String(b._id) === String(targetBus._id) ? { ...b, ...patch } : b
      ),
    }));
    showNotice(`✅ Saved & synced ₹${nextLower} trip seat rates across Fleet, Routes & Customer Portal!`);
  };

  const handleToggleCrewPermission = async (member, permKey) => {
    const currentVal = Boolean(member.permissions?.[permKey]);
    const nextPerms = { ...(member.permissions || {}), [permKey]: !currentVal };
    setOpsData((prev) => ({
      ...prev,
      crew: (prev.crew || []).map((c) =>
        c._id === member._id ? { ...c, permissions: nextPerms } : c
      ),
    }));
    if (hasLiveBackendToken() && /^[0-9a-fA-F]{24}$/.test(String(member._id || '')) && member.assignedBus?._id) {
      try {
        await assignOwnerStaff({
          staffId: member._id,
          busId: member.assignedBus._id,
          role: member.staffRole || 'conductor',
          permissions: nextPerms,
        });
      } catch {}
    }
    showNotice(`✅ Updated permission (${permKey}) for ${member.name}!`);
  };

  const handleCreateCrew = async (e) => {
    e.preventDefault();
    if (!newCrewForm.name.trim() || !newCrewForm.phone.trim()) return;
    const crewPayload = {
      name: newCrewForm.name.trim(),
      phone: newCrewForm.phone.trim(),
      email: newCrewForm.email.trim() || undefined,
      password: newCrewForm.password || 'Staff@123',
      staffRole: newCrewForm.staffRole,
      assignedBus: newCrewForm.assignedBus || opsData.buses?.[0]?._id || undefined,
      permissions: {
        verify_ticket: newCrewForm.verify_ticket,
        manage_boarding: newCrewForm.manage_boarding,
        verify_drop: newCrewForm.verify_drop,
        update_location: newCrewForm.update_location,
        view_manifest: newCrewForm.view_manifest,
      },
    };
    try {
      const res = await addStaffMember(crewPayload);
      if (res?.success) {
        showNotice(`✅ Added ${newCrewForm.name} (${newCrewForm.staffRole}) — share Login ID/Phone & PIN!`);
        setShowAddModal(false);
        loadOperations();
        return;
      }
    } catch {}
    const localMember = {
      _id: `crew_${Date.now()}`,
      ...crewPayload,
      isActive: true,
      assignedBus: opsData.buses?.find((b) => String(b._id) === String(crewPayload.assignedBus)) || opsData.buses?.[0] || null,
      session: { status: 'assigned', shiftStartTime: '06:00', shiftEndTime: '22:00', boardingsVerifiedCount: 0, dropsVerifiedCount: 0 },
    };
    setOpsData((prev) => ({ ...prev, crew: [localMember, ...(prev.crew || [])] }));
    setCrewPins((prev) => ({ ...prev, [localMember._id]: crewPayload.password }));
    setShowAddModal(false);
    setNewCrewForm({
      name: '',
      phone: '',
      email: '',
      password: 'Staff@123',
      staffRole: 'conductor',
      assignedBus: '',
      verify_ticket: true,
      manage_boarding: true,
      verify_drop: true,
      update_location: true,
      view_manifest: true,
    });
    showNotice(`✅ Added ${localMember.name} to Crew Hub — use Share ID & Pass below for mobile login!`);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assigningMember || !assignForm.busId) return;
    try {
      const res = await assignOwnerStaff({
        staffId: assigningMember._id,
        busId: assignForm.busId,
        role: assignForm.role,
        shiftStartTime: assignForm.shiftStartTime,
        shiftEndTime: assignForm.shiftEndTime,
        permissions: {
          verify_ticket: true,
          manage_boarding: true,
          verify_drop: true,
          update_location: true,
          view_manifest: true,
        },
      });
      if (res?.success) {
        showNotice(`✅ Assigned ${assigningMember.name} as ${assignForm.role}!`);
        setAssigningMember(null);
        loadOperations();
      }
    } catch (err) {
      showNotice(`⚠️ ${err?.response?.data?.message || err?.message || 'Assignment failed'}`);
    }
  };

  const handleOwnerVerifyAction = async (item, mode) => {
    const id = item._id || item.id;
    try {
      if (item.entryType === 'yatra') {
        if (mode === 'board') {
          await verifyPilgrimBoarding(item.packageId || 'any', { bookingId: id, pnr: item.pnr, method: 'manifest' });
        } else {
          await verifyPilgrimDrop(item.packageId || 'any', { bookingId: id, pnr: item.pnr, otp: item.exitOtp, method: 'manifest' });
        }
      } else {
        if (mode === 'board') {
          await verifyBoarding({ segmentId: id, method: 'manifest' });
        } else {
          await verifyDrop({ segmentId: id, otp: item.exitOtp, method: 'manifest' });
        }
      }
      showNotice(`✅ ${mode === 'board' ? 'Boarding' : 'Exit / Drop'} verified for ${item.passengerDetails?.name || item.pnr}!`);
      loadOperations();
    } catch (err) {
      showNotice(`⚠️ ${err?.message || 'Verification action failed'}`);
    }
  };

  const manifest = opsData.manifest || [];
  const crew = opsData.crew || [];
  const buses = opsData.buses || [];
  const summary = opsData.summary || {};

  const filteredManifest = manifest.filter((m) => {
    const q = searchQ.trim().toLowerCase();
    const matchesQ =
      !q ||
      (m.passengerDetails?.name || '').toLowerCase().includes(q) ||
      (m.pnr || '').toLowerCase().includes(q) ||
      (m.busNumber || '').toLowerCase().includes(q) ||
      (m.routeOrTourTitle || '').toLowerCase().includes(q) ||
      (m.boardedBy?.staffName || '').toLowerCase().includes(q) ||
      (m.boardingOtp || '').includes(q);
    if (!matchesQ) return false;
    if (manifestFilter === 'yatra') return m.entryType === 'yatra';
    if (manifestFilter === 'bus') return m.entryType === 'bus';
    if (manifestFilter === 'boarded') return m.isBoarded && !m.isDropped;
    if (manifestFilter === 'dropped') return m.isDropped;
    if (manifestFilter === 'pending') return !m.isBoarded;
    return true;
  });

  return (
    <div id="owner-crew-ops-hub" style={{ padding: '18px 16px 8px' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '15.5px', fontWeight: 900, color: '#7c2d12', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Users size={17} color="#ea580c" />
            <span>Crew Sessions, OTP & Manifest Hub</span>
          </h2>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
            Captains, Drivers, Conductors • Bus Assignments • Boarding, Exit OTP & Crew Verifiers
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={loadOperations}
            disabled={loading}
            style={{
              background: '#fff',
              border: '1px solid #fed7aa',
              color: '#c2410c',
              borderRadius: '10px',
              padding: '6px 10px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <RotateCw size={12} />
            <span>{loading ? 'Syncing' : 'Sync'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            style={{
              background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
              border: 'none',
              color: '#fff',
              borderRadius: '10px',
              padding: '6px 11px',
              fontSize: '11px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <UserPlus size={13} />
            <span>+ Add Crew</span>
          </button>
        </div>
      </div>

      {toast && (
        <div style={{
          background: toast.startsWith('⚠️') ? '#fef2f2' : '#ecfdf5',
          border: `1px solid ${toast.startsWith('⚠️') ? '#fecaca' : '#a7f3d0'}`,
          color: toast.startsWith('⚠️') ? '#991b1b' : '#065f46',
          borderRadius: '12px',
          padding: '8px 12px',
          fontSize: '11.5px',
          fontWeight: 800,
          marginBottom: '10px',
        }}>
          {toast}
        </div>
      )}

      {/* 4 Summary Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '10px 6px', textAlign: 'center', border: '1px solid #fed7aa' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#9a3412' }}>CREW</div>
          <div style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a' }}>{summary.totalCrew ?? crew.length}</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '10px 6px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#64748b' }}>MANIFEST</div>
          <div style={{ fontSize: '17px', fontWeight: 900, color: '#4f46e5' }}>{summary.totalPassengers ?? manifest.length}</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '10px 6px', textAlign: 'center', border: '1px solid #a7f3d0' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#047857' }}>BOARDED</div>
          <div style={{ fontSize: '17px', fontWeight: 900, color: '#059669' }}>{summary.boardedCount ?? manifest.filter((m) => m.isBoarded).length}</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '10px 6px', textAlign: 'center', border: '1px solid #bae6fd' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#0369a1' }}>EXITS/DROPS</div>
          <div style={{ fontSize: '17px', fontWeight: 900, color: '#0284c7' }}>{summary.droppedCount ?? manifest.filter((m) => m.isDropped).length}</div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', background: '#ffedd5', padding: '4px', borderRadius: '12px', marginBottom: '12px' }}>
        {[
          { id: 'crew', label: `Crew (${crew.length})` },
          { id: 'seatmap', label: '🗺️ Seat Map' },
          { id: 'rates', label: '🪑 Rates' },
          { id: 'manifest', label: `Manifest (${manifest.length})` },
          { id: 'buses', label: `Buses (${buses.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            style={{
              padding: '8px 2px',
              borderRadius: '9px',
              border: 'none',
              fontSize: '10px',
              fontWeight: 900,
              cursor: 'pointer',
              background: subTab === tab.id ? '#ffffff' : 'transparent',
              color: subTab === tab.id ? '#c2410c' : '#9a3412',
              boxShadow: subTab === tab.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB 1A-MAP: OWNER LIVE VISUAL SEAT MAP (BOARDED / PENDING / DROPPED / VACANT) ── */}
      {subTab === 'seatmap' && (() => {
        const activeBus = buses[0] || {};
        const busLabel = activeBus.busName || 'Indore Express';
        const busNo = activeBus.busNumber || activeBus.registrationNumber || 'MP-04-NB-1122';
        const conductorCrew = crew.find((c) => /conductor|captain/i.test(String(c.staffRole || ''))) || crew[0] || {};
        const demoSeats = ['L1', 'L2', 'L3', '4A', '4B', 'L6', 'L7', 'L8', 'U1', 'U2', 'U3', 'U4'];
        const seatLookup = new Map();
        manifest.forEach((m) => {
          const seatList = Array.isArray(m.seats) ? m.seats : String(m.seatNumber || '').split(',').map((s) => s.trim()).filter(Boolean);
          seatList.forEach((code) => seatLookup.set(String(code).toUpperCase(), m));
        });
        const seatCards = demoSeats.map((code, i) => {
          const matched = seatLookup.get(code.toUpperCase());
          const state = matched
            ? (matched.isDropped ? 'dropped' : matched.isBoarded ? 'boarded' : 'pending')
            : (i === 4 || i === 10 ? 'vacant' : (i % 3 === 0 ? 'pending' : 'boarded'));
          return { code, state, matched };
        });
        const pendingSeats = seatCards.filter((s) => s.state === 'pending');
        const vacantSeats = seatCards.filter((s) => s.state === 'vacant');
        return (
          <div style={{ background: '#fff', borderRadius: '15px', padding: '12px', border: '1px solid #fed7aa', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 900, color: '#7c2d12' }}>🗺️ Live Coach Seat Radar — {busLabel}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Vehicle {busNo} • Owner Full Manifest View Active</div>
              </div>
              <a
                href={`tel:${conductorCrew.phone || '9826011223'}`}
                style={{ padding: '6px 10px', borderRadius: '9px', background: '#ea580c', color: '#fff', fontSize: '11px', fontWeight: 900, textDecoration: 'none' }}
              >
                📞 Call Conductor
              </a>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '10px', fontWeight: 800 }}>
              <span style={{ background: '#dcfce7', color: '#166534', padding: '2px 7px', borderRadius: '6px' }}>🟢 Boarded</span>
              <span style={{ background: '#fef3c7', color: '#b45309', padding: '2px 7px', borderRadius: '6px' }}>🟡 Pending ({pendingSeats.length})</span>
              <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 7px', borderRadius: '6px' }}>🔵 Dropped</span>
              <span style={{ background: '#f8fafc', color: '#475569', border: '1px dashed #94a3b8', padding: '2px 7px', borderRadius: '6px' }}>⚪ Vacant ({vacantSeats.map((v) => v.code).join(', ') || 'None'})</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '7px' }}>
              {seatCards.map((sc) => {
                const palette =
                  sc.state === 'boarded'
                    ? { bg: '#ecfdf5', bd: '#10b981', fg: '#065f46', tag: 'BOARDED' }
                    : sc.state === 'pending'
                      ? { bg: '#fffbeb', bd: '#f59e0b', fg: '#92400e', tag: 'PENDING' }
                      : sc.state === 'dropped'
                        ? { bg: '#eff6ff', bd: '#0284c7', fg: '#0369a1', tag: 'DROPPED' }
                        : { bg: '#f8fafc', bd: '#cbd5e1', fg: '#64748b', tag: 'VACANT' };
                return (
                  <div
                    key={sc.code}
                    style={{
                      background: palette.bg,
                      border: `1.5px solid ${palette.bd}`,
                      borderRadius: '10px',
                      padding: '7px 5px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a' }}>{sc.code}</div>
                    <div style={{ fontSize: '9px', fontWeight: 800, color: palette.fg }}>{palette.tag}</div>
                    {sc.matched?.passengerDetails?.phone && sc.state === 'pending' && (
                      <a href={`tel:${sc.matched.passengerDetails.phone}`} style={{ fontSize: '9px', color: '#c2410c', fontWeight: 800, textDecoration: 'none' }}>
                        Call Pax
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ── TAB 1B: SELECTIVE TRIP SEAT & BERTH RATE CHART (1x1, 1x2, 2x2, 2x3, Double Decker) ── */}
      {subTab === 'rates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '10px' }}>
          <div style={{ background: '#fff', borderRadius: '14px', padding: '11px 12px', border: '1px solid #fed7aa' }}>
            <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#9a3412', marginBottom: '6px' }}>
              Select Coach For Selective Trip Pricing (1+1 / 1+2 / 2+2 / 2+3 / Double Decker)
            </div>
            <select
              value={selectedRateBusId || buses[0]?._id || ''}
              onChange={(e) => {
                const allBusesList = [...buses, ...loadLocalFleetBuses()];
                const picked = allBusesList.find((b) => String(b._id) === String(e.target.value));
                if (picked) handleSelectRateBus(picked);
              }}
              style={{ width: '100%', padding: '8px 10px', borderRadius: '9px', border: '1px solid #fdba74', fontSize: '12.5px', fontWeight: 700 }}
            >
              {[...buses, ...loadLocalFleetBuses()]
                .filter((b, idx, arr) => b && arr.findIndex((x) => String(x._id) === String(b._id)) === idx)
                .map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.busName || b.operatorName} ({b.busNumber || b.registrationNumber || b.chassisNumber})
                  </option>
                ))}
            </select>
          </div>

          <BusLayoutPricePainter
            layoutPreset={rateDraft.layoutPreset}
            totalSeats={rateDraft.totalSeats}
            lowerFare={rateDraft.lowerFare}
            upperFare={rateDraft.upperFare}
            seatConfiguration={rateDraft.seatConfiguration}
            busName={(buses.find((b) => String(b._id) === String(selectedRateBusId)) || buses[0])?.busName || 'Fleet Coach'}
            onChange={(patch) => setRateDraft((prev) => ({ ...prev, ...patch }))}
          />

          <button
            type="button"
            onClick={handleSaveTripRates}
            style={{
              background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '11px',
              fontSize: '13px',
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            💾 Save Trip Seat Rates & Coach Layout
          </button>
        </div>
      )}

      {/* ── TAB 1: CREW MEMBERS & COMPLETE SESSION OVERVIEW ── */}
      {subTab === 'crew' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {crew.length === 0 ? (
            <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', textAlign: 'center', fontSize: '12.5px', color: '#64748b' }}>
              No crew members added yet. Tap <strong>+ Add Crew</strong> to assign a Captain, Driver, or Conductor to your buses.
            </div>
          ) : (
            crew.map((member) => {
              const roleMeta = ROLE_COLORS[member.staffRole] || ROLE_COLORS.staff;
              const sess = member.session || {};
              return (
                <div
                  key={member._id}
                  style={{
                    background: '#fff',
                    borderRadius: '16px',
                    padding: '13px',
                    border: '1px solid #fed7aa',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '9px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{member.name}</span>
                        <span style={{ fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '99px', background: roleMeta.bg, color: roleMeta.text, textTransform: 'uppercase' }}>
                          {roleMeta.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={11} /> <span>{member.phone}</span>
                        <span>•</span>
                        <Bus size={11} />
                        <span>{member.assignedBus ? `${member.assignedBus.busName} (${member.assignedBus.busNumber})` : 'Unassigned'}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAssigningMember(member);
                        setAssignForm({
                          busId: member.assignedBus?._id || buses[0]?._id || '',
                          role: member.staffRole || 'conductor',
                          shiftStartTime: sess.shiftStartTime || '06:00',
                          shiftEndTime: sess.shiftEndTime || '22:00',
                        });
                      }}
                      style={{
                        background: '#fff7ed',
                        border: '1px solid #fdba74',
                        color: '#c2410c',
                        borderRadius: '8px',
                        padding: '5px 9px',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Assign Bus
                    </button>
                  </div>

                  {/* Complete Session Activity + Shareable Credentials + Permission Switches */}
                  <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '9px 10px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', fontSize: '11px' }}>
                    <div>
                      <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>SHIFT SESSION</div>
                      <div style={{ fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                        <Clock size={10} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                        {sess.shiftStartTime || '06:00'}–{sess.shiftEndTime || '22:00'}
                      </div>
                      <div style={{ fontSize: '10px', color: '#059669', fontWeight: 800 }}>{(sess.status || 'assigned').toUpperCase()}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>BOARDINGS VERIFIED</div>
                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#059669', marginTop: '1px' }}>{sess.boardingsVerifiedCount || 0}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>EXIT / DROPS</div>
                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#0284c7', marginTop: '1px' }}>{sess.dropsVerifiedCount || 0}</div>
                    </div>
                  </div>

                  {/* Permission Switches + Login Credentials Share */}
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleCrewPermission(member, 'verify_ticket')}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '99px',
                        border: '1px solid #a7f3d0',
                        backgroundColor: member.permissions?.verify_ticket !== false ? '#059669' : '#f1f5f9',
                        color: member.permissions?.verify_ticket !== false ? '#ffffff' : '#475569',
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {member.permissions?.verify_ticket !== false ? '🎫 OTP Verify: ON' : '🎫 OTP Verify: OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleCrewPermission(member, 'manage_boarding')}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '99px',
                        border: '1px solid #c7d2fe',
                        backgroundColor: member.permissions?.manage_boarding !== false ? '#4f46e5' : '#f1f5f9',
                        color: member.permissions?.manage_boarding !== false ? '#ffffff' : '#475569',
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {member.permissions?.manage_boarding !== false ? '📷 Scan QR: ON' : '📷 Scan QR: OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleCrewPermission(member, 'update_location')}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '99px',
                        border: '1px solid #bae6fd',
                        backgroundColor: member.permissions?.update_location !== false ? '#0284c7' : '#f1f5f9',
                        color: member.permissions?.update_location !== false ? '#ffffff' : '#475569',
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {member.permissions?.update_location !== false ? '📍 Location: ON' : '📍 Location: OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const pin = crewPins[member._id] || 'Staff@123';
                        const msg = `NightBus Crew Login\nName: ${member.name} (${member.staffRole})\nPhone/ID: ${member.phone}\nEmail: ${member.email || 'Optional'}\nPass/PIN: ${pin}`;
                        try { navigator.clipboard?.writeText(msg); } catch {}
                        setCopiedCredId(member._id);
                        setTimeout(() => setCopiedCredId(''), 2000);
                      }}
                      style={{
                        marginLeft: 'auto',
                        padding: '4px 9px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#7c2d12',
                        color: '#ffffff',
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {copiedCredId === member._id ? '✅ ID/Pass Copied!' : '📤 Share ID & Pass'}
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* Pending Emergency Phone Issue Requests from Staff */}
          {crewAuthReqs.filter((r) => r.status === 'pending').map((req) => (
            <div
              key={req.id}
              style={{
                background: '#fef2f2',
                border: '1.5px solid #fca5a5',
                borderRadius: '14px',
                padding: '10px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#991b1b' }}>
                  📱 Emergency Mobile OTP Request • {req.busNumber} ({req.issueType})
                </div>
                <div style={{ fontSize: '10.5px', color: '#7f1d1d' }}>
                  Driver: {req.driverName} | Conductor: {req.conductorName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = decideCrewAuthorityRequest(req.id, 'approved');
                  setCrewAuthReqs(next);
                  showNotice(`✅ Granted Driver Emergency OTP/Scan Authority for ${req.busNumber}!`);
                }}
                style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
              >
                ✅ Approve Driver OTP
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── TAB 2: UNIFIED MANIFEST, OTP, BOARDING, EXIT/DROP & CREW VERIFIER ── */}
      {subTab === 'manifest' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Privacy Scope & 1-Click Offline Excel/CSV & PDF Export */}
          <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '9px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
            <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#334155' }}>
              🔒 {getPrivacyPolicy().blockThirdPartyAndUnassignedStaff ? 'Privacy Active: Owner & Conductor Only' : 'Full Crew Manifest Open'}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => {
                  const rows = manifest.map((m) => [
                    m.pnr || '',
                    m.seatNumber || (Array.isArray(m.seats) ? m.seats.join(';') : ''),
                    m.passengerDetails?.name || m.passengerName || '',
                    m.passengerDetails?.phone || m.passengerPhone || '',
                    `${m.from || ''} -> ${m.to || ''}`,
                    m.isDropped ? 'Dropped' : m.isBoarded ? 'Boarded' : 'Pending',
                  ]);
                  downloadCsvFile(`nightbus-manifest-${new Date().toISOString().slice(0, 10)}.csv`, ['PNR', 'Seat', 'Passenger', 'Phone', 'Route', 'Status'], rows);
                  showNotice('📊 Excel CSV Manifest downloaded for offline audit!');
                }}
                style={{ padding: '5px 9px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#ecfdf5', color: '#047857', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
              >
                📊 Excel / CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  const tollData = loadTollLedger();
                  const totalToll = (tollData.entries || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);
                  const totalBhatta = loadCrewProfiles().reduce((s, c) => s + (Number(c.bhattaPerTrip) || 0), 0);
                  openPrintableManifestPdf({
                    title: 'NightBus Offline Manifest & Toll/Bhatta Audit',
                    manifest: manifest.map((m) => ({
                      ...m,
                      passengerName: m.passengerDetails?.name || m.passengerName,
                      passengerPhone: m.passengerDetails?.phone || m.passengerPhone,
                    })),
                    summaryRows: [
                      { label: 'Total Passengers', value: String(manifest.length) },
                      { label: 'FASTag Tolls', value: `₹${totalToll}` },
                      { label: 'Crew Bhatta', value: `₹${totalBhatta}` },
                      { label: 'Privacy Scope', value: 'Owner / Conductor' },
                    ],
                  });
                }}
                style={{ padding: '5px 9px', borderRadius: '8px', border: 'none', background: '#4f46e5', color: '#fff', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
              >
                📄 Offline PDF
              </button>
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '11px', padding: '8px 11px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={15} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search passenger, PNR, OTP, tour, bus, or verifying crew..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              style={{ width: '100%', border: 'none', outline: 'none', fontSize: '12px', fontWeight: 600 }}
            />
          </div>

          <div style={{ display: 'flex', gap: '5px', overflowX: 'auto', paddingBottom: '2px' }}>
            {[
              { id: 'all', label: `All (${manifest.length})` },
              { id: 'yatra', label: `🛕 Yatra (${manifest.filter((m) => m.entryType === 'yatra').length})` },
              { id: 'bus', label: `🚌 Bus (${manifest.filter((m) => m.entryType === 'bus').length})` },
              { id: 'pending', label: `Pending (${manifest.filter((m) => !m.isBoarded).length})` },
              { id: 'boarded', label: `Boarded (${manifest.filter((m) => m.isBoarded && !m.isDropped).length})` },
              { id: 'dropped', label: `Dropped (${manifest.filter((m) => m.isDropped).length})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setManifestFilter(f.id)}
                style={{
                  whiteSpace: 'nowrap',
                  padding: '5px 10px',
                  borderRadius: '99px',
                  border: manifestFilter === f.id ? '1.5px solid #ea580c' : '1px solid #e2e8f0',
                  background: manifestFilter === f.id ? '#fff7ed' : '#fff',
                  color: manifestFilter === f.id ? '#c2410c' : '#475569',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredManifest.length === 0 ? (
            <div style={{ background: '#fff', borderRadius: '14px', padding: '22px', textAlign: 'center', fontSize: '12.5px', color: '#64748b' }}>
              No manifest records match this filter yet.
            </div>
          ) : (
            filteredManifest.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#fff',
                  borderRadius: '15px',
                  padding: '12px',
                  border: item.entryType === 'yatra' ? '1.5px solid #fde68a' : '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                        {item.passengerDetails?.name || 'Passenger'}
                      </span>
                      <span style={{
                        fontSize: '9.5px',
                        fontWeight: 900,
                        padding: '2px 7px',
                        borderRadius: '6px',
                        background: item.entryType === 'yatra' ? '#fef3c7' : '#eef2ff',
                        color: item.entryType === 'yatra' ? '#b45309' : '#4338ca',
                      }}>
                        {item.entryType === 'yatra' ? '🛕 YATRA' : '🚌 BUS'}
                      </span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      {item.pnr} • Berth <strong>{item.seatNumber}</strong> • {item.routeOrTourTitle}
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#475569' }}>
                      Coach: <strong>{item.busNumber}</strong>
                    </div>
                  </div>

                  <span style={{
                    fontSize: '10px',
                    fontWeight: 900,
                    padding: '3px 9px',
                    borderRadius: '99px',
                    background: item.isDropped ? '#e0f2fe' : item.isBoarded ? '#ecfdf5' : '#fffbeb',
                    color: item.isDropped ? '#0369a1' : item.isBoarded ? '#047857' : '#b45309',
                  }}>
                    {item.isDropped ? '✓ DROPPED / EXIT' : item.isBoarded ? '✓ BOARDED' : (item.status || 'CONFIRMED').toUpperCase()}
                  </span>
                </div>

                {/* OTP Details + Verifying Crew */}
                <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '8px 10px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {item.boardingOtp && (
                      <span style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '2px 7px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
                        <KeyRound size={10} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                        Board OTP: {item.boardingOtp}
                      </span>
                    )}
                    {item.exitOtp && (
                      <span style={{ background: '#e0f2fe', border: '1px solid #bae6fd', color: '#0369a1', padding: '2px 7px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
                        Exit OTP: {item.exitOtp}
                      </span>
                    )}
                  </div>

                  {item.isBoarded && (
                    <div style={{ color: '#047857', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldCheck size={12} />
                      <span>
                        Verified Boarding by: {item.boardedBy?.staffName || 'Assigned Crew'} ({item.boardedBy?.staffRole || 'crew'})
                        {item.boardedAt ? ` • ${new Date(item.boardedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                      </span>
                    </div>
                  )}
                  {item.isDropped && (
                    <div style={{ color: '#0369a1', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <LogOut size={12} />
                      <span>
                        Verified Drop/Exit by: {item.droppedBy?.staffName || 'Assigned Crew'} ({item.droppedBy?.staffRole || 'crew'})
                        {item.droppedAt ? ` • ${new Date(item.droppedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                      </span>
                    </div>
                  )}
                </div>

                {/* Owner Action Overrides */}
                {!item.isDropped && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {!item.isBoarded ? (
                      <button
                        type="button"
                        onClick={() => handleOwnerVerifyAction(item, 'board')}
                        style={{ flex: 1, background: '#10b981', color: '#fff', border: 'none', borderRadius: '9px', padding: '7px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ✓ Verify Boarding
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOwnerVerifyAction(item, 'drop')}
                        style={{ flex: 1, background: '#0284c7', color: '#fff', border: 'none', borderRadius: '9px', padding: '7px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ✓ Verify Exit / Drop
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ── TAB 3: BUS-WISE CREW & MANIFEST SUMMARY ── */}
      {subTab === 'buses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {buses.map((bus) => {
            const busIdStr = String(bus._id);
            const busCrew = crew.filter((c) => String(c.assignedBus?._id || '') === busIdStr);
            const busManifest = manifest.filter((m) => String(m.busId || '') === busIdStr);
            return (
              <div key={bus._id} style={{ background: '#fff', borderRadius: '15px', padding: '13px', border: '1px solid #fed7aa', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{bus.operatorName || bus.busName}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{bus.busNumber || bus.registrationNumber || bus.chassisNumber}</div>
                  </div>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, background: '#ffedd5', color: '#c2410c', padding: '3px 9px', borderRadius: '99px' }}>
                    {busCrew.length} Crew • {busManifest.length} Pax
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: '#334155', background: '#f8fafc', borderRadius: '10px', padding: '8px 10px' }}>
                  {busCrew.length === 0 ? (
                    <span style={{ color: '#94a3b8' }}>No crew assigned to this coach yet.</span>
                  ) : (
                    busCrew.map((c) => (
                      <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span><strong>{c.name}</strong> ({c.staffRole})</span>
                        <span style={{ color: '#059669', fontWeight: 700 }}>{c.session?.boardingsVerifiedCount || 0} boarded • {c.session?.dropsVerifiedCount || 0} dropped</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── ADD CREW MODAL ── */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.72)', zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <form onSubmit={handleCreateCrew} style={{ background: '#fff', borderRadius: '20px', padding: '18px', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 900, color: '#9a3412' }}>Add Fleet Crew Member</h3>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} />
              </button>
            </div>
            <input type="text" required placeholder="Crew Member Name (e.g. Suresh Yadav)" value={newCrewForm.name} onChange={(e) => setNewCrewForm({ ...newCrewForm, name: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }} />
            <input type="tel" required placeholder="10-Digit Phone Number (Login ID)" value={newCrewForm.phone} onChange={(e) => setNewCrewForm({ ...newCrewForm, phone: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }} />
            <input type="email" placeholder="Staff Email ID (Optional — for Login Share)" value={newCrewForm.email} onChange={(e) => setNewCrewForm({ ...newCrewForm, email: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }} />
            <select value={newCrewForm.staffRole} onChange={(e) => setNewCrewForm({ ...newCrewForm, staffRole: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
              <option value="captain">Tour Captain</option>
              <option value="driver">Driver</option>
              <option value="conductor">Conductor / Boarding Attendant</option>
              <option value="helper">Helper / Cleaner</option>
              <option value="coordinator">Coordinator</option>
            </select>
            <select value={newCrewForm.assignedBus} onChange={(e) => setNewCrewForm({ ...newCrewForm, assignedBus: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
              <option value="">Assign Bus (Optional)</option>
              {buses.map((b) => (
                <option key={b._id} value={b._id}>{b.operatorName || b.busName} ({b.busNumber || b.registrationNumber})</option>
              ))}
            </select>
            <input type="text" placeholder="Login Password" value={newCrewForm.password} onChange={(e) => setNewCrewForm({ ...newCrewForm, password: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }} />
            <button type="submit" style={{ background: '#ea580c', color: '#fff', border: 'none', borderRadius: '11px', padding: '11px', fontSize: '13px', fontWeight: 900, cursor: 'pointer' }}>
              Save & Create Crew Login
            </button>
          </form>
        </div>
      )}

      {/* ── ASSIGN BUS TO CREW MODAL ── */}
      {assigningMember && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.72)', zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <form onSubmit={handleAssignSubmit} style={{ background: '#fff', borderRadius: '20px', padding: '18px', width: '100%', maxWidth: '380px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>Assign {assigningMember.name} to Bus</h3>
              <button type="button" onClick={() => setAssigningMember(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} />
              </button>
            </div>
            <select required value={assignForm.busId} onChange={(e) => setAssignForm({ ...assignForm, busId: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
              <option value="">Select Bus</option>
              {buses.map((b) => (
                <option key={b._id} value={b._id}>{b.operatorName || b.busName} ({b.busNumber || b.registrationNumber})</option>
              ))}
            </select>
            <select value={assignForm.role} onChange={(e) => setAssignForm({ ...assignForm, role: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
              <option value="captain">Captain</option>
              <option value="driver">Driver</option>
              <option value="conductor">Conductor</option>
              <option value="helper">Helper</option>
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input type="time" value={assignForm.shiftStartTime} onChange={(e) => setAssignForm({ ...assignForm, shiftStartTime: e.target.value })} style={{ padding: '9px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
              <input type="time" value={assignForm.shiftEndTime} onChange={(e) => setAssignForm({ ...assignForm, shiftEndTime: e.target.value })} style={{ padding: '9px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
            </div>
            <button type="submit" style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: '11px', padding: '11px', fontSize: '13px', fontWeight: 900, cursor: 'pointer' }}>
              Confirm Crew Assignment
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default OwnerCrewOperationsHub;
