// ==================== src/screens/staff/PassengerManifestScreen.jsx ====================
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Phone,
  QrCode,
  Search,
  CheckCircle2,
  RotateCw,
  KeyRound,
  Check,
  LogOut,
  ShieldCheck,
  Sparkles,
  Bus
} from 'lucide-react';
import { getUnifiedStaffManifest, verifyBoarding, verifyDrop, getActiveTrip, getPassengerManifest } from '../../services/staffService';
import { verifyPilgrimBoarding, verifyPilgrimDrop } from '../../services/yatraService';
import { buildLocalManifestEntries } from '../../utils/fleetSyncStore';
import {
  canViewSensitivePassengerData,
  maskPassengerField,
  saveOfflineManifestSnapshot,
  loadOfflineSyncQueue,
  enqueueOfflineVerification,
  openPrintableManifestPdf,
  loadLuggageTags,
  upsertLuggageTag,
} from '../../utils/operationsComplianceStore';

const PassengerManifestScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const searchParams = new URLSearchParams(location.search);
  const tripIdParam = searchParams.get('tripId');

  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'pending' | 'boarded' | 'dropped' | 'yatra'
  const [statusMsg, setStatusMsg] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [luggageTags, setLuggageTags] = useState(() => loadLuggageTags());
  const [syncQueueCount, setSyncQueueCount] = useState(() => loadOfflineSyncQueue().length);
  const canViewPii = canViewSensitivePassengerData({
    role: user?.role || 'staff',
    staffRole: user?.staffRole || 'conductor',
    isAssignedToBus: true,
  });

  useEffect(() => {
    fetchManifest();
  }, [tripIdParam]);

  const fetchManifest = async () => {
    try {
      setLoading(true);
      let loaded = [];

      // 1. Always try unified fleet manifest first (combines Bus Segments + Yatra Pilgrims + Verifier info)
      try {
        const unifiedRes = await getUnifiedStaffManifest();
        const list = unifiedRes?.data?.unifiedManifest || unifiedRes?.data?.segments || [];
        if (Array.isArray(list) && list.length > 0) {
          loaded = list;
        }
      } catch (uErr) {
        console.warn('Unified manifest fallback check:', uErr?.message);
      }

      // 2. If tripId specified or unified list empty, also check active trip manifest
      if (loaded.length === 0) {
        let targetTripId = tripIdParam;
        if (!targetTripId) {
          try {
            const tripResponse = await getActiveTrip();
            if (tripResponse?.success && tripResponse?.data?.trip) {
              targetTripId = tripResponse.data.trip._id;
            }
          } catch {}
        }

        if (targetTripId) {
          const res = await getPassengerManifest(targetTripId);
          const tripList = res?.data?.unifiedManifest || res?.data?.segments || [];
          if (Array.isArray(tripList) && tripList.length > 0) {
            loaded = tripList;
          }
        }
      }

      const localEntries = buildLocalManifestEntries();
      const combined = [];
      const seen = new Set();
      [...localEntries, ...loaded].forEach((item) => {
        if (!item) return;
        const k = item.pnr ? `pnr:${item.pnr}` : `id:${item._id || item.id}`;
        if (seen.has(k)) return;
        seen.add(k);
        combined.push(item);
      });

      if (combined.length > 0) {
        setPassengers(combined);
        return;
      }

      // Fallback realistic preview when sandbox offline
      setPassengers([
        {
          _id: 'seg_1',
          entryType: 'bus',
          pnr: 'BK884920',
          seatNumber: '4B',
          status: 'confirmed',
          isBoarded: false,
          isDropped: false,
          boardingOtp: '482910',
          routeOrTourTitle: 'Bhopal → Indore Express',
          fromStop: { name: 'Bhopal ISBT' },
          toStop: { name: 'Indore Radisson' },
          passengerDetails: { name: 'Ayush Sharma', gender: 'M', phone: '9876543210' },
        },
        {
          _id: 'seg_2',
          entryType: 'bus',
          pnr: 'BK884921',
          seatNumber: '4A',
          status: 'boarded',
          isBoarded: true,
          isDropped: false,
          boardingOtp: '391024',
          exitOtp: '774120',
          boardedAt: new Date().toISOString(),
          boardedBy: { staffName: user?.name || 'Crew Member', staffRole: user?.staffRole || 'conductor' },
          routeOrTourTitle: 'Bhopal → Indore Express',
          fromStop: { name: 'Bhopal ISBT' },
          toStop: { name: 'Indore Radisson' },
          passengerDetails: { name: 'Pooja Verma', gender: 'F', phone: '9822334455' },
        },
      ]);
    } catch (e) {
      console.warn('Manifest load notice:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickBoard = async (item) => {
    const id = item._id || item.id;
    setVerifyingId(id);
    const verifier = {
      staffName: user?.name || 'Crew Member',
      staffRole: user?.staffRole || user?.role || 'staff',
      method: 'manifest',
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const q = enqueueOfflineVerification({
        pnr: item.pnr,
        seatNumber: item.seatNumber,
        passengerName: item.passengerDetails?.name || 'Passenger',
        method: 'offline_manifest',
      });
      setSyncQueueCount(q.length);
      setPassengers((prev) =>
        prev.map((p) =>
          (p._id || p.id) === id
            ? { ...p, offlinePendingSync: true, isBoarded: false, status: 'pending_sync' }
            : p
        )
      );
      setStatusMsg('⏳ Network Offline: Check-in queued as Pending Sync. Will NOT mark verified on server until online sync!');
      setVerifyingId(null);
      setTimeout(() => setStatusMsg(''), 4500);
      return;
    }

    try {
      if (item.entryType === 'yatra' || String(item.pnr || '').startsWith('YT')) {
        const yRes = await verifyPilgrimBoarding(item.packageId || 'any', {
          bookingId: /^[0-9a-fA-F]{24}$/.test(String(id)) ? id : undefined,
          pnr: item.pnr,
          method: 'manifest',
        });
        const d = yRes?.data || {};
        setPassengers((prev) =>
          prev.map((p) =>
            (p._id || p.id) === id
              ? {
                  ...p,
                  status: 'boarded',
                  isBoarded: true,
                  boardedAt: d.boardedAt || new Date().toISOString(),
                  exitOtp: d.exitOtp || p.exitOtp,
                  boardedBy: d.boardedBy || verifier,
                }
              : p
          )
        );
        setStatusMsg(`✓ Yatra Pilgrim boarded by ${d.boardedBy?.staffName || verifier.staffName} — visible to Bus Owner!`);
      } else {
        const bRes = await verifyBoarding({ segmentId: id, method: 'manifest' });
        const seg = bRes?.data?.segment || {};
        setPassengers((prev) =>
          prev.map((p) =>
            (p._id || p.id) === id
              ? {
                  ...p,
                  status: 'boarded',
                  isBoarded: true,
                  boardedAt: seg.boardedAt || new Date().toISOString(),
                  exitOtp: seg.exitOTP?.code || p.exitOtp,
                  boardedBy: seg.boardedBy || verifier,
                }
              : p
          )
        );
        setStatusMsg(`✓ Passenger boarded by ${verifier.staffName} — synced to Bus Owner Dashboard!`);
      }
    } catch (err) {
      setStatusMsg(`⚠️ ${err?.message || 'Verification failed'}`);
    } finally {
      setVerifyingId(null);
      setTimeout(() => setStatusMsg(''), 4000);
    }
  };

  const handleQuickDrop = async (item) => {
    const id = item._id || item.id;
    setVerifyingId(`drop_${id}`);
    const verifier = {
      staffName: user?.name || 'Crew Member',
      staffRole: user?.staffRole || user?.role || 'staff',
      method: 'manifest',
    };

    try {
      if (item.entryType === 'yatra' || String(item.pnr || '').startsWith('YT')) {
        const yRes = await verifyPilgrimDrop(item.packageId || 'any', {
          bookingId: /^[0-9a-fA-F]{24}$/.test(String(id)) ? id : undefined,
          pnr: item.pnr,
          otp: item.exitOtp,
          method: 'manifest',
        });
        const d = yRes?.data || {};
        setPassengers((prev) =>
          prev.map((p) =>
            (p._id || p.id) === id
              ? {
                  ...p,
                  status: 'completed',
                  isDropped: true,
                  droppedAt: d.droppedAt || new Date().toISOString(),
                  droppedBy: d.droppedBy || verifier,
                }
              : p
          )
        );
        setStatusMsg(`✓ Yatra Exit/Drop verified by ${d.droppedBy?.staffName || verifier.staffName}!`);
      } else {
        await verifyDrop({ segmentId: id, otp: item.exitOtp, method: 'manifest' });
        setPassengers((prev) =>
          prev.map((p) =>
            (p._id || p.id) === id
              ? {
                  ...p,
                  status: 'completed',
                  isDropped: true,
                  droppedAt: new Date().toISOString(),
                  droppedBy: verifier,
                }
              : p
          )
        );
        setStatusMsg(`✓ Passenger Exit/Drop verified by ${verifier.staffName}!`);
      }
    } catch (err) {
      setStatusMsg(`⚠️ ${err?.message || 'Drop verification failed'}`);
    } finally {
      setVerifyingId(null);
      setTimeout(() => setStatusMsg(''), 4000);
    }
  };

  const getStatusColor = (status, isDropped) => {
    if (isDropped) return '#0284c7';
    switch (status?.toLowerCase()) {
      case 'boarded': return '#10b981';
      case 'confirmed': return '#f59e0b';
      case 'pending_approval': return '#d97706';
      case 'completed': return '#0284c7';
      case 'cancelled': return '#ef4444';
      default: return '#6366f1';
    }
  };

  const totalCount = passengers.length;
  const boardedCount = passengers.filter((p) => p.isBoarded || p.status === 'boarded' || p.isDropped).length;
  const droppedCount = passengers.filter((p) => p.isDropped || p.status === 'completed').length;
  const pendingCount = passengers.filter((p) => !p.isBoarded && p.status !== 'boarded' && !p.isDropped).length;
  const yatraCount = passengers.filter((p) => p.entryType === 'yatra').length;

  const filtered = passengers.filter((p) => {
    const q = searchQuery.toLowerCase();
    const name = p.passengerDetails?.name?.toLowerCase() || '';
    const seat = String(p.seatNumber || '').toLowerCase();
    const phone = p.passengerDetails?.phone || '';
    const pnr = (p.pnr || p._id || '').toLowerCase();
    const tour = (p.routeOrTourTitle || '').toLowerCase();
    const matchesSearch = name.includes(q) || seat.includes(q) || phone.includes(q) || pnr.includes(q) || tour.includes(q);

    if (filterTab === 'boarded') return matchesSearch && (p.isBoarded || p.status === 'boarded') && !p.isDropped;
    if (filterTab === 'dropped') return matchesSearch && (p.isDropped || p.status === 'completed');
    if (filterTab === 'pending') return matchesSearch && !p.isBoarded && p.status !== 'boarded' && !p.isDropped;
    if (filterTab === 'yatra') return matchesSearch && p.entryType === 'yatra';
    return matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', background: '#f8fafc', paddingBottom: '90px' }}>
      {/* ─── Top Header ─── */}
      <div style={{
        background: '#ffffff',
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 80,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => navigate('/staff/dashboard')}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <ArrowLeft size={18} color="#0f172a" />
          </button>
          <div>
            <h1 style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
              Passenger & Yatra Manifest
            </h1>
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              Bus + Yatra Bookings • OTP, Boarding, Exit & Verifier Log
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={() => {
              saveOfflineManifestSnapshot(passengers);
              openPrintableManifestPdf({
                title: 'Offline Highway Inspection Manifest',
                manifest: passengers.map((m) => ({
                  ...m,
                  passengerName: canViewPii ? (m.passengerDetails?.name || 'Passenger') : maskPassengerField(m.passengerDetails?.name, 'text'),
                  passengerPhone: canViewPii ? (m.passengerDetails?.phone || '-') : maskPassengerField(m.passengerDetails?.phone, 'phone'),
                })),
                summaryRows: [
                  { label: 'Total Pax', value: String(passengers.length) },
                  { label: 'Pending Sync', value: String(syncQueueCount) },
                  { label: 'Privacy Lock', value: canViewPii ? 'Owner / Conductor' : 'Masked' },
                ],
              });
            }}
            style={{
              background: '#eef2ff',
              border: '1px solid #c7d2fe',
              borderRadius: '10px',
              cursor: 'pointer',
              padding: '6px 10px',
              fontSize: '11px',
              fontWeight: 800,
              color: '#3730a3',
            }}
          >
            📄 Offline PDF
          </button>
          <button
            onClick={fetchManifest}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 800,
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RotateCw size={14} className={loading ? 'spin-anim' : ''} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {!canViewPii && (
        <div style={{ margin: '10px 20px 0', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '10px 12px', fontSize: '11.5px', fontWeight: 800, color: '#991b1b' }}>
          🔒 Admin Role-Based Privacy Active: Passenger Name, Phone & OTPs are restricted exclusively to the assigned Bus Owner & Conductor.
        </div>
      )}

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '820px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        {statusMsg && (
          <div style={{
            backgroundColor: statusMsg.startsWith('⚠️') ? '#fef2f2' : '#ecfdf5',
            border: `1.5px solid ${statusMsg.startsWith('⚠️') ? '#ef4444' : '#10b981'}`,
            color: statusMsg.startsWith('⚠️') ? '#991b1b' : '#065f46',
            padding: '10px 14px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <CheckCircle2 size={16} />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* ── Summary Stats Grid ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          <div style={{ backgroundColor: '#fff', borderRadius: '14px', padding: '10px', border: '1px solid #f1f5f9', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 800 }}>TOTAL</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#0f172a', marginTop: '2px' }}>{totalCount}</div>
          </div>
          <div style={{ backgroundColor: '#fff', borderRadius: '14px', padding: '10px', border: '1px solid #f1f5f9', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#059669', fontWeight: 800 }}>BOARDED</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#059669', marginTop: '2px' }}>{boardedCount}</div>
          </div>
          <div style={{ backgroundColor: '#fff', borderRadius: '14px', padding: '10px', border: '1px solid #f1f5f9', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#0284c7', fontWeight: 800 }}>DROPPED</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#0284c7', marginTop: '2px' }}>{droppedCount}</div>
          </div>
          <div style={{ backgroundColor: '#fff', borderRadius: '14px', padding: '10px', border: '1px solid #f1f5f9', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#d97706', fontWeight: 800 }}>PENDING</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#d97706', marginTop: '2px' }}>{pendingCount}</div>
          </div>
        </div>

        {/* ── Search Bar ── */}
        <div style={{
          background: '#ffffff',
          border: '1.5px solid #e2e8f0',
          borderRadius: '14px',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search by pilgrim/passenger name, tour, seat, phone, or PNR..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', background: 'none', border: 'none', outline: 'none', fontSize: '13px', fontWeight: 600, color: '#0f172a' }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}>
              Clear
            </button>
          )}
        </div>

        {/* ── Filter Tabs ── */}
        <div style={{ display: 'flex', backgroundColor: '#f1f5f9', borderRadius: '12px', padding: '3px', gap: '4px', overflowX: 'auto' }}>
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'boarded', label: `Boarded (${boardedCount - droppedCount})` },
            { id: 'dropped', label: `Dropped (${droppedCount})` },
            { id: 'yatra', label: `🛕 Yatra (${yatraCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              style={{
                flex: 1,
                whiteSpace: 'nowrap',
                padding: '8px 10px',
                borderRadius: '9px',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                backgroundColor: filterTab === tab.id ? '#ffffff' : 'transparent',
                color: filterTab === tab.id ? '#4f46e5' : '#64748b',
                boxShadow: filterTab === tab.id ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Passenger Cards Stream ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '14px' }}>
            Loading unified Bus + Yatra manifest...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '14px', backgroundColor: '#ffffff', borderRadius: '16px' }}>
            No passengers found matching search or filter criteria.
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isYatra = item.entryType === 'yatra';
            const isDropped = Boolean(item.isDropped || item.status === 'completed');
            const isBoarded = Boolean(item.isBoarded || item.status === 'boarded' || isDropped);
            const statusColor = getStatusColor(item.status, isDropped);
            const itemId = item._id || item.id;

            return (
              <div
                key={itemId || idx}
                style={{
                  background: '#ffffff',
                  borderRadius: '18px',
                  padding: '15px',
                  border: isYatra ? '1.5px solid #fde68a' : '1px solid #f1f5f9',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: isDropped ? '#e0f2fe' : isBoarded ? '#ecfdf5' : isYatra ? '#fef3c7' : '#eef2ff',
                      color: isDropped ? '#0284c7' : isBoarded ? '#059669' : isYatra ? '#b45309' : '#4f46e5',
                      fontWeight: 900,
                      fontSize: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {item.passengerDetails?.name?.charAt(0) || 'P'}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14.5px', fontWeight: 900, color: '#0f172a' }}>
                          {canViewPii ? (item.passengerDetails?.name || 'Passenger') : maskPassengerField(item.passengerDetails?.name || 'Passenger', 'text')}
                        </span>
                        <span style={{
                          fontSize: '9.5px',
                          fontWeight: 900,
                          padding: '2px 7px',
                          borderRadius: '6px',
                          background: isYatra ? '#fef3c7' : '#eef2ff',
                          color: isYatra ? '#b45309' : '#4338ca',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}>
                          {isYatra ? <Sparkles size={10} /> : <Bus size={10} />}
                          {isYatra ? 'YATRA' : 'BUS'}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                        PNR: <strong style={{ color: '#4f46e5' }}>{item.pnr || String(itemId).slice(-6).toUpperCase()}</strong> • Berth: <strong style={{ color: '#0f172a' }}>{item.seatNumber || 'N/A'}</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 900,
                      textTransform: 'uppercase',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: `${statusColor}18`,
                      color: statusColor,
                    }}>
                      {item.offlinePendingSync ? '⏳ Pending Sync' : isDropped ? '✓ Dropped / Exit' : isBoarded ? '✓ Boarded' : (item.status || 'Confirmed')}
                    </span>
                    {canViewPii && item.passengerDetails?.phone && (
                      <a
                        href={`tel:${item.passengerDetails.phone}`}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '50%',
                          width: '32px',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#4f46e5',
                          textDecoration: 'none'
                        }}
                      >
                        <Phone size={14} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Route / Tour & OTP Strip */}
                <div style={{
                  background: '#f8fafc',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  fontSize: '11.5px',
                  color: '#334155',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}>
                  <span style={{ fontWeight: 700 }}>
                    {item.routeOrTourTitle || `${item.fromStop?.name || 'Origin'} ➔ ${item.toStop?.name || 'Dest'}`}
                  </span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {item.boardingOtp && (
                      <span style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '2px 7px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
                        Board OTP: {canViewPii ? item.boardingOtp : maskPassengerField(item.boardingOtp, 'otp')}
                      </span>
                    )}
                    {item.exitOtp && (
                      <span style={{ background: '#e0f2fe', border: '1px solid #bae6fd', color: '#0369a1', padding: '2px 7px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
                        Exit OTP: {canViewPii ? item.exitOtp : maskPassengerField(item.exitOtp, 'otp')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Linked Luggage & Bag Tag Summary */}
                {(() => {
                  const seatLug = luggageTags.find((l) => l.pnr === item.pnr || l.seatNumber === item.seatNumber);
                  return (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '9px', padding: '5px 9px', fontSize: '11px' }}>
                      <span style={{ color: '#9a3412', fontWeight: 700 }}>
                        🧳 {seatLug ? `${seatLug.bagCount} Bag(s) • Tag ${seatLug.tagNumbers}` : 'No luggage tagged yet'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = upsertLuggageTag({
                            pnr: item.pnr,
                            seatNumber: item.seatNumber || '4B',
                            passengerName: item.passengerDetails?.name || 'Passenger',
                            bagCount: seatLug ? seatLug.bagCount + 1 : 1,
                            tagNumbers: seatLug?.tagNumbers || `#NB-LUG-${String(item.seatNumber || '1').replace(/[^A-Z0-9]/gi, '')}`,
                            notes: 'Verified by conductor on boarding',
                          });
                          setLuggageTags(next);
                          setStatusMsg(`🧳 Updated luggage tag for Seat ${item.seatNumber || item.pnr}!`);
                          setTimeout(() => setStatusMsg(''), 3000);
                        }}
                        style={{ border: 'none', background: '#ea580c', color: '#fff', borderRadius: '6px', padding: '3px 7px', fontSize: '10px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        {seatLug ? '+1 Bag' : '+ Tag Bag'}
                      </button>
                    </div>
                  );
                })()}

                {/* Crew Verifier Attribution (Shown clearly for Manifest & Owner Audit!) */}
                {(item.boardedBy?.staffName || item.droppedBy?.staffName || isBoarded) && (
                  <div style={{
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    borderRadius: '10px',
                    padding: '7px 11px',
                    fontSize: '11px',
                    color: '#065f46',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                  }}>
                    {isBoarded && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800 }}>
                        <ShieldCheck size={13} color="#059669" />
                        <span>
                          Boarding Verified By: {item.boardedBy?.staffName || 'Assigned Crew'} ({item.boardedBy?.staffRole || 'staff'})
                          {item.boardedAt ? ` • ${new Date(item.boardedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                        </span>
                      </div>
                    )}
                    {isDropped && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, color: '#0369a1' }}>
                        <LogOut size={13} color="#0284c7" />
                        <span>
                          Exit / Drop Verified By: {item.droppedBy?.staffName || 'Assigned Crew'} ({item.droppedBy?.staffRole || 'staff'})
                          {item.droppedAt ? ` • ${new Date(item.droppedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                {!isBoarded ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleQuickBoard(item)}
                      disabled={verifyingId === itemId}
                      style={{
                        flex: 1,
                        background: '#10b981',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '10px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <Check size={14} />
                      <span>{verifyingId === itemId ? 'Verifying...' : '1-Click Board'}</span>
                    </button>

                    <button
                      onClick={() => navigate(`/staff/verify?pnr=${item.pnr || itemId}&mode=boarding`)}
                      style={{
                        background: '#eef2ff',
                        color: '#4f46e5',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <KeyRound size={14} />
                      <span>OTP Verify</span>
                    </button>

                    <button
                      onClick={() => navigate(`/staff/scanner?segmentId=${item.pnr || itemId}`)}
                      style={{
                        background: '#f1f5f9',
                        color: '#0f172a',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <QrCode size={14} />
                      <span>Scan</span>
                    </button>
                  </div>
                ) : !isDropped ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleQuickDrop(item)}
                      disabled={verifyingId === `drop_${itemId}`}
                      style={{
                        flex: 1,
                        background: '#0284c7',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '10px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <LogOut size={14} />
                      <span>{verifyingId === `drop_${itemId}` ? 'Verifying Drop...' : 'Mark Exit / Drop'}</span>
                    </button>

                    <button
                      onClick={() => navigate(`/staff/verify?pnr=${item.pnr || itemId}&mode=drop`)}
                      style={{
                        background: '#e0f2fe',
                        color: '#0369a1',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <KeyRound size={14} />
                      <span>Exit OTP</span>
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default PassengerManifestScreen;
