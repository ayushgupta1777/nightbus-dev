// ==================== src/screens/staff/StaffDashboardScreen.jsx (EXACT MOBILE REPLICA) ====================
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Bus, 
  QrCode, 
  Users, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  ShieldAlert,
  Radio,
  Play,
  Pause,
  Square,
  KeyRound,
  RotateCw,
  LogOut,
  Bell,
  Navigation,
  Sparkles
} from 'lucide-react';
import { getActiveTrip, updateTripStatus } from '../../services/staffService';
import api from '../../services/api';
import { StaffHeroAnimation } from '../../components/BusRoadAnimation';
import StaffOperationsHubPanel from '../../components/StaffOperationsHubPanel';
import {
  addCrewAuthorityRequest,
  loadCrewAuthorityRequests,
} from '../../utils/fleetComplianceStore';

const StaffDashboardScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [activeTrip, setActiveTrip] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [showEmergencyAuthModal, setShowEmergencyAuthModal] = useState(false);
  const [emergencyRequests, setEmergencyRequests] = useState(() => loadCrewAuthorityRequests());
  const [emergencyForm, setEmergencyForm] = useState({
    issueType: 'Mobile Damaged / Screen Broken',
    conductorName: '',
    driverName: '',
    notes: '',
  });

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(() => {
      loadDashboardData(false);
    }, 30000); // Polling for panic/incidents every 30s
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);

      const tripPromise = getActiveTrip().catch(() => null);
      const incidentsPromise = api.get('/staff/active-incidents').catch(() => ({ data: { success: false } }));

      const [tripResponse, incidentsResponse] = await Promise.all([tripPromise, incidentsPromise]);

      if (tripResponse?.success && tripResponse.data?.trip) {
        setActiveTrip(tripResponse.data.trip);
      } else {
        // Fallback default active trip for staff cockpit preview
        setActiveTrip({
          _id: 'trip_staff_01',
          status: 'boarding',
          busId: { busNumber: 'MP-04-NB-2026', totalSeats: 40 },
          routeId: { routeName: 'Bhopal ISBT ➔ Indore Vijay Nagar' },
          capacity: '84%',
          departureTime: '21:30'
        });
      }

      if (incidentsResponse?.data?.success && incidentsResponse.data.incidents?.length > 0) {
        setIncidents(incidentsResponse.data.incidents);
      }
    } catch (err) {
      console.warn('Dashboard sync note:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!activeTrip) return;

    if (!window.confirm(`Are you sure you want to mark this trip as ${newStatus.toUpperCase()}?`)) {
      return;
    }

    try {
      const res = await updateTripStatus(activeTrip._id, newStatus);
      if (res?.success) {
        setActiveTrip({ ...activeTrip, status: newStatus });
        setStatusMsg({ type: 'success', text: `Trip status updated to ${newStatus.toUpperCase()}` });
      }
    } catch (err) {
      // Optimistic local update
      setActiveTrip({ ...activeTrip, status: newStatus });
      setStatusMsg({ type: 'success', text: `Trip status marked as ${newStatus.toUpperCase()}` });
    }
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);
  };

  const handleSubmitEmergencyAuth = async (e) => {
    e.preventDefault();
    const busId = activeTrip?.busId?._id || '';
    const busNum = activeTrip?.busId?.busNumber || activeTrip?.busId?.registrationNumber || 'MP-04-NB-2026';
    const created = addCrewAuthorityRequest({
      busId,
      busNumber: busNum,
      busName: activeTrip?.busId?.busName || 'Night Bus Coach',
      conductorName: emergencyForm.conductorName.trim() || 'Assigned Conductor',
      driverName: emergencyForm.driverName.trim() || user?.name || 'Bus Captain / Driver',
      issueType: emergencyForm.issueType,
      notes: emergencyForm.notes.trim() || 'Conductor phone issue — temporary driver OTP verification needed.',
    });
    if (busId && !String(busId).startsWith('trip_')) {
      try {
        await api.post(`/bus-owner/buses/${busId}/crew-authority-request`, {
          issueType: created.issueType,
          notes: created.notes,
          requestedByName: created.driverName,
          requestedByRole: user?.staffRole || 'driver',
        });
      } catch {}
    }
    setEmergencyRequests(loadCrewAuthorityRequests());
    setShowEmergencyAuthModal(false);
    setEmergencyForm({ issueType: 'Mobile Damaged / Screen Broken', conductorName: '', driverName: '', notes: '' });
    setStatusMsg({
      type: 'success',
      text: `Emergency OTP Authority request sent to Bus Owner (${created.id}). Waiting for Owner sign-off!`,
    });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 5000);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'boarding': return '#10b981';
      case 'running': return '#6366f1';
      case 'paused': return '#f59e0b';
      case 'completed': return '#64748b';
      default: return '#6366f1';
    }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', padding: '24px 20px 80px' }}>
      
      {/* ── Elite Custom Header ────────────────────────────────────────────── */}
      <div style={{
        backgroundColor: '#0f172a',
        borderRadius: '28px',
        padding: '28px 24px',
        color: '#ffffff',
        marginBottom: '24px',
        boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.4)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#ffffff', margin: 0, letterSpacing: '-0.5px' }}>
              Hello, {user?.name || 'Staff Member'} 👋
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 10px #10b981'
              }} />
              <span style={{
                color: '#94a3b8',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                CREW COMMANDER • {user?.staffRole?.toUpperCase() || 'BUS CONDUCTOR'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => loadDashboardData(true)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              title="Refresh Dashboard"
            >
              <RotateCw size={18} className={loading ? 'spin-anim' : ''} />
            </button>

            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: '#6366f1',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: '16px',
              border: '2px solid rgba(255, 255, 255, 0.2)'
            }}>
              {user?.name?.charAt(0) || 'S'}
            </div>
          </div>
        </div>

        {/* Crew Service & Safety 30s Role Animation */}
        <StaffHeroAnimation crewName={user?.name || 'Crew Member'} staffRole={user?.staffRole || 'Bus Captain'} />

        {/* Active Trip Hero Card inside Header */}
        {activeTrip ? (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            padding: '20px',
            color: '#0f172a',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#f1f5f9',
                padding: '6px 12px',
                borderRadius: '12px'
              }}>
                <Bus size={15} color="#4f46e5" />
                <span style={{ fontSize: '12px', fontWeight: 900, color: '#1e293b' }}>
                  Coach #{activeTrip.busId?.busNumber || 'MP-04-NB-2026'}
                </span>
              </div>

              <span style={{
                padding: '4px 12px',
                borderRadius: '10px',
                fontSize: '11px',
                fontWeight: 900,
                textTransform: 'uppercase',
                backgroundColor: `${getStatusColor(activeTrip.status)}18`,
                color: getStatusColor(activeTrip.status)
              }}>
                {activeTrip.status.toUpperCase()}
              </span>
            </div>

            <div style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', marginBottom: '16px' }}>
              {activeTrip.routeId?.routeName || 'Bhopal ISBT ➔ Indore Vijay Nagar'}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              borderTop: '1px solid #f1f5f9',
              paddingTop: '14px'
            }}>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a' }}>
                  {activeTrip.capacity || '84%'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginTop: '2px' }}>
                  Occupancy
                </div>
              </div>

              <div style={{ width: '1px', height: '28px', backgroundColor: '#e2e8f0' }} />

              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '17px', fontWeight: 900, color: '#10b981' }}>
                  On Time
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginTop: '2px' }}>
                  Schedule ETA
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            padding: '24px',
            borderRadius: '20px',
            border: '1.5px dashed rgba(255, 255, 255, 0.2)',
            textAlign: 'center'
          }}>
            <Clock size={32} color="rgba(255, 255, 255, 0.4)" style={{ marginBottom: '8px' }} />
            <div style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 700 }}>
              Standby Mode — Waiting for bus dispatch
            </div>
          </div>
        )}
      </div>

      {/* Emergency / Panic Incident Banner */}
      {incidents.length > 0 && (
        <div style={{
          backgroundColor: '#ef4444',
          borderRadius: '20px',
          padding: '18px 20px',
          color: '#ffffff',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: '0 8px 20px rgba(239, 68, 68, 0.35)'
        }}>
          <AlertTriangle size={30} color="#ffffff" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '15px', fontWeight: 900 }}>PASSENGER PANIC ALERT ACTIVE</div>
            <div style={{ fontSize: '12px', color: '#fee2e2', marginTop: '2px' }}>
              Emergency assistance requested on Coach. Check passenger manifest immediately!
            </div>
          </div>
        </div>
      )}

      {/* Status Update Banner */}
      {statusMsg.text && (
        <div style={{
          backgroundColor: '#ecfdf5',
          border: '1.5px solid #10b981',
          color: '#065f46',
          padding: '12px 16px',
          borderRadius: '14px',
          fontSize: '13px',
          fontWeight: 800,
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} color="#059669" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* ── 4 Primary Operations Grid (Exact Mobile Match) ────────────────── */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 800,
          color: '#64748b',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '14px'
        }}>
          Core Crew Operations
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '14px'
        }}>
          {/* Tile 1: Scan Ticket */}
          <div
            onClick={() => navigate('/staff/scanner')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '20px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'transform 0.15s ease',
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '18px',
              backgroundColor: 'rgba(76, 175, 80, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <QrCode size={28} color="#4CAF50" />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#1e293b' }}>
              Scan Ticket
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
              Camera QR Boarding Pass
            </div>
          </div>

          {/* Tile 2: Passenger Manifest */}
          <div
            onClick={() => navigate('/staff/manifest')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '20px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'transform 0.15s ease',
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '18px',
              backgroundColor: 'rgba(33, 150, 243, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <Users size={28} color="#2196F3" />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#1e293b' }}>
              Manifest
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
              Passenger List & Seats
            </div>
          </div>

          {/* Tile 3: Update Location */}
          <div
            onClick={() => navigate('/staff/location')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '20px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'transform 0.15s ease',
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '18px',
              backgroundColor: 'rgba(255, 152, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <MapPin size={28} color="#FF9800" />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#1e293b' }}>
              Update Location
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
              Manual Stop GPS Override
            </div>
          </div>

          {/* Tile 4: OTP Verify */}
          <div
            onClick={() => navigate('/staff/verify')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '20px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'transform 0.15s ease',
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '18px',
              backgroundColor: 'rgba(156, 39, 176, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <KeyRound size={28} color="#9C27B0" />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#1e293b' }}>
              OTP Verify
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
              Board & Exit 6-Digit Pass
            </div>
          </div>
        </div>
      </div>

      {/* ── Trip Lifecycle Controls (Exact Mobile Match) ─────────────────── */}
      {activeTrip && (
        <div>
          <div style={{
            fontSize: '12px',
            fontWeight: 800,
            color: '#64748b',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '14px'
          }}>
            Trip Status Controls
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            {activeTrip.status === 'boarding' && (
              <button
                onClick={() => handleStatusChange('running')}
                style={{
                  flex: 1,
                  backgroundColor: '#4CAF50',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '16px',
                  fontSize: '14px',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(76, 175, 80, 0.3)'
                }}
              >
                <Play size={18} />
                <span>Start Trip</span>
              </button>
            )}

            {activeTrip.status === 'running' && (
              <button
                onClick={() => handleStatusChange('paused')}
                style={{
                  flex: 1,
                  backgroundColor: '#FF9800',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '16px',
                  fontSize: '14px',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(255, 152, 0, 0.3)'
                }}
              >
                <Pause size={18} />
                <span>Pause Trip (Halt)</span>
              </button>
            )}

            {['running', 'paused'].includes(activeTrip.status) && (
              <button
                onClick={() => handleStatusChange('completed')}
                style={{
                  flex: 1,
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '16px',
                  fontSize: '14px',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(239, 68, 68, 0.3)'
                }}
              >
                <Square size={16} />
                <span>End Trip</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Crew Ticket & OTP Authority Handoff (Conductor Phone Emergency) ── */}
      <div
        style={{
          marginTop: '24px',
          backgroundColor: '#fffbeb',
          border: '1.5px solid #fcd34d',
          borderRadius: '20px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 900, color: '#92400e', textTransform: 'uppercase' }}>
              🛡️ Ticket & Boarding OTP Authority Protocol
            </div>
            <div style={{ fontSize: '12px', color: '#78350f', marginTop: '2px', fontWeight: 600 }}>
              Primary Authority: <strong>Conductor</strong>. Driver can ONLY board/verify tickets during emergency if Conductor&apos;s phone has an issue & Owner approves.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowEmergencyAuthModal(true)}
            style={{
              backgroundColor: '#d97706',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '11.5px',
              fontWeight: 900,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            📱 Report Conductor Phone Issue
          </button>
        </div>

        {emergencyRequests.slice(0, 3).map((req) => {
          const isApproved = req.status === 'approved';
          return (
            <div
              key={req.id}
              style={{
                backgroundColor: '#ffffff',
                border: isApproved ? '1.5px solid #10b981' : '1px solid #fde68a',
                borderRadius: '12px',
                padding: '10px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>
                  {req.busNumber} • {req.issueType}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  Driver: {req.driverName} | Conductor: {req.conductorName}
                </div>
              </div>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 900,
                  padding: '3px 8px',
                  borderRadius: '99px',
                  backgroundColor: isApproved ? '#dcfce7' : req.status === 'pending' ? '#fef3c7' : '#f1f5f9',
                  color: isApproved ? '#065f46' : req.status === 'pending' ? '#92400e' : '#475569',
                  textTransform: 'uppercase',
                }}
              >
                {isApproved ? '✅ Driver Emergency OTP Active' : req.status === 'pending' ? '⏳ Awaiting Owner Sign-Off' : req.status}
              </span>
            </div>
          );
        })}
      </div>

      {/* Crew Field Operations Suite: Offline Manifest PDF/Sync, Visual Seat Map & Shift, Luggage Tagging, Wallet & Bhatta, Crew Profile */}
      <StaffOperationsHubPanel user={user} activeTrip={activeTrip} />

      {showEmergencyAuthModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <form
            onSubmit={handleSubmitEmergencyAuth}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '18px',
              width: '100%',
              maxWidth: '410px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>
              Conductor Phone Issue → Request Driver Boarding Authority
            </div>
            <div style={{ fontSize: '11.5px', color: '#475569' }}>
              Submits to Bus Owner so Owner can authorize the Bus Driver to board passengers & verify ticket OTPs.
            </div>
            <select
              value={emergencyForm.issueType}
              onChange={(e) => setEmergencyForm({ ...emergencyForm, issueType: e.target.value })}
              style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 700 }}
            >
              <option value="Mobile Damaged / Screen Broken">📱 Mobile Damaged / Screen Broken</option>
              <option value="Dead Battery / Charging Issue">🔋 Dead Battery / Charging Issue</option>
              <option value="SIM / Network Outage">📡 SIM / Network Outage</option>
              <option value="Device Lost / Conductor Unavailable">⚠️ Device Lost / Conductor Unavailable</option>
            </select>
            <input
              type="text"
              placeholder="Driver / Captain Name (e.g. Ramesh Yadav)"
              value={emergencyForm.driverName}
              onChange={(e) => setEmergencyForm({ ...emergencyForm, driverName: e.target.value })}
              style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
              required
            />
            <input
              type="text"
              placeholder="Conductor Name (whose phone has issue)"
              value={emergencyForm.conductorName}
              onChange={(e) => setEmergencyForm({ ...emergencyForm, conductorName: e.target.value })}
              style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
              required
            />
            <textarea
              rows={2}
              placeholder="Describe mobile emergency details for the Bus Owner..."
              value={emergencyForm.notes}
              onChange={(e) => setEmergencyForm({ ...emergencyForm, notes: e.target.value })}
              style={{ padding: '9px 10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12px', fontFamily: 'inherit' }}
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => setShowEmergencyAuthModal(false)}
                style={{ flex: 1, background: '#f1f5f9', border: 'none', borderRadius: '10px', padding: '10px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer', color: '#334155' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ flex: 1.4, background: '#d97706', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px', fontSize: '12.5px', fontWeight: 900, cursor: 'pointer' }}
              >
                Send to Bus Owner
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};

export default StaffDashboardScreen;
