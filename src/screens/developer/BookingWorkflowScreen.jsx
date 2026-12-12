// ==================== src/screens/developer/BookingWorkflowScreen.jsx ====================
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  Clock,
  XCircle,
  Sparkles,
  Bus,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Users,
  ShieldAlert,
} from 'lucide-react';
import { getUserBookings } from '../../services/bookingService';
import { getMyYatraBookings } from '../../services/yatraService';
import { hasLiveBackendToken } from '../../services/api';
import { resolveBookingLifecycle } from '../../utils/tripLifecycle';

const loadStoredJson = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getStepBadgeStyle = (state) => {
  if (state === 'done') return { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0', icon: CheckCircle2 };
  if (state === 'error') return { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', icon: XCircle };
  if (state === 'warn') return { bg: '#fffbeb', color: '#b45309', border: '#fcd34d', icon: AlertTriangle };
  if (state === 'waiting') return { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe', icon: Clock };
  if (state === 'skipped') return { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1', icon: XCircle };
  return { bg: '#f8fafc', color: '#475569', border: '#cbd5e1', icon: Clock };
};

const BookingWorkflowScreen = () => {
  const navigate = useNavigate();
  const { bookings: reduxBus = [], yatraBookings: reduxYatra = [] } = useSelector((s) => s.booking);
  const { user, token } = useSelector((s) => s.auth);

  const [filterType, setFilterType] = useState('all'); // 'all' | 'yatra' | 'bus' | 'anomalies'
  const [selectedId, setSelectedId] = useState(null);
  const [backendBus, setBackendBus] = useState([]);
  const [backendYatra, setBackendYatra] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadRemoteBookings = async () => {
    setLoading(true);
    try {
      if (hasLiveBackendToken()) {
        const [bRes, yRes] = await Promise.allSettled([
          getUserBookings(),
          getMyYatraBookings(),
        ]);
        if (bRes.status === 'fulfilled' && Array.isArray(bRes.value?.data?.bookings || bRes.value?.bookings)) {
          setBackendBus(bRes.value?.data?.bookings || bRes.value?.bookings || []);
        }
        if (yRes.status === 'fulfilled' && Array.isArray(yRes.value?.data)) {
          setBackendYatra(yRes.value.data);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRemoteBookings();
  }, [token]);

  const localYatra = loadStoredJson('nightbus_local_yatra_bookings');
  const localBus = loadStoredJson('nightbus_local_bookings');
  const seededBusDemo = [
    {
      _id: 'wf_demo_yatra_upcoming',
      pnr: 'YT99214481',
      isYatra: true,
      title: 'Char Dham Deluxe Pilgrimage',
      destinationCity: 'Badrinath & Kedarnath',
      departureCity: 'Haridwar',
      startDate: new Date(Date.now() + 86400000 * 6).toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
      pilgrimsCount: 2,
      amount: 37998,
      boardingOtp: '591842',
      status: 'confirmed',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      _id: 'wf_demo_yatra_anomaly',
      pnr: 'YT77100231',
      isYatra: true,
      title: 'Past Demo Trip (Not Boarded Edge Case)',
      destinationCity: 'Ujjain & Omkareshwar',
      departureCity: 'Indore',
      startDate: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
      endDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      pilgrimsCount: 1,
      amount: 8999,
      boardingOtp: '847291',
      isBoarded: false,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
  ];

  const allYatraRaw = [...reduxYatra, ...localYatra, ...backendYatra, ...reduxBus.filter((b) => b?.isYatra)];
  const allBusRaw = [...reduxBus.filter((b) => !b?.isYatra), ...localBus.filter((b) => !b?.isYatra), ...backendBus];

  const dedupeWithFlag = (list, isYatra) => {
    const seen = new Set();
    const out = [];
    for (const item of list) {
      if (!item) continue;
      const key = item.pnr || item._id || item.bookingRef;
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      const lifecycle = resolveBookingLifecycle(item, isYatra);
      out.push({
        id: item._id || key || `${isYatra ? 'yt' : 'bk'}_${out.length}`,
        pnr: item.pnr || item.bookingRef || (item._id ? String(item._id).slice(-8).toUpperCase() : 'PASS'),
        isYatra,
        raw: item,
        lifecycle,
        title: isYatra
          ? item.title || item.packageId?.title || 'Yatra Pilgrimage Tour'
          : `${item.from || item.segments?.[0]?.fromStop?.name || 'Origin'} → ${item.to || item.segments?.[0]?.toStop?.name || 'Destination'}`,
        subTitle: isYatra
          ? `${item.departureCity || 'Origin'} → ${item.destinationCity || item.packageId?.destinationCity || 'Shrine'} • ${item.pilgrimsCount || item.seatsBooked || item.passengers?.length || 1} Pilgrim(s)`
          : `${item.busName || 'NightBus Sleeper'} • Seats: ${(item.seats || ['L6']).join(', ')}`,
        amount: item.totalAmount || item.amount || 0,
        passengerLabel:
          item.passengers?.[0]?.name || user?.name || 'Customer',
        createdAt: item.createdAt || item.bookingDate || null,
      });
    }
    return out;
  };

  const combinedRaw = [
    ...dedupeWithFlag(allYatraRaw.length > 0 ? allYatraRaw : seededBusDemo, true),
    ...dedupeWithFlag(allBusRaw, false),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const visibleItems = combinedRaw.filter((entry) => {
    if (filterType === 'yatra') return entry.isYatra;
    if (filterType === 'bus') return !entry.isYatra;
    if (filterType === 'anomalies') return !entry.lifecycle.healthy;
    return true;
  });

  const stats = {
    total: combinedRaw.length,
    yatraCount: combinedRaw.filter((x) => x.isYatra).length,
    healthy: combinedRaw.filter((x) => x.lifecycle.healthy).length,
    anomalies: combinedRaw.filter((x) => !x.lifecycle.healthy).length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: '#f1f5f9', minHeight: '100%' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #312e81 100%)',
        padding: '20px 18px 22px',
        borderBottomLeftRadius: '24px',
        borderBottomRightRadius: '24px',
        color: '#ffffff',
        boxShadow: '0 6px 20px rgba(15, 23, 42, 0.25)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'rgba(99, 102, 241, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <GitBranch size={20} color="#a5b4fc" />
            </div>
            <div>
              <h1 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Booking Workflow Inspector</h1>
              <div style={{ fontSize: '11px', color: '#c7d2fe', marginTop: '2px' }}>
                Verify Yatra &amp; Bus lifecycle, cutoffs, boarding &amp; anomalies
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={loadRemoteBookings}
            style={{
              background: 'rgba(255,255,255,0.14)',
              border: 'none',
              borderRadius: '10px',
              padding: '8px',
              color: '#ffffff',
              cursor: 'pointer',
            }}
            title="Refresh Bookings"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Summary Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '14px' }}>
          {[
            { label: 'Tracked', val: stats.total, color: '#e0e7ff' },
            { label: 'Yatra', val: stats.yatraCount, color: '#fef08a' },
            { label: 'Healthy', val: stats.healthy, color: '#6ee7b7' },
            { label: 'Anomalies', val: stats.anomalies, color: stats.anomalies > 0 ? '#fca5a5' : '#6ee7b7' },
          ].map((m) => (
            <div
              key={m.label}
              style={{
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '8px 6px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '16px', fontWeight: 900, color: m.color }}>{m.val}</div>
              <div style={{ fontSize: '10px', color: '#cbd5e1', fontWeight: 700 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', padding: '14px 14px 6px', overflowX: 'auto' }}>
        {[
          { key: 'all', label: `All (${combinedRaw.length})` },
          { key: 'yatra', label: `Yatra (${stats.yatraCount})` },
          { key: 'bus', label: `Bus (${combinedRaw.length - stats.yatraCount})` },
          { key: 'anomalies', label: `⚠ Issues (${stats.anomalies})` },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilterType(f.key)}
            style={{
              padding: '7px 12px',
              borderRadius: '99px',
              border: filterType === f.key ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
              background: filterType === f.key ? '#4f46e5' : '#ffffff',
              color: filterType === f.key ? '#ffffff' : '#334155',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Workflow Cards */}
      <div style={{ padding: '10px 14px 90px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {loading && visibleItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '13px' }}>
            Inspecting recent bookings...
          </div>
        ) : visibleItems.length === 0 ? (
          <div style={{ background: '#ffffff', borderRadius: '16px', padding: '26px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
            No bookings match this filter yet.
          </div>
        ) : (
          visibleItems.slice(0, 20).map((item) => {
            const expanded = selectedId === item.id;
            const lc = item.lifecycle;
            return (
              <div
                key={item.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '18px',
                  border: !lc.healthy ? '1.5px solid #fca5a5' : '1px solid #e2e8f0',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                  overflow: 'hidden',
                }}
              >
                {/* Clickable Summary Row */}
                <button
                  type="button"
                  onClick={() => setSelectedId(expanded ? null : item.id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    padding: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {item.isYatra ? <Sparkles size={15} color="#d97706" /> : <Bus size={15} color="#4f46e5" />}
                      <span style={{ fontSize: '12px', fontWeight: 900, color: '#4f46e5' }}>{item.pnr}</span>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '99px',
                        background: lc.healthy ? '#ecfdf5' : '#fef2f2',
                        color: lc.healthy ? '#059669' : '#dc2626',
                      }}>
                        {lc.resolvedStatus.toUpperCase()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b' }}>
                      <span style={{ fontSize: '12px', fontWeight: 800, color: '#059669' }}>
                        ₹{Number(item.amount).toLocaleString()}
                      </span>
                      {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{item.title}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{item.subTitle}</div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#475569' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                      <Users size={12} color="#6366f1" />
                      {item.passengerLabel}
                    </span>
                    <span>
                      Start: {lc.startDateObj ? lc.startDateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'TBD'}
                    </span>
                  </div>

                  {!lc.healthy && (
                    <div style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#991b1b',
                      borderRadius: '10px',
                      padding: '6px 10px',
                      fontSize: '11px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}>
                      <ShieldAlert size={14} />
                      <span>{lc.anomalies[0]}</span>
                    </div>
                  )}
                </button>

                {/* Expanded Workflow Step-by-Step Timeline */}
                {expanded && (
                  <div style={{
                    borderTop: '1px solid #e2e8f0',
                    background: '#f8fafc',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}>
                    <div style={{ fontSize: '11px', fontWeight: 900, color: '#4f46e5', textTransform: 'uppercase' }}>
                      Ticket State Workflow ({lc.steps.length} Checkpoints)
                    </div>

                    {lc.steps.map((step, idx) => {
                      const st = getStepBadgeStyle(step.state);
                      const StepIcon = st.icon;
                      return (
                        <div
                          key={step.key}
                          style={{
                            display: 'flex',
                            gap: '10px',
                            alignItems: 'flex-start',
                            background: '#ffffff',
                            border: `1px solid ${st.border}`,
                            borderRadius: '12px',
                            padding: '10px 12px',
                          }}
                        >
                          <div style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            background: st.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            <StepIcon size={14} color={st.color} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a' }}>
                              {idx + 1}. {step.label}
                            </div>
                            <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                              {step.detail}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => navigate('/my-bookings', { state: { defaultTab: item.isYatra ? 'yatra' : 'bus' } })}
                        style={{
                          flex: 1,
                          background: '#4f46e5',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '10px',
                          padding: '9px 12px',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                        }}
                      >
                        <span>Inspect in My Bookings</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BookingWorkflowScreen;
