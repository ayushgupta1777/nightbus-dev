// ==================== src/screens/developer/QaTestingPortalScreen.jsx ====================
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import qaFeedbackService from '../../services/qaFeedbackService';
import { QA_RESOLVED_ARCHIVE } from '../../data/qaArchiveSeed';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  Send,
  Sparkles,
  Wrench,
  RefreshCw,
  ThumbsUp,
  RotateCcw,
  PlusCircle,
  History,
  ArrowLeft,
  Search,
  Brain,
  FileCode2
} from 'lucide-react';

const STAGING_BASE = 'https://ayushgupta1777.github.io/nightbus-dev';

const TARGET_SCREEN_OPTIONS = [
  { route: '/', screenName: 'HomeScreen', label: 'Home Page (/)' },
  { route: '/yatra', screenName: 'YatraListScreen', label: 'Yatra Tours List (/yatra)' },
  { route: '/yatra/yatra_01', screenName: 'YatraDetailsScreen', label: 'Yatra Details & Seat Map (/yatra/yatra_01)' },
  { route: '/my-bookings', screenName: 'MyBookingsScreen', label: 'My Bookings & Tickets (/my-bookings)' },
  { route: '/food', screenName: 'FoodHomeScreen', label: 'Food & Vendor Kitchen (/food)' },
  { route: '/rentals', screenName: 'RentalRequestScreen', label: 'Bus Charter & Marketplace (/rentals)' },
  { route: '/owner/dashboard', screenName: 'OwnerDashboardScreen', label: 'Bus Owner Dashboard (/owner/dashboard)' },
  { route: '/owner/buses', screenName: 'BusManagementScreen', label: 'Owner Fleet / Add Bus (/owner/buses)' },
  { route: '/owner/yatra', screenName: 'OwnerYatraScreen', label: 'Owner Yatra Manager (/owner/yatra)' },
  { route: '/profile', screenName: 'ProfileScreen', label: 'Profile & Language Settings (/profile)' },
];

const LOCAL_VERIFY_CACHE_KEY = 'nightbus_qa_local_verifications_v1';

