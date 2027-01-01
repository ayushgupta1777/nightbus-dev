// ==================== src/components/StaffOperationsHubPanel.jsx ====================
import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Wifi,
  WifiOff,
  FileDown,
  Luggage,
  Wallet,
  Award,
  Bus,
  RefreshCw,
  CheckCircle2,
  PhoneCall,
} from 'lucide-react';
import {
  loadSosAlerts,
  updateSosAlertStatus,
  loadOfflineManifestSnapshot,
  saveOfflineManifestSnapshot,
  loadOfflineSyncQueue,
  enqueueOfflineVerification,
  markOfflineQueueSynced,
  downloadCsvFile,
  openPrintableManifestPdf,
  loadLuggageTags,
  upsertLuggageTag,
  loadSeatShifts,
  recordSeatShiftTransfer,
  loadStaffWalletState,
  creditStaffWalletOrBhatta,
  loadCrewProfiles,
  updateCrewProfile,
} from '../utils/operationsComplianceStore';
import { buildLocalManifestEntries, loadOwnerBusesStore } from '../utils/fleetSyncStore';

const StaffOperationsHubPanel = ({ user, activeTrip }) => {
  const [tab, setTab] = useState('offline'); // 'offline' | 'seatmap' | 'luggage' | 'wallet' | 'profile'
  const [sosAlerts, setSosAlerts] = useState(() => loadSosAlerts());
  const [isOfflineSim, setIsOfflineSim] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false));
  const [offlineCache, setOfflineCache] = useState(() => loadOfflineManifestSnapshot());
  const [syncQueue, setSyncQueue] = useState(() => loadOfflineSyncQueue());
  const [luggageList, setLuggageList] = useState(() => loadLuggageTags());
  const [lugForm, setLugForm] = useState({ pnr: 'NB88492019', seatNumber: '4B', passengerName: 'Aman Tiwari', bagCount: 2, tagNumbers: '#NB-LUG-104', notes: '' });
  const [seatShifts, setSeatShifts] = useState(() => loadSeatShifts());
  const [shiftForm, setShiftForm] = useState({ fromSeat: '4B', passengerName: 'Aman Tiwari', targetBus: 'MP-09-NB-5544 (Indore Rescue)', targetSeat: '5A', reason: 'Breakdown / Connecting Route Shift' });
  const [walletState, setWalletState] = useState(() => loadStaffWalletState());
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [crewProfiles, setCrewProfiles] = useState(() => loadCrewProfiles());
  const [notice, setNotice] = useState('');

  const showNote = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  useEffect(() => {
    const refresh = () => {
      setSosAlerts(loadSosAlerts());
      setOfflineCache(loadOfflineManifestSnapshot());
      setSyncQueue(loadOfflineSyncQueue());
      setLuggageList(loadLuggageTags());
      setSeatShifts(loadSeatShifts());
      setWalletState(loadStaffWalletState());
      setCrewProfiles(loadCrewProfiles());
    };
    window.addEventListener('nightbus_ops_sync', refresh);
    window.addEventListener('nightbus_sos_dispatched', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('nightbus_ops_sync', refresh);
      window.removeEventListener('nightbus_sos_dispatched', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const manifestEntries = offlineCache.entries?.length > 0 ? offlineCache.entries : buildLocalManifestEntries();
  const activeSos = sosAlerts.filter((a) => a.status !== 'resolved');
  const myProfile = crewProfiles[0] || {};
  const availableBuses = loadOwnerBusesStore();

  const handleSyncOfflineQueue = () => {
    if (isOfflineSim) {
      showNote('⚠️ Offline mode active — Reconnect to internet to sync Pending Verifications to server!');
      return;
    }
    const count = syncQueue.length;
    markOfflineQueueSynced();
    setSyncQueue([]);
    showNote(`✅ Synced ${count} offline verification(s) to live NightBus server & confirmed!`);
  };

  const handleExportPdf = () => {
    openPrintableManifestPdf({
      title: `Staff Offline Highway Manifest (${activeTrip?.busId?.busNumber || 'MP-04-NB-1122'})`,
      manifest: manifestEntries.map((m) => ({
        ...m,
        passengerName: m.passengerDetails?.name || m.passengerName || 'Passenger',
        passengerPhone: m.passengerDetails?.phone || m.passengerPhone || '-',
        offlinePendingSync: syncQueue.some((q) => q.seatNumber === m.seatNumber || q.pnr === m.pnr),
      })),
      summaryRows: [
        { label: 'Vehicle', value: activeTrip?.busId?.busNumber || 'MP-04-NB-1122' },
        { label: 'Cached At', value: offlineCache.cachedAt ? new Date(offlineCache.cachedAt).toLocaleTimeString('en-IN') : 'Live Snapshot' },
        { label: 'Pending Sync', value: `${syncQueue.length} Queue` },
        { label: 'Luggage Tags', value: `${luggageList.length} Tagged` },
      ],
    });
  };

  const handleExportCsv = () => {
    const rows = manifestEntries.map((m) => [
      m.pnr || '',
      m.seatNumber || (Array.isArray(m.seats) ? m.seats.join(';') : ''),
      m.passengerDetails?.name || m.passengerName || '',
      m.passengerDetails?.phone || m.passengerPhone || '',
      `${m.from || ''} -> ${m.to || ''}`,
      m.isBoarded ? 'Boarded' : syncQueue.some((q) => q.pnr === m.pnr) ? 'Pending Sync' : 'Pending',
    ]);
    downloadCsvFile(`staff-offline-manifest-${new Date().toISOString().slice(0, 10)}.csv`, ['PNR', 'Seat', 'Passenger', 'Phone', 'Route', 'Status'], rows);
    showNote('📊 Offline CSV Manifest downloaded for Police / Inspection check!');
  };

  return (
    <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* 🚨 Live Passenger SOS Emergency Alerts Receiver */}
      {activeSos.length > 0 && (
        <div style={{ background: 'linear-gradient(135deg, #991b1b 0%, #dc2626 100%)', borderRadius: '18px', padding: '14px', color: '#ffffff', boxShadow: '0 6px 18px rgba(220,38,38,0.32)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 900 }}>
              <AlertTriangle size={18} />
              <span>LIVE PASSENGER SOS ALERT ({activeSos.length})</span>
            </div>
            <span style={{ fontSize: '10px', fontWeight: 900, background: 'rgba(255,255,255,0.22)', padding: '2px 8px', borderRadius: '99px' }}>
              CAPTAIN • DRIVER • CONDUCTOR
            </span>
          </div>
          {activeSos.map((sos) => (
            <div key={sos.id} style={{ background: 'rgba(0,0,0,0.22)', borderRadius: '12px', padding: '10px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 900 }}>{sos.passengerName || 'Passenger'} • PNR: {sos.pnr}</div>
                <div style={{ fontSize: '11px', opacity: 0.92 }}>{sos.route || 'Highway Corridor'} • {sos.passengerPhone || 'Active Seat'}</div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {sos.passengerPhone && (
                  <a href={`tel:${sos.passengerPhone}`} style={{ padding: '6px 9px', borderRadius: '8px', background: '#ffffff', color: '#991b1b', fontSize: '10.5px', fontWeight: 900, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <PhoneCall size={12} /> Call
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSosAlerts(updateSosAlertStatus(sos.id, 'acknowledged_by_crew', user?.name || 'Bus Captain'));
                    showNote(`🚨 SOS ${sos.id} Acknowledged — Assist Passenger Immediately!`);
                  }}
                  style={{ padding: '6px 9px', borderRadius: '8px', border: 'none', background: '#fde047', color: '#78350f', fontSize: '10.5px', fontWeight: 900, cursor: 'pointer' }}
                >
                  Acknowledge
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSosAlerts(updateSosAlertStatus(sos.id, 'resolved', user?.name || 'Bus Captain'));
                    showNote(`✅ SOS ${sos.id} Marked Safe & Resolved`);
                  }}
                  style={{ padding: '6px 9px', borderRadius: '8px', border: 'none', background: '#22c55e', color: '#ffffff', fontSize: '10.5px', fontWeight: 900, cursor: 'pointer' }}
                >
                  Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {notice && (
        <div style={{ background: '#ecfdf5', border: '1.5px solid #10b981', color: '#065f46', borderRadius: '12px', padding: '10px 12px', fontSize: '12px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CheckCircle2 size={15} color="#059669" />
          <span>{notice}</span>
        </div>
      )}

      {/* Operations Suite Navigation */}
      <div style={{ background: '#ffffff', borderRadius: '18px', padding: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
        <div style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Crew Field Suite (Offline • Seat Shift • Luggage • Wallet • Profile)
        </div>
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
          {[
            { id: 'offline', label: `📡 Offline PDF (${syncQueue.length})` },
            { id: 'seatmap', label: '🚌 Seat Map & Shift' },
            { id: 'luggage', label: `🧳 Luggage (${luggageList.length})` },
            { id: 'wallet', label: `💳 Wallet ₹${walletState.balance}` },
            { id: 'profile', label: '👨‍✈️ Crew Profile' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              style={{
                whiteSpace: 'nowrap',
                padding: '7px 11px',
                borderRadius: '10px',
                border: tab === item.id ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                background: tab === item.id ? '#eef2ff' : '#f8fafc',
                color: tab === item.id ? '#3730a3' : '#475569',
                fontSize: '11px',
                fontWeight: 900,
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* 1. OFFLINE MANIFEST CACHE, PDF EXPORT & PENDING SYNC QUEUE */}
        {tab === 'offline' && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isOfflineSim ? '#fef2f2' : '#ecfdf5', border: `1px solid ${isOfflineSim ? '#fecaca' : '#a7f3d0'}`, borderRadius: '12px', padding: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '11.5px', fontWeight: 800, color: isOfflineSim ? '#b91c1c' : '#065f46' }}>
                {isOfflineSim ? <WifiOff size={15} /> : <Wifi size={15} />}
                <span>{isOfflineSim ? 'Highway Dead-Zone (Offline Mode)' : 'Network Online — Auto-Sync Ready'}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOfflineSim((v) => !v)}
                style={{ padding: '4px 8px', borderRadius: '7px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
              >
                {isOfflineSim ? 'Go Online' : 'Test Offline'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  const snap = saveOfflineManifestSnapshot(manifestEntries);
                  setOfflineCache(snap);
                  showNote(`💾 Pre-cached ${snap.count} passenger records for offline highway access!`);
                }}
                style={{ flex: 1, minWidth: '120px', padding: '8px 10px', borderRadius: '9px', border: '1px solid #c7d2fe', background: '#eef2ff', color: '#3730a3', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
              >
                💾 Cache Manifest ({manifestEntries.length})
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                style={{ flex: 1, minWidth: '110px', padding: '8px 10px', borderRadius: '9px', border: 'none', background: '#4f46e5', color: '#fff', fontSize: '11px', fontWeight: 900, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
              >
                <FileDown size={13} /> Offline PDF
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                style={{ padding: '8px 10px', borderRadius: '9px', border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#047857', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
              >
                CSV
              </button>
            </div>

            {/* Offline Boarding Queue */}
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#92400e' }}>
                  ⏳ Pending Server Sync Queue ({syncQueue.length})
                </span>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const next = enqueueOfflineVerification({ pnr: 'NB88492019', seatNumber: '4B', passengerName: 'Aman Tiwari', method: isOfflineSim ? 'offline_queue' : 'manual' });
                      setSyncQueue(next);
                      showNote('⏳ Marked 4B as Pending Sync — Server verification requires internet sync!');
                    }}
                    style={{ padding: '4px 8px', borderRadius: '7px', border: '1px solid #f59e0b', background: '#fff', color: '#92400e', fontSize: '10px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    + Queue Check (4B)
                  </button>
                  <button
                    type="button"
                    onClick={handleSyncOfflineQueue}
                    style={{ padding: '4px 8px', borderRadius: '7px', border: 'none', background: isOfflineSim ? '#94a3b8' : '#059669', color: '#fff', fontSize: '10px', fontWeight: 900, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                  >
                    <RefreshCw size={11} /> Sync Now
                  </button>
                </div>
              </div>
              <div style={{ fontSize: '10.5px', color: '#78350f' }}>
                Offline check-ins stay <strong>Pending Sync</strong> until internet reconnects — never falsely marked Verified on server offline.
              </div>
              {syncQueue.map((q) => (
                <div key={q.id} style={{ background: '#fff', borderRadius: '8px', padding: '6px 9px', border: '1px solid #fde68a', fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
                  <span><strong>Seat {q.seatNumber}</strong> • {q.pnr} ({q.passengerName})</span>
                  <span style={{ color: '#d97706', fontWeight: 900 }}>PENDING SYNC</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. CREW VISUAL SEAT MAP & BREAKDOWN / INDIRECT BUS SHIFT */}
        {tab === 'seatmap' && (() => {
          const crewSeats = ['L1', 'L2', 'L3', '4A', '4B', 'L6', 'L7', 'L8', 'U1', 'U2', 'U3', 'U4'];
          return (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '11px', color: '#475569', fontWeight: 700 }}>
                Color-coded night inspection map & Emergency / Breakdown Passenger Shift to alternate coach:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                {crewSeats.map((code, idx) => {
                  const isShifted = seatShifts.some((s) => s.fromSeat === code);
                  const state = isShifted ? 'shifted' : idx === 4 ? 'occupied' : idx % 3 === 0 ? 'pending' : idx === 9 ? 'vacant' : 'occupied';
                  const st =
                    state === 'shifted'
                      ? { bg: '#f3e8ff', bd: '#9333ea', tag: 'SHIFTED' }
                      : state === 'pending'
                        ? { bg: '#fffbeb', bd: '#f59e0b', tag: 'PENDING' }
                        : state === 'vacant'
                          ? { bg: '#f8fafc', bd: '#cbd5e1', tag: 'VACANT' }
                          : { bg: '#ecfdf5', bd: '#10b981', tag: 'OCCUPIED' };
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setShiftForm((p) => ({ ...p, fromSeat: code }))}
                      style={{ background: st.bg, border: `1.5px solid ${shiftForm.fromSeat === code ? '#4f46e5' : st.bd}`, borderRadius: '9px', padding: '7px 4px', cursor: 'pointer', textAlign: 'center' }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 900, color: '#0f172a' }}>{code}</div>
                      <div style={{ fontSize: '9px', fontWeight: 800, color: '#334155' }}>{st.tag}</div>
                    </button>
                  );
                })}
              </div>

              {/* Transfer Passenger to Alternate Bus Form */}
              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#312e81', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Bus size={14} color="#4f46e5" />
                  <span>Shift Passenger Seat / Breakdown Alternate Bus Transfer</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '6px' }}>
                  <input type="text" value={shiftForm.fromSeat} onChange={(e) => setShiftForm((p) => ({ ...p, fromSeat: e.target.value }))} placeholder="Seat" style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }} />
                  <input type="text" value={shiftForm.passengerName} onChange={(e) => setShiftForm((p) => ({ ...p, passengerName: e.target.value }))} placeholder="Passenger Name" style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: '6px' }}>
                  <select value={shiftForm.targetBus} onChange={(e) => setShiftForm((p) => ({ ...p, targetBus: e.target.value }))} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 700 }}>
                    <option value="MP-09-NB-5544 (Indore Rescue)">MP-09-NB-5544 (Alternate Rescue Coach)</option>
                    <option value="MP-20-NB-7788 (Connecting Route)">MP-20-NB-7788 (Connecting Route Coach)</option>
                    {availableBuses.map((b) => (
                      <option key={b._id} value={`${b.chassisNumber || b.busNumber} (${b.busName})`}>
                        {b.chassisNumber || b.busNumber} ({b.busName})
                      </option>
                    ))}
                  </select>
                  <input type="text" value={shiftForm.targetSeat} onChange={(e) => setShiftForm((p) => ({ ...p, targetSeat: e.target.value }))} placeholder="New Seat" style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }} />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = recordSeatShiftTransfer(shiftForm);
                    setSeatShifts(next);
                    showNote(`🚌 Shifted ${shiftForm.passengerName} (Seat ${shiftForm.fromSeat}) ➔ ${shiftForm.targetBus} Seat ${shiftForm.targetSeat}!`);
                  }}
                  style={{ padding: '8px', borderRadius: '9px', border: 'none', background: '#4f46e5', color: '#fff', fontSize: '11.5px', fontWeight: 900, cursor: 'pointer' }}
                >
                  Confirm Alternate Bus / Seat Transfer
                </button>
                {seatShifts.slice(0, 3).map((s) => (
                  <div key={s.id} style={{ fontSize: '10.5px', color: '#475569', background: '#fff', padding: '5px 8px', borderRadius: '7px', border: '1px solid #e2e8f0' }}>
                    Seat <strong>{s.fromSeat}</strong> ({s.passengerName}) ➔ <strong>{s.targetBus}</strong> Seat <strong>{s.targetSeat}</strong>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 3. LUGGAGE & BAGS TAGGING */}
        {tab === 'luggage' && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
            <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Luggage size={15} color="#ea580c" />
              <span>Passenger Luggage Count & Bag Tag Verification (Linked to Seat & PNR)</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 75px 65px', gap: '6px' }}>
              <input type="text" placeholder="PNR" value={lugForm.pnr} onChange={(e) => setLugForm((p) => ({ ...p, pnr: e.target.value }))} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }} />
              <input type="text" placeholder="Seat (4B)" value={lugForm.seatNumber} onChange={(e) => setLugForm((p) => ({ ...p, seatNumber: e.target.value }))} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }} />
              <input type="number" min="1" placeholder="Bags" value={lugForm.bagCount} onChange={(e) => setLugForm((p) => ({ ...p, bagCount: e.target.value }))} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <input type="text" placeholder="Tag #s (e.g. #NB-LUG-104)" value={lugForm.tagNumbers} onChange={(e) => setLugForm((p) => ({ ...p, tagNumbers: e.target.value }))} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px' }} />
              <input type="text" placeholder="Notes (Red Trolley / Boot)" value={lugForm.notes} onChange={(e) => setLugForm((p) => ({ ...p, notes: e.target.value }))} style={{ padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px' }} />
            </div>
            <button
              type="button"
              onClick={() => {
                const next = upsertLuggageTag(lugForm);
                setLuggageList(next);
                showNote(`🧳 Tagged ${lugForm.bagCount} bag(s) [${lugForm.tagNumbers}] for Seat ${lugForm.seatNumber}!`);
              }}
              style={{ padding: '8px', borderRadius: '9px', border: 'none', background: '#ea580c', color: '#fff', fontSize: '11.5px', fontWeight: 900, cursor: 'pointer' }}
            >
              + Save Luggage Tag to Manifest
            </button>
            {luggageList.map((lg) => (
              <div key={lg.id} style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '10px', padding: '8px 10px', fontSize: '11.5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                <div>
                  <div style={{ fontWeight: 900, color: '#7c2d12' }}>Seat {lg.seatNumber} • {lg.bagCount} Bag(s) • {lg.tagNumbers}</div>
                  <div style={{ fontSize: '10.5px', color: '#9a3412' }}>PNR: {lg.pnr} {lg.notes ? `• ${lg.notes}` : ''}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setLuggageList(upsertLuggageTag({ ...lg, status: lg.status === 'verified' ? 'loaded' : 'verified' }))}
                  style={{ padding: '4px 8px', borderRadius: '7px', border: 'none', background: lg.status === 'verified' ? '#059669' : '#d97706', color: '#fff', fontSize: '10px', fontWeight: 900, cursor: 'pointer' }}
                >
                  {lg.status === 'verified' ? '✓ Handover OK' : 'Verify Drop'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 4. STAFF DIGITAL WALLET, ONLINE BHATTA & TRANSACTION HISTORY */}
        {tab === 'wallet' && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', borderRadius: '14px', padding: '13px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '10px', fontWeight: 800, color: '#c7d2fe', textTransform: 'uppercase' }}>Staff Wallet Balance</div>
                <div style={{ fontSize: '22px', fontWeight: 900 }}>₹{Number(walletState.balance || 0).toLocaleString()}</div>
                <div style={{ fontSize: '10.5px', color: '#a5b4fc' }}>Bhatta Pending: ₹{walletState.bhattaPending} • Commissions: ₹{walletState.commissionEarned}</div>
              </div>
              <Wallet size={28} color="#fde047" />
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  const next = creditStaffWalletOrBhatta({ title: 'Daily Meal & Highway Bhatta Allowance', category: 'bhatta', amount: 350, type: 'credit' });
                  setWalletState(next);
                  showNote('✅ ₹350 Online Bhatta Allowance credited to Staff Wallet!');
                }}
                style={{ flex: 1, minWidth: '130px', padding: '8px', borderRadius: '9px', border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#047857', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
              >
                + Claim ₹350 Online Bhatta
              </button>
              <div style={{ display: 'flex', gap: '5px', flex: 1, minWidth: '160px' }}>
                <input type="number" placeholder="Withdraw ₹" value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)} style={{ width: '85px', padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }} />
                <button
                  type="button"
                  onClick={() => {
                    const amt = Math.min(Number(walletState.balance || 0), Math.max(0, Number(withdrawAmt) || 0));
                    if (!amt) return;
                    const next = creditStaffWalletOrBhatta({ title: 'Instant Bank/UPI Payout Withdrawal', category: 'withdrawal', amount: amt, type: 'debit' });
                    setWalletState(next);
                    setWithdrawAmt('');
                    showNote(`💸 ₹${amt} withdrawn to linked Bank / UPI!`);
                  }}
                  style={{ flex: 1, padding: '7px 9px', borderRadius: '8px', border: 'none', background: '#4f46e5', color: '#fff', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
                >
                  Withdraw
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '11px', fontWeight: 900, color: '#475569' }}>Transaction History (Bhatta / Commission / Withdrawals)</div>
              {(walletState.transactions || []).slice(0, 5).map((tx) => (
                <div key={tx.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '9px', padding: '7px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px' }}>
                  <div>
                    <div style={{ fontWeight: 800, color: '#0f172a' }}>{tx.title}</div>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>{tx.timestamp} • {tx.status}</div>
                  </div>
                  <span style={{ fontWeight: 900, color: tx.type === 'credit' ? '#059669' : '#dc2626' }}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. COMPLETE CREW PROFILE & PERFORMANCE TRACKING */}
        {tab === 'profile' && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '11px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>{user?.name || myProfile.name}</div>
                  <div style={{ fontSize: '11px', color: '#4f46e5', fontWeight: 800 }}>{user?.staffRole || myProfile.role} • {myProfile.experienceYears} Yrs Exp</div>
                </div>
                <select
                  value={myProfile.availability || 'On Duty'}
                  onChange={(e) => {
                    setCrewProfiles(updateCrewProfile(myProfile.id, { availability: e.target.value }));
                    showNote(`Availability updated to ${e.target.value}`);
                  }}
                  style={{ padding: '5px 8px', borderRadius: '8px', border: '1px solid #86efac', background: '#ecfdf5', color: '#065f46', fontSize: '11px', fontWeight: 800 }}
                >
                  <option value="On Duty">🟢 On Duty</option>
                  <option value="Rest / Break">🟡 Rest / Break</option>
                  <option value="Off Duty">⚪ Standby</option>
                </select>
              </div>
              <div style={{ fontSize: '11px', color: '#475569' }}>
                DL / Crew ID: <strong>{myProfile.licenseNo}</strong> • Contact: <strong>{user?.phone || myProfile.phone}</strong>
              </div>
              <div style={{ fontSize: '11px', color: '#334155', background: '#ffffff', padding: '7px 9px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <strong>Assigned Shift & Coach:</strong> {myProfile.assignedBus} • {myProfile.assignedShift}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', textAlign: 'center' }}>
              <div style={{ background: '#ecfdf5', borderRadius: '10px', padding: '8px', border: '1px solid #a7f3d0' }}>
                <div style={{ fontSize: '14px', fontWeight: 900, color: '#059669' }}>{myProfile.onTimePct}%</div>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#065f46' }}>On-Time</div>
              </div>
              <div style={{ background: '#fffbeb', borderRadius: '10px', padding: '8px', border: '1px solid #fde68a' }}>
                <div style={{ fontSize: '14px', fontWeight: 900, color: '#b45309' }}>⭐ {myProfile.rating}</div>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#92400e' }}>Pax Rating</div>
              </div>
              <div style={{ background: '#eef2ff', borderRadius: '10px', padding: '8px', border: '1px solid #c7d2fe' }}>
                <div style={{ fontSize: '14px', fontWeight: 900, color: '#4338ca' }}>{myProfile.attendancePct}%</div>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#3730a3' }}>Attendance</div>
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '9px', fontSize: '11px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, color: '#059669' }}>
                <Award size={14} /> Safety & Training: {myProfile.safetyScore} • {myProfile.trainingStatus}
              </div>
              <div>Completed Trips: <strong>{myProfile.tripsCompleted} trips</strong> • Bhatta Rate: <strong>₹{myProfile.bhattaPerTrip}/trip</strong></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffOperationsHubPanel;