const QaTestingPortalScreen = () => {
  const navigate = useNavigate();
  const { user, activeRole } = useSelector((state) => state.auth || {});

  const [portalTab, setPortalTab] = useState('history'); // 'history' | 'submit'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'resolved' | 'verified'
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionToast, setActionToast] = useState('');

  // New Test / Requirement Submission Form
  const [testerName, setTesterName] = useState(user?.name || 'QA Testing Team');
  const [testerEmail, setTesterEmail] = useState('support@nightbusjourney.com');
  const [selectedTargetRoute, setSelectedTargetRoute] = useState('/');
  const [customRoute, setCustomRoute] = useState('');
  const [issueType, setIssueType] = useState('feature');
  const [severity, setSeverity] = useState('high');
  const [testTitle, setTestTitle] = useState('');
  const [testDescription, setTestDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const showToast = (msg) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(''), 4000);
  };

  const loadLocalVerifyOverrides = () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_VERIFY_CACHE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  };

  const loadAllQaTickets = async () => {
    setLoading(true);
    let liveList = [];
    try {
      const res = await qaFeedbackService.getFeedback({ limit: 100 });
      if (res && Array.isArray(res.data)) {
        liveList = res.data;
      }
    } catch (err) {
      console.warn('Could not load live QA list:', err?.message);
    }

    const verifyOverrides = loadLocalVerifyOverrides();
    const seen = new Set();
    const merged = [...liveList, ...QA_RESOLVED_ARCHIVE]
      .filter((item) => {
        if (!item) return false;
        const k = String(item._id || '');
        if (k && seen.has(k)) return false;
        if (k) seen.add(k);
        return true;
      })
      .map((item) => {
        const ov = verifyOverrides[item._id];
        return ov ? { ...item, ...ov } : item;
      })
      .sort((a, b) => new Date(b.resolvedAt || b.createdAt || 0) - new Date(a.resolvedAt || a.createdAt || 0));

    setTickets(merged);
    setLoading(false);
  };

  useEffect(() => {
    loadAllQaTickets();
  }, []);

  const handleSubmitNewTest = async (e) => {
    e.preventDefault();
    if (!testDescription.trim()) return;
    setSubmitting(true);

    const routeToUse = customRoute.trim() || selectedTargetRoute || '/';
    const matchedOpt = TARGET_SCREEN_OPTIONS.find((o) => o.route === routeToUse);
    const fullScreenUrl = `${STAGING_BASE}${routeToUse.startsWith('/') ? routeToUse : `/${routeToUse}`}`;

    const payload = {
      title: testTitle.trim() || testDescription.trim().slice(0, 65),
      description: testDescription.trim(),
      type: issueType,
      severity,
      route: routeToUse,
      screenName: matchedOpt?.screenName || 'CustomRoute',
      userRole: activeRole || 'customer',
      userId: user?._id || user?.id || null,
      testerName: testerName.trim() || 'QA Testing Team',
      testerEmail: testerEmail.trim() || 'support@nightbusjourney.com',
      screenUrl: fullScreenUrl,
      metadata: {
        userName: testerName.trim() || 'QA Testing Team',
        testerEmail: testerEmail.trim() || 'support@nightbusjourney.com',
        submittedFrom: 'QaTestingPortal',
        timestamp: new Date().toISOString(),
      },
    };

    try {
      const res = await qaFeedbackService.submitFeedback(payload);
      const created = res?.data || {
        ...payload,
        _id: 'local_' + Date.now(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setTickets((prev) => [created, ...prev]);
      setTestTitle('');
      setTestDescription('');
      setCustomRoute('');
      setPortalTab('history');
      setStatusFilter('all');
      showToast('✅ Test / QA ticket submitted! Auto-Watcher will resolve it & email support@nightbusjourney.com.');
    } catch (err) {
      showToast('❌ Could not submit ticket: ' + (err?.message || 'Network error'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTesterVerification = async (ticket, verifiedState) => {
    const isReopen = verifiedState === 'reopened';
    const nextPatch = isReopen
      ? {
          status: 'pending',
          testerVerified: 'reopened',
          testerVerifyNote: 'Tester requested another look via QA Portal',
        }
      : {
          testerVerified: 'verified',
          testerVerifyNote: 'Confirmed working by QA Team',
        };

    // Persist locally immediately (handles archived items smoothly too)
    try {
      const prev = loadLocalVerifyOverrides();
      prev[ticket._id] = nextPatch;
      localStorage.setItem(LOCAL_VERIFY_CACHE_KEY, JSON.stringify(prev));
    } catch {}

    setTickets((prev) => prev.map((t) => (t._id === ticket._id ? { ...t, ...nextPatch } : t)));

    if (!ticket.isArchivedLog && /^[0-9a-fA-F]{24}$/.test(String(ticket._id || ''))) {
      try {
        await qaFeedbackService.updateFeedback(ticket._id, { ...nextPatch, sendEmail: false });
      } catch (err) {
        console.warn('Could not sync verification state:', err?.message);
      }
    }

    showToast(
      isReopen
        ? '↻ Ticket re-opened & queued for AI Auto-Watcher re-check!'
        : '👍 Marked as Verified Working by QA Team!'
    );
  };

  const filteredTickets = tickets.filter((item) => {
    if (statusFilter === 'pending' && item.status !== 'pending' && item.status !== 'in_progress') return false;
    if (statusFilter === 'resolved' && item.status !== 'resolved' && item.status !== 'closed') return false;
    if (statusFilter === 'verified' && item.testerVerified !== 'verified') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.aiUnderstanding || '').toLowerCase().includes(q) ||
        (item.aiResultSummary || item.aiResolutionNotes || '').toLowerCase().includes(q) ||
        (item.screenName || '').toLowerCase().includes(q) ||
        (item.route || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = tickets.filter((t) => t.status === 'pending' || t.status === 'in_progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length;
  const verifiedCount = tickets.filter((t) => t.testerVerified === 'verified').length;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100%', paddingBottom: '110px' }}>
      {/* ── Top QA Testing Portal Header ── */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4f46e5 100%)',
          color: '#ffffff',
          padding: '18px 16px 22px',
          borderBottomLeftRadius: '26px',
          borderBottomRightRadius: '26px',
          boxShadow: '0 8px 24px rgba(49, 46, 129, 0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => navigate('/')}
              style={{
                background: 'rgba(255,255,255,0.16)',
                border: 'none',
                borderRadius: '10px',
                color: '#ffffff',
                width: '34px',
                height: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div style={{ fontSize: '17px', fontWeight: 900 }}>
                QA Testing & AI Resolution Portal
              </div>
              <div style={{ fontSize: '11px', color: '#c7d2fe' }}>
                Verify what AI understood, test fixed screens & submit new test cases
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={loadAllQaTickets}
            style={{
              background: 'rgba(255,255,255,0.18)',
              border: '1px solid rgba(255,255,255,0.28)',
              borderRadius: '10px',
              color: '#ffffff',
              padding: '6px 10px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '12px', padding: '8px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#fde68a', fontWeight: 800 }}>PENDING IN QUEUE</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff' }}>{pendingCount}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '12px', padding: '8px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#a7f3d0', fontWeight: 800 }}>FIXED & RESOLVED</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff' }}>{resolvedCount}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '12px', padding: '8px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#bae6fd', fontWeight: 800 }}>QA VERIFIED 👍</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#ffffff' }}>{verifiedCount}</div>
          </div>
        </div>

        {/* Primary Tab Switcher: History vs Write Test */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', background: 'rgba(15, 23, 42, 0.35)', padding: '4px', borderRadius: '14px' }}>
          <button
            type="button"
            onClick={() => setPortalTab('history')}
            style={{
              padding: '9px 10px',
              borderRadius: '10px',
              border: 'none',
              background: portalTab === 'history' ? '#ffffff' : 'transparent',
              color: portalTab === 'history' ? '#312e81' : '#e0e7ff',
              fontSize: '12.5px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <History size={15} />
            <span>Fix History & AI Checks</span>
          </button>
          <button
            type="button"
            onClick={() => setPortalTab('submit')}
            style={{
              padding: '9px 10px',
              borderRadius: '10px',
              border: 'none',
              background: portalTab === 'submit' ? '#ffffff' : 'transparent',
              color: portalTab === 'submit' ? '#312e81' : '#e0e7ff',
              fontSize: '12.5px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <PlusCircle size={15} />
            <span>Write New Test / Fix</span>
          </button>
        </div>
      </div>

      {/* Action Toast */}
      {actionToast && (
        <div style={{
          margin: '12px 16px 0',
          padding: '10px 14px',
          borderRadius: '12px',
          backgroundColor: '#eef2ff',
          border: '1px solid #c7d2fe',
          color: '#312e81',
          fontSize: '12px',
          fontWeight: 800,
        }}>
          {actionToast}
        </div>
      )}

      {/* ── TAB 1: TESTING HISTORY, AI UNDERSTANDING, RESULT & SCREEN LINKS ── */}
      {portalTab === 'history' && (
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Search & Status Filters */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Search size={15} color="#6366f1" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fixes, screen name, Hindi/English words..."
              style={{ border: 'none', outline: 'none', width: '100%', fontSize: '12.5px', fontWeight: 600, color: '#0f172a' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
            {[
              { id: 'all', label: `All (${tickets.length})` },
              { id: 'pending', label: `⏳ Pending (${pendingCount})` },
              { id: 'resolved', label: `✅ Complete (${resolvedCount})` },
              { id: 'verified', label: `👍 QA Verified (${verifiedCount})` },
            ].map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  style={{
                    whiteSpace: 'nowrap',
                    padding: '6px 12px',
                    borderRadius: '99px',
                    border: active ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                    backgroundColor: active ? '#4f46e5' : '#ffffff',
                    color: active ? '#ffffff' : '#334155',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '28px', color: '#64748b', fontSize: '13px', fontWeight: 700 }}>
              Loading QA ticket history & AI updates...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div style={{ background: '#ffffff', borderRadius: '16px', padding: '28px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>No QA items match this filter</div>
              <button
                type="button"
                onClick={() => setPortalTab('submit')}
                style={{ marginTop: '10px', background: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '8px 14px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
              >
                + Write New Test Case
              </button>
            </div>
          ) : (
            filteredTickets.map((item) => {
              const isResolved = item.status === 'resolved' || item.status === 'closed';
              const targetRoute = (item.route || '/').startsWith('/') ? item.route || '/' : `/${item.route}`;
              const fullVerifyUrl = item.screenUrl || `${STAGING_BASE}${targetRoute}`;
              const understandingText =
                item.aiUnderstanding ||
                (isResolved
                  ? `AI reviewed ${item.screenName || 'this screen'} (${targetRoute}) for ${item.userRole || 'customer'} flow and verified your reported requirement.`
                  : 'Queued for AI Auto-Watcher — will inspect your test description & update AI understanding here automatically.');
              const resultText =
                item.aiResultSummary ||
                item.aiResolutionNotes ||
                (isResolved ? 'Completed, linted, and deployed to live staging.' : 'Waiting in Auto-Watcher queue (runs every 5 mins).');

              return (
                <div
                  key={item._id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '18px',
                    border: isResolved ? '1.5px solid #a7f3d0' : '1.5px solid #fde68a',
                    padding: '14px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {/* Ticket Meta Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: 900,
                          padding: '2px 8px',
                          borderRadius: '99px',
                          backgroundColor: isResolved ? '#ecfdf5' : '#fffbeb',
                          color: isResolved ? '#059669' : '#b45309',
                        }}>
                          {isResolved ? '✅ COMPLETE & FIXED' : '⏳ PENDING AI FIX'}
                        </span>
                        <span style={{ fontSize: '10px', fontWeight: 800, color: '#4338ca', background: '#eef2ff', padding: '2px 7px', borderRadius: '6px' }}>
                          {item.screenName || 'Screen'} • {targetRoute}
                        </span>
                        {item.testerVerified === 'verified' && (
                          <span style={{ fontSize: '10px', fontWeight: 900, color: '#0369a1', background: '#e0f2fe', padding: '2px 7px', borderRadius: '6px' }}>
                            👍 QA Verified
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a', marginTop: '5px' }}>
                        {item.title || 'QA Test Case'}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px' }}>
                        By {item.testerName || item.metadata?.userName || 'QA Tester'} • {new Date(item.resolvedAt || item.createdAt || Date.now()).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Tester's Exact Submission */}
                  <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '11px', padding: '9px 11px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 900, color: '#475569', textTransform: 'uppercase', marginBottom: '3px' }}>
                      📝 Tester Request / Requirement
                    </div>
                    <div style={{ fontSize: '12px', color: '#1e293b', lineHeight: 1.45 }}>
                      {item.description}
                    </div>
                  </div>

                  {/* What AI Understood Box (So QA confirms AI understood properly!) */}
                  <div style={{ backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '11px', padding: '9px 11px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: 900, color: '#3730a3', textTransform: 'uppercase', marginBottom: '3px' }}>
                      <Brain size={12} />
                      <span>What AI Understood (Verify Intent)</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#1e1b4b', lineHeight: 1.45, fontWeight: 600 }}>
                      {understandingText}
                    </div>
                  </div>

                  {/* Result & Changes Summary Box */}
                  <div style={{
                    backgroundColor: isResolved ? '#ecfdf5' : '#fffbeb',
                    border: isResolved ? '1px solid #a7f3d0' : '1px solid #fde68a',
                    borderRadius: '11px',
                    padding: '9px 11px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: 900, color: isResolved ? '#065f46' : '#92400e', textTransform: 'uppercase', marginBottom: '3px' }}>
                      <Wrench size={12} />
                      <span>Fix Summary & Result</span>
                    </div>
                    <div style={{ fontSize: '12px', color: isResolved ? '#064e3b' : '#78350f', lineHeight: 1.45, fontWeight: 600 }}>
                      {resultText}
                    </div>
                    {Array.isArray(item.filesModified) && item.filesModified.length > 0 && (
                      <div style={{ marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                        <FileCode2 size={11} color="#047857" />
                        {item.filesModified.map((f, idx) => (
                          <span key={idx} style={{ fontSize: '10px', fontFamily: 'monospace', background: '#ffffff', border: '1px solid #a7f3d0', color: '#065f46', padding: '1px 6px', borderRadius: '5px' }}>
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Direct Screen Verification Link + Email Status + QA Confirm Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => navigate(targetRoute)}
                        style={{
                          backgroundColor: '#4f46e5',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '10px',
                          padding: '7px 12px',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <ExternalLink size={13} />
                        <span>Open Screen ({targetRoute})</span>
                      </button>

                      <a
                        href={fullVerifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: '#f1f5f9',
                          color: '#334155',
                          textDecoration: 'none',
                          borderRadius: '10px',
                          padding: '7px 10px',
                          fontSize: '11px',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <span>Staging Link ↗</span>
                      </a>
                    </div>

                    {isResolved && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleTesterVerification(item, 'verified')}
                          style={{
                            backgroundColor: item.testerVerified === 'verified' ? '#059669' : '#ecfdf5',
                            color: item.testerVerified === 'verified' ? '#ffffff' : '#059669',
                            border: '1px solid #a7f3d0',
                            borderRadius: '9px',
                            padding: '6px 10px',
                            fontSize: '11px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <ThumbsUp size={12} />
                          <span>Verified</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTesterVerification(item, 'reopened')}
                          style={{
                            backgroundColor: '#fff1f2',
                            color: '#be123c',
                            border: '1px solid #fecdd3',
                            borderRadius: '9px',
                            padding: '6px 10px',
                            fontSize: '11px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <RotateCcw size={12} />
                          <span>Re-check</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {item.emailNotifiedAt && (
                    <div style={{ fontSize: '10px', color: '#047857', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={11} />
                      <span>Completion report emailed to support@nightbusjourney.com {item.testerEmail && item.testerEmail !== 'support@nightbusjourney.com' ? `& ${item.testerEmail}` : ''}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── TAB 2: WRITE NEW TEST CASE / REQUIREMENT FOR AI AUTO-WATCHER ── */}
      {portalTab === 'submit' && (
        <div style={{ padding: '16px' }}>
          <form
            onSubmit={handleSubmitNewTest}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              border: '1.5px solid #c7d2fe',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '13px',
              boxShadow: '0 6px 20px rgba(79, 70, 229, 0.08)',
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
                Submit Test Scenario / Feature or Bug
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '11.5px', color: '#64748b', lineHeight: 1.45 }}>
                Write how you want a feature tested or fixed (Hindi, Hinglish, or English). When complete, you get updates here AND via email at <strong>support@nightbusjourney.com</strong> with the direct screen link.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Tester Name
                </label>
                <input
                  type="text"
                  value={testerName}
                  onChange={(e) => setTesterName(e.target.value)}
                  placeholder="QA Tester Name"
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Notify Email (Owner + Tester)
                </label>
                <input
                  type="email"
                  value={testerEmail}
                  onChange={(e) => setTesterEmail(e.target.value)}
                  placeholder="support@nightbusjourney.com"
                  style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                Target Screen / Page
              </label>
              <select
                value={selectedTargetRoute}
                onChange={(e) => setSelectedTargetRoute(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', fontWeight: 700 }}
              >
                {TARGET_SCREEN_OPTIONS.map((opt) => (
                  <option key={opt.route} value={opt.route}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                Or Custom Route Path (optional)
              </label>
              <input
                type="text"
                value={customRoute}
                onChange={(e) => setCustomRoute(e.target.value)}
                placeholder="e.g. /results or /live-tracking/NB123"
                style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Type
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', fontWeight: 700 }}
                >
                  <option value="feature">✨ New Test / Feature</option>
                  <option value="bug">🐛 Bug / Broken Flow</option>
                  <option value="improvement">⚡ Improvement</option>
                  <option value="ui_ux">🎨 UI / Theme Design</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Severity / Priority
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', fontWeight: 700 }}
                >
                  <option value="critical">🚨 Critical</option>
                  <option value="high">🔴 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                Short Title (optional)
              </label>
              <input
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                placeholder="e.g. Check Yatra wallet refund after partial cancel"
                style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', border: '1.5px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', display: 'block', marginBottom: '4px' }}>
                Write Your Test Steps / Desired Result *
              </label>
              <textarea
                rows={5}
                required
                value={testDescription}
                onChange={(e) => setTestDescription(e.target.value)}
                placeholder="Explain step-by-step how you want to test this, what is wrong, or what change you want AI to build and verify..."
                style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1.5px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit', boxSizing: 'border-box', lineHeight: 1.45 }}
              />
            </div>

            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '10px 12px', fontSize: '11.5px', color: '#065f46', fontWeight: 600 }}>
              📩 Automatic notifications on completion: updates appear live in <strong>Fix History</strong> + completion email with Screen Verification Link is sent to <strong>support@nightbusjourney.com</strong>{testerEmail && testerEmail !== 'support@nightbusjourney.com' ? ` & ${testerEmail}` : ''}.
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '13px',
                fontSize: '14px',
                fontWeight: 900,
                cursor: submitting ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 6px 16px rgba(79, 70, 229, 0.3)',
              }}
            >
              <Send size={16} />
              <span>{submitting ? 'Submitting to AI Queue...' : 'Send Test / Requirement to AI'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default QaTestingPortalScreen;
