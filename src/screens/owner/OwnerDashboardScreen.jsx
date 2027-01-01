// ==================== src/screens/owner/OwnerDashboardScreen.jsx (100% AUTHENTIC MOBILE APP REPLICA) ====================
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import { getOwnerDashboard } from '../../services/ownerService';
import {
  getAdminPolicyBundles,
  saveAdminPolicyBundles,
} from '../../utils/cancellationPolicies';
import { PolicyDetailsModal } from '../../components/CancellationPolicyCard';
import { NightBusHighwayStrip } from '../../components/BusRoadAnimation';
import OwnerCrewOperationsHub from '../../components/OwnerCrewOperationsHub';
import {
  saveAdminBusDecision,
  loadAdminBusDecisions,
  formatSlaRemaining,
} from '../../utils/fleetComplianceStore';
import {
  loadCustomerRatings,
  loadAdminMarketplaceDeals,
  loadAdminFoodVendorTelemetry,
} from '../../utils/adminFeedbackStore';
import {
  getPrivacyPolicy,
  savePrivacyPolicy,
  loadSosAlerts,
  updateSosAlertStatus,
  loadTollLedger,
  addFastagTollExpense,
  loadWhatsappPrefs,
  saveWhatsappPrefs,
  loadCrewProfiles,
  creditStaffWalletOrBhatta,
  updateCrewProfile,
} from '../../utils/operationsComplianceStore';
import { 
  Bus, 
  Wallet, 
  Users, 
  MapPin, 
  Calendar, 
  Plus, 
  ArrowRight, 
  TrendingUp, 
  Radio, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Layers, 
  Compass, 
  DollarSign,
  ChevronRight,
  ShieldCheck,
  Bell,
  Building2,
  XCircle,
  Search,
  Eye,
  Trash2,
  Settings,
  X
} from 'lucide-react';

const SEEDED_COMPANIES_BUSES = [
  { _id: 'adm_b1', companyName: 'Royal Star Fleet Logistics', ownerName: 'Rajesh Verma', busName: 'Night Bus Royal Star', chassisNumber: 'MP-04-NB-1122', busType: 'AC Sleeper 2+1', totalSeats: 36, route: 'Bhopal ➔ Indore', status: 'On Route' },
  { _id: 'adm_b2', companyName: 'Verma Intercity Transways', ownerName: 'Sunita Verma', busName: 'Night Bus Gold Line', chassisNumber: 'MP-09-NB-5544', busType: 'Multi-Axle Volvo Sleeper', totalSeats: 40, route: 'Indore ➔ Ujjain', status: 'Boarding' },
  { _id: 'adm_b3', companyName: 'Madhya Bharat Syndicate', ownerName: 'Amit Patel', busName: 'Night Bus Express Cruiser', chassisNumber: 'MP-20-NB-7788', busType: 'Push-Back AC Sleeper', totalSeats: 36, route: 'Jabalpur ➔ Katni', status: 'Scheduled' },
  { _id: 'adm_b4', companyName: 'Nayak Night Bus Travels', ownerName: 'Nayak Operators', busName: 'Nayak Night Bus 40 Seater', chassisNumber: 'MP-21-NB-4040', busType: 'Multi-Axle Volvo Sleeper', totalSeats: 40, route: 'Katni ➔ Bhopal', status: 'On Route' },
];

const SEEDED_PAYOUT_REQUESTS = [
  { _id: 'pay_req_01', ownerName: 'Rajesh Verma', companyName: 'Royal Star Fleet Logistics', amount: 5430, bankDetails: 'UPI: rajesh.fleet@okicici', status: 'pending', createdAt: new Date().toISOString() },
  { _id: 'pay_req_02', ownerName: 'Sunita Verma', companyName: 'Verma Intercity Transways', amount: 12800, bankDetails: 'HDFC A/C •••• 4419', status: 'pending', createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
  { _id: 'pay_req_03', ownerName: 'Amit Patel', companyName: 'Madhya Bharat Syndicate', amount: 8950, bankDetails: 'SBI A/C •••• 8821', status: 'paid', createdAt: new Date(Date.now() - 86400000).toISOString() },
];

const OWNER_SAFETY_SLIDES = {
  en: [
    { badge: 'TIMELY INSURANCE • ZERO RISK', title: 'Keep Coach Insurance Renewed On Time', desc: 'Active comprehensive insurance protects every pilgrim, driver, and your fleet business 24×7 without highway halts or legal trouble.', gradient: 'linear-gradient(135deg, #065f46 0%, #059669 100%)' },
    { badge: 'PERMIT & FITNESS VERIFIED', title: 'Carry Valid Permits & Fitness Certificates', desc: 'Complete RTO documents and valid All-India/State permits ensure zero checkpost delays and earn honest long-term trust.', gradient: 'linear-gradient(135deg, #1e3a8a 0%, #4338ca 100%)' },
    { badge: 'CLEAN & DUST-FREE COACHES', title: 'Fresh Linen, Sanitized Berths & Clean Floors', desc: 'Passengers remember a spotless, dust-free coach—cleanliness boosts 5-star ratings and repeat family bookings.', gradient: 'linear-gradient(135deg, #9a3412 0%, #ea580c 100%)' },
    { badge: 'HONEST SERVICE & RESPECT', title: 'Earn Ethically, Serve Passengers Like Family', desc: 'Transparent fares, polite staff, and zero shortcuts bring sustained blessings, higher occupancy, and proud reputation.', gradient: 'linear-gradient(135deg, #581c87 0%, #9333ea 100%)' },
  ],
  hi: [
    { badge: 'समय पर बीमा • सुरक्षित सफ़र', title: 'बस का बीमा हमेशा समय से रिन्यू करवाएं', desc: 'सक्रिय बीमा हर यात्री, ड्राइवर और आपके व्यवसाय की सुरक्षा करता है ताकि सफ़र में किसी भी यात्री को परेशानी न हो।', gradient: 'linear-gradient(135deg, #065f46 0%, #059669 100%)' },
    { badge: 'परमिट व फिटनेस प्रमाणित', title: 'वैध परमिट और फिटनेस कागज़ साथ रखें', desc: 'पूर्ण दस्तावेज़ और वैध परमिट होने से रास्ते में कोई रुकावट नहीं आती और ईमानदार व्यापार बढ़ता है।', gradient: 'linear-gradient(135deg, #1e3a8a 0%, #4338ca 100%)' },
    { badge: 'साफ़-सुथरी और धूल-मुक्त बस', title: 'बस को हमेशा नीट-एंड-क्लीन और स्वच्छ रखें', desc: 'धूल-रहित साफ़ सीटें और ताज़ा माहौल यात्रियों को खुश करता है और आपकी 5-स्टार रेटिंग बढ़ाता है।', gradient: 'linear-gradient(135deg, #9a3412 0%, #ea580c 100%)' },
    { badge: 'ईमानदार कमाई • उत्तम सेवा', title: 'ईमानदारी से कमाएं और यात्रियों को श्रेष्ठ सेवा दें', desc: 'सही बर्ताव और सुरक्षित सफ़र से यात्री बार-बार आपकी ही बस चुनते हैं।', gradient: 'linear-gradient(135deg, #581c87 0%, #9333ea 100%)' },
  ],
  bho: [
    { badge: 'समय पर बीमा • पूरा सुरक्षा', title: 'बस के बीमा हमेशा समय से करा के रखीं', desc: 'सही बीमा से हर यात्री, ड्राइवर आ राउर कारोबार सुरक्षित रहेला आ सफ़र में कवनो परेशानी ना होखेला।', gradient: 'linear-gradient(135deg, #065f46 0%, #059669 100%)' },
    { badge: 'परमिट आ फिटनेस तैयार रखीं', title: 'परमिट आ फिटनेस कागज़ हमेशा पक्का रखीं', desc: 'सही कागज़ रहे से रास्ता में कवनो दिक्कत ना आवेला आ ईमानदार कमाई बढ़ेला।', gradient: 'linear-gradient(135deg, #1e3a8a 0%, #4338ca 100%)' },
    { badge: 'साफ़-सुथरा आ चकाचक बस', title: 'बस के धूल-गंदगी से बचा के साफ़ रखीं', desc: 'साफ़ बर्थ आ ताज़ा माहौल से यात्री खुश होके दोबारा राउर बस में सफ़र करेलन।', gradient: 'linear-gradient(135deg, #9a3412 0%, #ea580c 100%)' },
  ],
};

const OwnerDashboardScreen = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage, supportedLanguages } = useLanguage();
  const { user, activeRole } = useSelector((state) => state.auth);
  const [ownerSlideIdx, setOwnerSlideIdx] = useState(0);
  const reduxBookings = useSelector((state) => state.booking.bookings) || [];
  const isAdmin = activeRole === 'admin' || user?.role === 'admin';

  // Admin Oversight State
  const [adminTab, setAdminTab] = useState('companies'); // 'companies' | 'bus_approvals' | 'market_ops' | 'payouts' | 'policies' | 'complaints'
  const [privacyPolicy, setPrivacyPolicy] = useState(() => getPrivacyPolicy());
  const [adminQaTickets, setAdminQaTickets] = useState([]);
  const [complaintFilter, setComplaintFilter] = useState('all'); // 'all' | 'pending' | 'resolved'
  const [ownerSosAlerts, setOwnerSosAlerts] = useState(() => loadSosAlerts());
  const [tollLedger, setTollLedger] = useState(() => loadTollLedger());
  const [newTollForm, setNewTollForm] = useState({ busNumber: 'MP-04-NB-1122', fastagId: 'FASTAG-NB-441122', plazaName: '', amount: '' });
  const [whatsappPrefs, setWhatsappPrefs] = useState(() => loadWhatsappPrefs());
  const [crewSettlementList, setCrewSettlementList] = useState(() => loadCrewProfiles());
  const [ownerOpsNotice, setOwnerOpsNotice] = useState('');
  const [busApprovalFilter, setBusApprovalFilter] = useState('pending_approval'); // 'all' | 'pending_approval' | 'approved' | 'rejected'
  const [rejectingBus, setRejectingBus] = useState(null);
  const [busRejectReason, setBusRejectReason] = useState('RC / Chassis / Insurance document clarity check required');
  const [fleetFilter, setFleetFilter] = useState('all'); // 'all' | 'on_duty' | 'depot'
  const [payoutFilter, setPayoutFilter] = useState('all'); // 'all' | 'pending' | 'paid' | 'cancelled'
  const [rejectingPayout, setRejectingPayout] = useState(null);
  const [rejectReason, setRejectReason] = useState('Settlement verification / audit hold');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminToast, setAdminToast] = useState('');
  const [allCompanyBuses, setAllCompanyBuses] = useState(SEEDED_COMPANIES_BUSES);
  const [adminMarketplaceDeals, setAdminMarketplaceDeals] = useState(() => loadAdminMarketplaceDeals());
  const [adminFoodTelemetry, setAdminFoodTelemetry] = useState(() => loadAdminFoodVendorTelemetry());
  const [customerRatings, setCustomerRatings] = useState(() => loadCustomerRatings());
  const [marketDealFilter, setMarketDealFilter] = useState('all'); // 'all' | 'cash' | 'online'
  const [payoutRequests, setPayoutRequests] = useState(() => {
    try {
      const savedDecisions = JSON.parse(localStorage.getItem('nightbus_admin_payout_decisions') || '{}');
      return SEEDED_PAYOUT_REQUESTS.map((p) => (savedDecisions[p._id] ? { ...p, ...savedDecisions[p._id] } : p));
    } catch {
      return SEEDED_PAYOUT_REQUESTS;
    }
  });
  const [adminPolicies, setAdminPolicies] = useState(() => getAdminPolicyBundles());
  const [ownerCompanyName, setOwnerCompanyName] = useState(() => {
    try {
      return localStorage.getItem('nightbus_owner_company_name') || user?.companyName || '';
    } catch {
      return '';
    }
  });
  const [companyDraft, setCompanyDraft] = useState('');
  const [showFleetSettingsModal, setShowFleetSettingsModal] = useState(false);
  const [previewPolicy, setPreviewPolicy] = useState(null);
  const [showCreatePolicy, setShowCreatePolicy] = useState(false);
  const [newPolicyForm, setNewPolicyForm] = useState({
    name: '',
    badge: 'Admin Preset',
    summary: '',
    slabs: [
      { minHours: 24, maxHours: '', label: 'More than 24 hrs before departure', refundPercent: 90, note: '10% nominal fee' },
      { minHours: 6, maxHours: 24, label: '6 to 24 hrs before departure', refundPercent: 60, note: '40% cancellation fee' },
      { minHours: 0, maxHours: 6, label: 'Under 6 hrs before departure', refundPercent: 0, note: 'Non-refundable' },
    ],
    termsText: 'Instant automated wallet refund within 2 hours.\nFree boarding point update up to 2 hours before departure.\n100% full refund if coach is cancelled by operator.',
  });

  const handleTogglePolicyActive = (policyId) => {
    setAdminPolicies((prev) => {
      const next = prev.map((p) => (p.id === policyId ? { ...p, isActive: p.isActive === false } : p));
      saveAdminPolicyBundles(next);
      return next;
    });
    setAdminToast('✅ Policy bundle status updated for Bus Owners!');
    setTimeout(() => setAdminToast(''), 3000);
  };

  const handleCreateAdminPolicy = (e) => {
    e.preventDefault();
    if (!newPolicyForm.name.trim()) return;
    const bundle = {
      id: 'pol_' + Date.now(),
      name: newPolicyForm.name.trim(),
      badge: newPolicyForm.badge.trim() || 'Admin Preset',
      accentColor: '#4f46e5',
      summary: newPolicyForm.summary.trim() || 'Admin-verified multi-slab cancellation policy bundle.',
      isActive: true,
      createdBy: user?.name || 'Admin',
      slabs: newPolicyForm.slabs
        .filter((s) => s.label.trim())
        .map((s) => ({
          minHours: Number(s.minHours) || 0,
          maxHours: s.maxHours === '' || s.maxHours === null ? null : Number(s.maxHours),
          label: s.label.trim(),
          refundPercent: Math.max(0, Math.min(100, Number(s.refundPercent) || 0)),
          note: s.note.trim(),
        })),
      terms: newPolicyForm.termsText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    const next = [bundle, ...adminPolicies];
    setAdminPolicies(next);
    saveAdminPolicyBundles(next);
    setShowCreatePolicy(false);
    setNewPolicyForm({
      name: '',
      badge: 'Admin Preset',
      summary: '',
      slabs: [
        { minHours: 24, maxHours: '', label: 'More than 24 hrs before departure', refundPercent: 90, note: '10% nominal fee' },
        { minHours: 6, maxHours: 24, label: '6 to 24 hrs before departure', refundPercent: 60, note: '40% cancellation fee' },
        { minHours: 0, maxHours: 6, label: 'Under 6 hrs before departure', refundPercent: 0, note: 'Non-refundable' },
      ],
      termsText: 'Instant automated wallet refund within 2 hours.\nFree boarding point update up to 2 hours before departure.\n100% full refund if coach is cancelled by operator.',
    });
    setAdminToast(`🎉 Preset policy "${bundle.name}" published for Bus Owners!`);
    setTimeout(() => setAdminToast(''), 3500);
  };

  useEffect(() => {
    if (!isAdmin) return;

    // 1. Load all companies & buses (API + owner localStorage + seeded)
    const loadAdminData = async () => {
      let localBuses = [];
      try {
        const raw = localStorage.getItem('nightbus_owner_buses');
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          localBuses = parsed.map((b) => ({
            _id: b._id,
            companyName: b.companyName || b.busName || 'Registered Fleet Partner',
            ownerName: b.ownerName || 'Bus Owner',
            busName: b.busName || 'Night Bus Coach',
            chassisNumber: b.chassisNumber || 'MP-04-NB-0000',
            registrationNumber: b.registrationNumber || b.chassisNumber || 'MP-04-NB-0000',
            vinChassisNumber: b.vinChassisNumber || '',
            insuranceNumber: b.insuranceNumber || b.insurancePolicyNumber || 'PENDING',
            permitNumber: b.permitNumber || '',
            fitnessNumber: b.fitnessNumber || '',
            rcPhoto: b.rcPhoto || '',
            insurancePhoto: b.insurancePhoto || '',
            fitnessPhoto: b.fitnessPhoto || '',
            permitPhoto: b.permitPhoto || '',
            crewRoster: b.crewRoster || null,
            layoutPreset: b.layoutPreset || '',
            verificationStatus: b.verificationStatus || (b.isNewlyCreated ? 'pending_approval' : 'approved'),
            verificationSlaHours: b.verificationSlaHours || 48,
            verificationSubmittedAt: b.verificationSubmittedAt || b.createdAt || new Date().toISOString(),
            rejectionReason: b.rejectionReason || '',
            busType: b.busType || 'AC Sleeper 2+1',
            totalSeats: Number(b.totalSeats) || 36,
            route: b.corridors?.[0]?.name || 'Intercity Corridor',
            status: b.verificationStatus === 'pending_approval' ? 'Pending Verification' : b.isActive === false ? 'In Depot' : 'Active',
          }));
        }
      } catch {}

      let remoteBuses = [];
      try {
        const res = await api.get('/admin/buses');
        const list = res?.buses || res?.data?.buses || [];
        if (Array.isArray(list)) {
          remoteBuses = list.map((b) => ({
            _id: b._id,
            companyName: b.companyName || b.ownerId?.companyName || b.ownerId?.name || b.operatorName || b.busName || 'Fleet Company',
            ownerName: b.ownerId?.name || 'Verified Owner',
            busName: b.busName || b.operatorName || 'Coach',
            chassisNumber: b.chassisNumber || b.registrationNumber || 'MP-NB',
            registrationNumber: b.registrationNumber || b.chassisNumber || 'MP-NB',
            vinChassisNumber: b.vinChassisNumber || b.chassisNumber || '',
            insuranceNumber: b.insurancePolicyNumber || b.insuranceNumber || 'PENDING',
            permitNumber: b.permitNumber || '',
            fitnessNumber: b.fitnessNumber || '',
            crewRoster: b.crewRoster || null,
            layoutPreset: b.layoutPreset || '',
            verificationStatus: b.verificationStatus || 'approved',
            verificationSlaHours: b.verificationSlaHours || 48,
            verificationSubmittedAt: b.verificationSubmittedAt || b.createdAt,
            rejectionReason: b.rejectionReason || '',
            busType: b.busType || 'Sleeper',
            totalSeats: Number(b.totalSeats) || 36,
            route: 'Active Route',
            status: b.verificationStatus === 'pending_approval' ? 'Pending Verification' : b.isActive === false ? 'In Depot' : 'On Route',
          }));
        }
      } catch {}

      const busDecisions = loadAdminBusDecisions();
      const seen = new Set();
      const mergedBuses = [...remoteBuses, ...localBuses, ...SEEDED_COMPANIES_BUSES]
        .filter((b) => {
          const k = (b.chassisNumber || b._id || '').toUpperCase();
          if (!k || seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .map((b) => {
          const d = busDecisions[String(b._id)];
          if (!d) return b;
          return {
            ...b,
            verificationStatus: d.verificationStatus,
            rejectionReason: d.rejectionReason || b.rejectionReason,
            status: d.verificationStatus === 'approved' ? 'Active' : d.verificationStatus === 'rejected' ? 'Rejected' : 'Pending Verification',
          };
        });
      setAllCompanyBuses(mergedBuses);

      // 2. Load withdrawal payout requests
      let localPayouts = [];
      try {
        const rawP = localStorage.getItem('nightbus_local_payouts');
        const parsedP = rawP ? JSON.parse(rawP) : [];
        if (Array.isArray(parsedP)) {
          localPayouts = parsedP.map((p) => ({
            ...p,
            ownerName: p.ownerName || 'Rajesh Verma',
            companyName: p.companyName || 'Owner Fleet Payout',
          }));
        }
      } catch {}

      let remotePayouts = [];
      try {
        const pRes = await api.get('/admin/settlements/all');
        const sList = pRes?.settlements || pRes?.data?.settlements || [];
        if (Array.isArray(sList)) {
          remotePayouts = sList.map((s) => ({
            _id: s._id,
            ownerName: s.ownerId?.name || 'Bus Owner',
            companyName: s.ownerId?.companyName || s.ownerId?.phone || 'Fleet Operator',
            amount: Number(s.amount) || 0,
            bankDetails: s.bankDetails || s.upiId || 'Bank Transfer',
            status: s.status || 'pending',
            createdAt: s.createdAt,
          }));
        }
      } catch {}

      let savedDecisions = {};
      try {
        savedDecisions = JSON.parse(localStorage.getItem('nightbus_admin_payout_decisions') || '{}') || {};
      } catch {}

      const seenP = new Set();
      const mergedPayouts = [...localPayouts, ...remotePayouts, ...SEEDED_PAYOUT_REQUESTS]
        .filter((p) => {
          const k = p._id || p.id;
          if (!k || seenP.has(k)) return false;
          seenP.add(k);
          return true;
        })
        .map((p) => (savedDecisions[p._id] ? { ...p, ...savedDecisions[p._id] } : p));
      setPayoutRequests(mergedPayouts);

      try {
        const qaRes = await api.get('/qa-feedback?limit=20');
        const rows = qaRes?.data || [];
        if (Array.isArray(rows)) setAdminQaTickets(rows);
      } catch {}
    };

    loadAdminData();
    setAdminMarketplaceDeals(loadAdminMarketplaceDeals());
    setAdminFoodTelemetry(loadAdminFoodVendorTelemetry());
    setCustomerRatings(loadCustomerRatings());
  }, [isAdmin]);

  const handleAdminBusDecision = async (busItem, decision, reason = '') => {
    const nextStatus = decision === 'approve' ? 'approved' : 'rejected';
    try {
      await api.patch(`/admin/buses/${busItem._id}/verify`, {
        decision: decision === 'approve' ? 'approve' : 'reject',
        reason,
      });
    } catch {}
    saveAdminBusDecision(busItem._id, nextStatus, reason);
    setAllCompanyBuses((prev) =>
      prev.map((b) =>
        String(b._id) === String(busItem._id)
          ? {
              ...b,
              verificationStatus: nextStatus,
              rejectionReason: decision === 'reject' ? reason : '',
              status: decision === 'approve' ? 'Active' : 'Rejected',
            }
          : b
      )
    );
    setRejectingBus(null);
    setAdminToast(
      decision === 'approve'
        ? `✅ ${busItem.busName} (${busItem.registrationNumber || busItem.chassisNumber}) verified & activated live!`
        : `❌ ${busItem.busName} document verification rejected: ${reason}`
    );
    setTimeout(() => setAdminToast(''), 4000);
  };

  const handleAdminPayoutDecision = async (payoutId, decision, note = '') => {
    const targetStatus = decision === 'approve' ? 'paid' : 'cancelled';
    const finalNote =
      note.trim() ||
      (decision === 'approve' ? 'Approved & Authorized by Admin' : 'Rejected by Admin Oversight');
    try {
      await api.patch(`/admin/settlements/${payoutId}/status`, {
        status: targetStatus,
        transactionId: decision === 'approve' ? `TXN_${Date.now()}` : undefined,
        notes: finalNote,
      });
    } catch {}

    try {
      const prevDec = JSON.parse(localStorage.getItem('nightbus_admin_payout_decisions') || '{}') || {};
      prevDec[payoutId] = {
        status: targetStatus,
        rejectionReason: decision === 'reject' ? finalNote : undefined,
        paidAt: new Date().toISOString(),
      };
      localStorage.setItem('nightbus_admin_payout_decisions', JSON.stringify(prevDec));
    } catch {}

    setPayoutRequests((prev) => {
      const next = prev.map((p) =>
        p._id === payoutId
          ? {
              ...p,
              status: targetStatus,
              rejectionReason: decision === 'reject' ? finalNote : undefined,
              paidAt: new Date().toISOString(),
            }
          : p
      );
      try {
        const raw = localStorage.getItem('nightbus_local_payouts');
        const local = raw ? JSON.parse(raw) : [];
        if (Array.isArray(local)) {
          localStorage.setItem(
            'nightbus_local_payouts',
            JSON.stringify(
              local.map((p) =>
                p._id === payoutId
                  ? { ...p, status: targetStatus, rejectionReason: decision === 'reject' ? finalNote : undefined }
                  : p
              )
            )
          );
        }
      } catch {}
      return next;
    });

    setRejectingPayout(null);
    setAdminToast(
      decision === 'approve'
        ? '✅ Withdrawal payout approved & released to bus owner!'
        : `❌ Withdrawal rejected: ${finalNote}`
    );
    setTimeout(() => setAdminToast(''), 3500);
  };

  const companiesGrouped = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    const filtered = allCompanyBuses.filter((b) => {
      const matchesQ =
        !q ||
        b.companyName?.toLowerCase().includes(q) ||
        b.ownerName?.toLowerCase().includes(q) ||
        b.busName?.toLowerCase().includes(q) ||
        b.chassisNumber?.toLowerCase().includes(q);
      if (!matchesQ) return false;
      const isDepot = b.status === 'In Depot';
      if (fleetFilter === 'on_duty') return !isDepot;
      if (fleetFilter === 'depot') return isDepot;
      return true;
    });
    const map = {};
    filtered.forEach((b) => {
      const comp = b.companyName || 'Independent Operator';
      if (!map[comp]) map[comp] = { companyName: comp, ownerName: b.ownerName, buses: [], totalSeats: 0 };
      map[comp].buses.push(b);
      map[comp].totalSeats += Number(b.totalSeats) || 36;
    });
    return Object.values(map);
  }, [allCompanyBuses, adminSearch, fleetFilter]);

  const localTripBookings = reduxBookings.filter((b) => b && !b.isYatra && b.status !== 'cancelled');
  const localTripRevenue = localTripBookings.reduce(
    (sum, b) => sum + Number(b.amount || b.totalAmount || 0),
    0
  );
  const localBerthsCount = localTripBookings.reduce(
    (sum, b) => sum + (Array.isArray(b.seats) && b.seats.length > 0 ? b.seats.length : 1),
    0
  );

  const [stats, setStats] = useState({
    todayEarnings: 42800,
    monthEarnings: 894500,
    activeBuses: 4,
    totalBuses: 6,
    occupancyRate: '88%',
    todayBookings: 64,
  });

  const displayTodayEarnings = stats.todayEarnings + localTripRevenue;

  if (isAdmin) {
    const pendingCount = payoutRequests.filter((p) => p.status === 'pending').length;
    const totalPendingAmt = payoutRequests
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, backgroundColor: '#f8fafc', minHeight: '100%', paddingBottom: '150px' }}>
        {/* ── Admin Control Header ── */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #7f1d1d 55%, #b91c1c 100%)',
          padding: '18px 18px 22px',
          color: '#ffffff',
          borderBottomLeftRadius: '26px',
          borderBottomRightRadius: '26px',
          boxShadow: '0 6px 20px rgba(185, 28, 28, 0.25)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <div style={{ fontSize: '10.5px', color: '#fecaca', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                Platform Admin Oversight
              </div>
              <div style={{ fontSize: '20px', fontWeight: 900, marginTop: '2px' }}>
                {user?.name || 'System Admin'} 🛡️
              </div>
            </div>
            <span style={{
              backgroundColor: 'rgba(255,255,255,0.18)',
              padding: '5px 10px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              <ShieldCheck size={13} />
              <span>Admin Active</span>
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px' }}>
            <div style={{ background: 'rgba(255,255,255,0.14)', borderRadius: '12px', padding: '8px 6px', textAlign: 'center' }}>
              <div style={{ fontSize: '9.5px', color: '#fecaca', fontWeight: 700 }}>OWNERS</div>
              <div style={{ fontSize: '17px', fontWeight: 900 }}>
                {new Set(allCompanyBuses.map((b) => b.companyName || b.ownerName)).size}
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.14)', borderRadius: '12px', padding: '8px 6px', textAlign: 'center' }}>
              <div style={{ fontSize: '9.5px', color: '#fecaca', fontWeight: 700 }}>ALL BUSES</div>
              <div style={{ fontSize: '17px', fontWeight: 900 }}>{allCompanyBuses.length}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.14)', borderRadius: '12px', padding: '8px 6px', textAlign: 'center' }}>
              <div style={{ fontSize: '9.5px', color: '#bbf7d0', fontWeight: 700 }}>ON DUTY</div>
              <div style={{ fontSize: '17px', fontWeight: 900 }}>
                {allCompanyBuses.filter((b) => b.status !== 'In Depot').length}
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.14)', borderRadius: '12px', padding: '8px 6px', textAlign: 'center' }}>
              <div style={{ fontSize: '9.5px', color: '#fef08a', fontWeight: 700 }}>PAYOUTS</div>
              <div style={{ fontSize: '17px', fontWeight: 900 }}>{pendingCount}</div>
            </div>
          </div>
        </div>

        {adminToast && (
          <div style={{
            margin: '12px 16px 0',
            padding: '10px 14px',
            borderRadius: '12px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '12.5px',
            fontWeight: 800,
          }}>
            {adminToast}
          </div>
        )}

        {/* ── Admin Mode Switcher Tabs ── */}
        <div style={{ padding: '14px 16px 6px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            backgroundColor: '#e2e8f0',
            borderRadius: '14px',
            padding: '4px',
            gap: '4px',
          }}>
            <button
              type="button"
              onClick={() => setAdminTab('companies')}
              style={{
                backgroundColor: adminTab === 'companies' ? '#ffffff' : 'transparent',
                color: adminTab === 'companies' ? '#0f172a' : '#64748b',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 3px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Fleet ({allCompanyBuses.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('bus_approvals')}
              style={{
                backgroundColor: adminTab === 'bus_approvals' ? '#ffffff' : 'transparent',
                color: adminTab === 'bus_approvals' ? '#059669' : '#64748b',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 3px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Verify ({allCompanyBuses.filter((b) => b.verificationStatus === 'pending_approval').length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('market_ops')}
              style={{
                backgroundColor: adminTab === 'market_ops' ? '#ffffff' : 'transparent',
                color: adminTab === 'market_ops' ? '#7c3aed' : '#64748b',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 3px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Market ({adminMarketplaceDeals.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('payouts')}
              style={{
                backgroundColor: adminTab === 'payouts' ? '#ffffff' : 'transparent',
                color: adminTab === 'payouts' ? '#b91c1c' : '#64748b',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 3px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Payouts ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('policies')}
              style={{
                backgroundColor: adminTab === 'policies' ? '#ffffff' : 'transparent',
                color: adminTab === 'policies' ? '#4f46e5' : '#64748b',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 3px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Policies ({adminPolicies.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('complaints')}
              style={{
                backgroundColor: adminTab === 'complaints' ? '#ffffff' : 'transparent',
                color: adminTab === 'complaints' ? '#dc2626' : '#64748b',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 3px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Complaints & QA ({adminQaTickets.length + customerRatings.length})
            </button>
          </div>
        </div>

        {/* ── Tab 1C: Admin Marketplace Deals, Food Vendors & Customer Ratings Oversight ── */}
        {adminTab === 'market_ops' && (
          <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Privacy Notice: Outcomes & Registrations Shown, Private Chats Never Exposed */}
            <div style={{ backgroundColor: '#f5f3ff', border: '1.5px solid #c4b5fd', borderRadius: '14px', padding: '12px 14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 900, color: '#5b21b6', textTransform: 'uppercase' }}>
                🛒 Admin Marketplace, Food Vendor & Rating Oversight
              </div>
              <div style={{ fontSize: '11.5px', color: '#4c1d95', marginTop: '3px', fontWeight: 600 }}>
                Tracks Provider & Customer registrations (Name, Phone, Email), Deal confirmation, Cash/Online/QR payment status, Food kitchen dispatches & Customer 5-Star Ratings (private chats stay encrypted/hidden).
              </div>
            </div>

            {/* Marketplace Cash / Online Deals */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <span style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                  Marketplace Service Deals ({adminMarketplaceDeals.length})
                </span>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'cash', label: '💵 Cash' },
                    { id: 'online', label: '💳 Online/QR' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setMarketDealFilter(f.id)}
                      style={{
                        borderRadius: '99px',
                        padding: '4px 10px',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        border: marketDealFilter === f.id ? '1.5px solid #6d28d9' : '1px solid #cbd5e1',
                        backgroundColor: marketDealFilter === f.id ? '#6d28d9' : '#ffffff',
                        color: marketDealFilter === f.id ? '#ffffff' : '#475569',
                        cursor: 'pointer',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                {adminMarketplaceDeals
                  .filter((d) => {
                    if (marketDealFilter === 'all') return true;
                    if (marketDealFilter === 'cash') return d.paymentMethod === 'cash';
                    return d.paymentMethod !== 'cash';
                  })
                  .map((deal) => (
                    <div
                      key={deal.id}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '14px',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '7px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <div>
                          <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>{deal.serviceName}</div>
                          <div style={{ fontSize: '10.5px', color: '#64748b' }}>{deal.id} • 📍 {deal.location}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#059669' }}>
                            ₹{Number(deal.amount || 0).toLocaleString('en-IN')}
                          </div>
                          <span style={{
                            fontSize: '9.5px',
                            fontWeight: 900,
                            padding: '2px 7px',
                            borderRadius: '99px',
                            backgroundColor: deal.paymentMethod === 'cash' ? '#fef3c7' : '#dcfce7',
                            color: deal.paymentMethod === 'cash' ? '#92400e' : '#065f46',
                          }}>
                            {deal.payoutStatus}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: '#f8fafc', borderRadius: '10px', padding: '8px 10px', fontSize: '11px' }}>
                        <div>
                          <div style={{ fontWeight: 900, color: '#4338ca' }}>PROVIDER REGISTERED</div>
                          <div style={{ fontWeight: 800, color: '#0f172a' }}>{deal.providerBusiness}</div>
                          <div style={{ color: '#475569' }}>{deal.providerName}</div>
                          <div style={{ color: '#64748b' }}>📞 {deal.providerPhone} • ✉️ {deal.providerEmail}</div>
                        </div>
                        <div>
                          <div style={{ fontWeight: 900, color: '#059669' }}>CUSTOMER REGISTERED</div>
                          <div style={{ fontWeight: 800, color: '#0f172a' }}>{deal.customerName}</div>
                          <div style={{ color: '#64748b' }}>📞 {deal.customerPhone} • ✉️ {deal.customerEmail}</div>
                          <div style={{ color: '#7c3aed', fontWeight: 700, marginTop: '2px' }}>📄 {deal.docVerified}</div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Food Vendor Orders & Confirmation Status */}
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a', marginBottom: '8px' }}>
                🍲 Food Vendor Dispatch & Confirmation Log ({adminFoodTelemetry.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {adminFoodTelemetry.map((fv) => (
                  <div
                    key={fv.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #fed7aa',
                      borderRadius: '14px',
                      padding: '11px 12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 900, color: '#9a3412' }}>
                        {fv.vendorName} • ₹{fv.total}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569' }}>
                        Vendor: {fv.vendorOwner} (📞 {fv.vendorPhone} • {fv.vendorEmail})
                      </div>
                      <div style={{ fontSize: '11px', color: '#334155', fontWeight: 700 }}>
                        Customer: {fv.customerName} (📞 {fv.customerPhone}) • Berth {fv.berth} on {fv.busNumber}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '3px 8px',
                      borderRadius: '99px',
                      backgroundColor: fv.confirmationStatus === 'delivered' ? '#dcfce7' : '#ffedd5',
                      color: fv.confirmationStatus === 'delivered' ? '#065f46' : '#9a3412',
                      textTransform: 'uppercase',
                    }}>
                      {fv.confirmationStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Interactive Bus-Switch Ratings & Reviews */}
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a', marginBottom: '8px' }}>
                ⭐ Customer Bus-Switch 5-Star Ratings & Feedback ({customerRatings.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {customerRatings.map((rt) => (
                  <div
                    key={rt.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #c7d2fe',
                      borderRadius: '14px',
                      padding: '11px 12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 900, color: '#0f172a' }}>
                        {rt.customerName} • <span style={{ color: '#4f46e5' }}>{rt.contextType}</span>
                      </span>
                      <span style={{ background: '#0f172a', color: '#fde047', fontSize: '11px', fontWeight: 900, padding: '2px 8px', borderRadius: '99px' }}>
                        {'★'.repeat(rt.stars)} ({rt.stars}/5)
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155', fontStyle: 'italic' }}>
                      &ldquo;{rt.feedback || 'Lit up NightBus Cabin Switches!'}&rdquo;
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '4px' }}>
                      Ref: {rt.bookingRef} • {rt.routeOrService} • 📞 {rt.customerPhone} • ✉️ {rt.customerEmail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 1B: Admin 24-72h Fleet & Document Verification Queue ── */}
        {adminTab === 'bus_approvals' && (
          <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              backgroundColor: '#ecfeff',
              border: '1.5px solid #a5f3fc',
              borderRadius: '14px',
              padding: '12px 14px',
            }}>
              <div style={{ fontSize: '11px', fontWeight: 900, color: '#0e7490', textTransform: 'uppercase' }}>
                🛡️ 24–72 Hour Admin Fleet & Document Verification Gate
              </div>
              <div style={{ fontSize: '12px', color: '#155e75', marginTop: '3px', fontWeight: 600 }}>
                Review each Bus Owner&apos;s RC Registration No., Chassis VIN, Insurance Policy, Permit/Fitness & Crew before approving live onto dashboards.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'pending_approval', label: `Pending Review (${allCompanyBuses.filter((b) => b.verificationStatus === 'pending_approval').length})` },
                { id: 'approved', label: `Approved (${allCompanyBuses.filter((b) => !b.verificationStatus || b.verificationStatus === 'approved').length})` },
                { id: 'rejected', label: `Rejected (${allCompanyBuses.filter((b) => b.verificationStatus === 'rejected').length})` },
                { id: 'all', label: `All (${allCompanyBuses.length})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setBusApprovalFilter(pill.id)}
                  style={{
                    borderRadius: '20px',
                    padding: '6px 11px',
                    fontSize: '11px',
                    fontWeight: 800,
                    border: busApprovalFilter === pill.id ? '1.5px solid #0e7490' : '1px solid #cbd5e1',
                    backgroundColor: busApprovalFilter === pill.id ? '#0e7490' : '#ffffff',
                    color: busApprovalFilter === pill.id ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {allCompanyBuses
              .filter((b) => {
                const st = b.verificationStatus || 'approved';
                return busApprovalFilter === 'all' ? true : st === busApprovalFilter;
              })
              .map((b) => {
                const st = b.verificationStatus || 'approved';
                return (
                  <div
                    key={b._id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: st === 'pending_approval' ? '1.5px solid #f59e0b' : '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0f172a' }}>
                          {b.busName} ({b.totalSeats} {b.busType})
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#475569', fontWeight: 700 }}>
                          {b.companyName} • Owner: {b.ownerName}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 900,
                          padding: '3px 9px',
                          borderRadius: '99px',
                          backgroundColor: st === 'approved' ? '#dcfce7' : st === 'rejected' ? '#fee2e2' : '#fef3c7',
                          color: st === 'approved' ? '#065f46' : st === 'rejected' ? '#991b1b' : '#92400e',
                        }}
                      >
                        {st === 'approved' ? '✅ Verified Live' : st === 'rejected' ? '❌ Rejected' : '⏳ Pending 24-72h Review'}
                      </span>
                    </div>

                    <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '9px 11px', fontSize: '11.5px', color: '#334155', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '6px' }}>
                      <div><strong>RC No:</strong> {b.registrationNumber || b.chassisNumber}</div>
                      <div><strong>Chassis VIN:</strong> {b.vinChassisNumber || b.chassisNumber}</div>
                      <div><strong>Insurance:</strong> {b.insuranceNumber || 'Verified On File'}</div>
                      {b.permitNumber && <div><strong>Permit:</strong> {b.permitNumber}</div>}
                      {b.fitnessNumber && <div><strong>Fitness:</strong> {b.fitnessNumber}</div>}
                    </div>

                    {b.crewRoster && (
                      <div style={{ fontSize: '11px', color: '#312e81', backgroundColor: '#eef2ff', padding: '7px 10px', borderRadius: '9px', fontWeight: 700 }}>
                        Crew: 👑 Captain {b.crewRoster.captainName} • 🎫 Conductor {b.crewRoster.conductorName}
                        {b.crewRoster.cleanerName ? ` • 🧹 Cleaner ${b.crewRoster.cleanerName}` : ''}
                      </div>
                    )}

                    {(b.rcPhoto || b.insurancePhoto || b.permitPhoto || b.fitnessPhoto) && (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {[
                          { label: 'RC', img: b.rcPhoto },
                          { label: 'Insurance', img: b.insurancePhoto },
                          { label: 'Fitness', img: b.fitnessPhoto },
                          { label: 'Permit', img: b.permitPhoto },
                        ]
                          .filter((d) => d.img)
                          .map((d) => (
                            <div key={d.label} style={{ textAlign: 'center' }}>
                              <img src={d.img} alt={d.label} style={{ width: '64px', height: '44px', objectFit: 'cover', borderRadius: '7px', border: '1px solid #cbd5e1' }} />
                              <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#475569' }}>{d.label}</div>
                            </div>
                          ))}
                      </div>
                    )}

                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>
                      ⏱️ {formatSlaRemaining(b.verificationSubmittedAt, b.verificationSlaHours || 48)}
                    </div>

                    {st !== 'approved' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', paddingTop: '6px', borderTop: '1px solid #f1f5f9' }}>
                        <button
                          type="button"
                          onClick={() => handleAdminBusDecision(b, 'approve')}
                          style={{ backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '9px', padding: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          ✅ Approve & Go Live
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBusRejectReason('Document mismatch (RC / Chassis / Insurance). Re-submit.');
                            setRejectingBus(b);
                          }}
                          style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '9px', padding: '9px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          ❌ Reject Docs
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}

        {/* ── Tab 1: All Companies & Buses Overview ── */}
        {adminTab === 'companies' && (
          <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '12px',
              padding: '8px 12px',
            }}>
              <Search size={15} color="#64748b" />
              <input
                type="text"
                placeholder="Search company, owner, bus name, or reg number..."
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '12.5px', color: '#0f172a', background: 'transparent' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `All Fleet (${allCompanyBuses.length})` },
                { id: 'on_duty', label: `🟢 Running / On Duty (${allCompanyBuses.filter((b) => b.status !== 'In Depot').length})` },
                { id: 'depot', label: `🛑 In Depot (${allCompanyBuses.filter((b) => b.status === 'In Depot').length})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFleetFilter(pill.id)}
                  style={{
                    borderRadius: '20px',
                    padding: '6px 11px',
                    fontSize: '11px',
                    fontWeight: 800,
                    border: fleetFilter === pill.id ? '1.5px solid #0f172a' : '1px solid #cbd5e1',
                    backgroundColor: fleetFilter === pill.id ? '#0f172a' : '#ffffff',
                    color: fleetFilter === pill.id ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {companiesGrouped.map((comp) => {
              const compPendingPayouts = payoutRequests.filter(
                (p) =>
                  p.status === 'pending' &&
                  (p.companyName?.toLowerCase() === comp.companyName?.toLowerCase() ||
                    p.ownerName?.toLowerCase() === comp.ownerName?.toLowerCase())
              );
              const compPendingSum = compPendingPayouts.reduce((s, p) => s + Number(p.amount || 0), 0);
              return (
              <div
                key={comp.companyName}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '18px',
                  padding: '14px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4f46e5' }}>
                      <Building2 size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{comp.companyName}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Owner: {comp.ownerName}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ backgroundColor: '#ecfdf5', color: '#059669', fontSize: '11px', fontWeight: 800, padding: '3px 8px', borderRadius: '8px' }}>
                      {comp.buses.length} Bus{comp.buses.length > 1 ? 'es' : ''} • {comp.totalSeats} Seats
                    </span>
                    {compPendingSum > 0 && (
                      <button
                        type="button"
                        onClick={() => setAdminTab('payouts')}
                        style={{ backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', fontSize: '10.5px', fontWeight: 800, padding: '3px 8px', borderRadius: '8px', cursor: 'pointer' }}
                      >
                        ₹{compPendingSum.toLocaleString()} Payout Pending →
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {comp.buses.map((b) => (
                    <div
                      key={b._id}
                      style={{
                        backgroundColor: '#f8fafc',
                        border: '1px solid #f1f5f9',
                        borderRadius: '10px',
                        padding: '9px 11px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a' }}>
                          {b.busName} ({b.totalSeats} Seater)
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          {b.chassisNumber} • {b.busType} • {b.route}
                        </div>
                      </div>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '6px',
                        backgroundColor: b.status === 'In Depot' ? '#f1f5f9' : '#ecfdf5',
                        color: b.status === 'In Depot' ? '#64748b' : '#059669',
                      }}>
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              );
            })}
          </div>
        )}

        {/* ── Tab 2: Admin Withdrawal Payout Approvals ── */}
        {adminTab === 'payouts' && (
          <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              backgroundColor: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '14px',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase' }}>
                  Admin Authorized Withdrawal Queue
                </div>
                <div style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
                  ₹{totalPendingAmt.toLocaleString()} awaiting approval
                </div>
              </div>
              <Wallet size={22} color="#d97706" />
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `All (${payoutRequests.length})` },
                { id: 'pending', label: `Pending (${payoutRequests.filter((p) => p.status === 'pending').length})` },
                { id: 'paid', label: `Approved (${payoutRequests.filter((p) => p.status === 'paid' || p.status === 'approved' || p.status === 'completed').length})` },
                { id: 'cancelled', label: `Rejected (${payoutRequests.filter((p) => p.status === 'cancelled' || p.status === 'rejected').length})` },
              ].map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setPayoutFilter(pf.id)}
                  style={{
                    borderRadius: '20px',
                    padding: '6px 11px',
                    fontSize: '11px',
                    fontWeight: 800,
                    border: payoutFilter === pf.id ? '1.5px solid #b91c1c' : '1px solid #cbd5e1',
                    backgroundColor: payoutFilter === pf.id ? '#b91c1c' : '#ffffff',
                    color: payoutFilter === pf.id ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {pf.label}
                </button>
              ))}
            </div>

            {payoutRequests
              .filter((req) => {
                if (payoutFilter === 'all') return true;
                if (payoutFilter === 'pending') return req.status === 'pending';
                if (payoutFilter === 'paid') return req.status === 'paid' || req.status === 'approved' || req.status === 'completed';
                return req.status === 'cancelled' || req.status === 'rejected';
              })
              .map((req) => {
              const isPending = req.status === 'pending';
              const isPaid = req.status === 'paid' || req.status === 'approved' || req.status === 'completed';

              return (
                <div
                  key={req._id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    padding: '14px',
                    border: isPending ? '1.5px solid #fde68a' : '1px solid #e2e8f0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>
                        {req.companyName || 'Bus Owner Fleet'}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                        Owner: {req.ownerName} • {req.bankDetails}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '16px', fontWeight: 900, color: '#059669' }}>
                        ₹{Number(req.amount || 0).toLocaleString()}
                      </div>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        padding: '2px 7px',
                        borderRadius: '6px',
                        backgroundColor: isPaid ? '#ecfdf5' : isPending ? '#fef3c7' : '#fef2f2',
                        color: isPaid ? '#059669' : isPending ? '#b45309' : '#dc2626',
                      }}>
                        {isPaid ? 'Approved & Paid' : isPending ? 'Pending' : 'Rejected'}
                      </span>
                    </div>
                  </div>

                  {!isPending && req.rejectionReason && (
                    <div style={{ fontSize: '11.5px', color: '#dc2626', backgroundColor: '#fef2f2', padding: '7px 10px', borderRadius: '8px', fontWeight: 700 }}>
                      Rejection Note: {req.rejectionReason}
                    </div>
                  )}

                  {isPending && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', paddingTop: '6px', borderTop: '1px solid #f1f5f9' }}>
                      <button
                        type="button"
                        onClick={() => handleAdminPayoutDecision(req._id, 'approve')}
                        style={{
                          backgroundColor: '#059669',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '10px',
                          padding: '9px',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                        }}
                      >
                        <CheckCircle2 size={14} />
                        <span>Approve Payout</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRejectReason('Account verification / settlement hold');
                          setRejectingPayout(req);
                        }}
                        style={{
                          backgroundColor: '#fef2f2',
                          color: '#dc2626',
                          border: '1px solid #fecaca',
                          borderRadius: '10px',
                          padding: '9px',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                        }}
                      >
                        <XCircle size={14} />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── Tab 3: Admin Cancellation Policy Presets (Multi-Slab Bundles) ── */}
        {adminTab === 'policies' && (
          <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              backgroundColor: '#eef2ff',
              border: '1px solid #c7d2fe',
              borderRadius: '14px',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
            }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#4338ca', textTransform: 'uppercase' }}>
                  Admin Policy Governance
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  Bus Owners can ONLY select from these Admin-preset bundles (no custom text).
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreatePolicy(!showCreatePolicy)}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Plus size={14} />
                <span>{showCreatePolicy ? 'Close' : 'New Preset'}</span>
              </button>
            </div>

            {showCreatePolicy && (
              <form
                onSubmit={handleCreateAdminPolicy}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #c7d2fe',
                  borderRadius: '16px',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>
                  Create Multi-Rule Cancellation Policy Bundle
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Bundle Name (e.g. Super Saver 80%)"
                    value={newPolicyForm.name}
                    onChange={(e) => setNewPolicyForm({ ...newPolicyForm, name: e.target.value })}
                    style={{ padding: '9px 10px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 700 }}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Badge tag"
                    value={newPolicyForm.badge}
                    onChange={(e) => setNewPolicyForm({ ...newPolicyForm, badge: e.target.value })}
                    style={{ padding: '9px 10px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 700 }}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Short summary for Bus Owners & Customers"
                  value={newPolicyForm.summary}
                  onChange={(e) => setNewPolicyForm({ ...newPolicyForm, summary: e.target.value })}
                  style={{ padding: '9px 10px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                    Refund Slabs ({newPolicyForm.slabs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setNewPolicyForm({
                        ...newPolicyForm,
                        slabs: [
                          ...newPolicyForm.slabs,
                          { minHours: 0, maxHours: 4, label: 'Custom window', refundPercent: 50, note: '' },
                        ],
                      })
                    }
                    style={{ background: '#eef2ff', border: '1px solid #c7d2fe', color: '#4338ca', borderRadius: '7px', padding: '4px 8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    + Add Slab
                  </button>
                </div>

                {newPolicyForm.slabs.map((slab, idx) => (
                  <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px auto', gap: '6px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Window label"
                        value={slab.label}
                        onChange={(e) => {
                          const updated = [...newPolicyForm.slabs];
                          updated[idx] = { ...updated[idx], label: e.target.value };
                          setNewPolicyForm({ ...newPolicyForm, slabs: updated });
                        }}
                        style={{ padding: '6px 8px', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Refund %"
                        value={slab.refundPercent}
                        onChange={(e) => {
                          const updated = [...newPolicyForm.slabs];
                          updated[idx] = { ...updated[idx], refundPercent: e.target.value };
                          setNewPolicyForm({ ...newPolicyForm, slabs: updated });
                        }}
                        style={{ padding: '6px 8px', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 800 }}
                      />
                      {newPolicyForm.slabs.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewPolicyForm({
                              ...newPolicyForm,
                              slabs: newPolicyForm.slabs.filter((_, i) => i !== idx),
                            })
                          }
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr', gap: '6px' }}>
                      <input
                        type="number"
                        placeholder="Min hrs"
                        value={slab.minHours}
                        onChange={(e) => {
                          const updated = [...newPolicyForm.slabs];
                          updated[idx] = { ...updated[idx], minHours: e.target.value };
                          setNewPolicyForm({ ...newPolicyForm, slabs: updated });
                        }}
                        style={{ padding: '5px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                      />
                      <input
                        type="number"
                        placeholder="Max hrs (blank=∞)"
                        value={slab.maxHours ?? ''}
                        onChange={(e) => {
                          const updated = [...newPolicyForm.slabs];
                          updated[idx] = { ...updated[idx], maxHours: e.target.value };
                          setNewPolicyForm({ ...newPolicyForm, slabs: updated });
                        }}
                        style={{ padding: '5px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                      />
                      <input
                        type="text"
                        placeholder="Rule note"
                        value={slab.note}
                        onChange={(e) => {
                          const updated = [...newPolicyForm.slabs];
                          updated[idx] = { ...updated[idx], note: e.target.value };
                          setNewPolicyForm({ ...newPolicyForm, slabs: updated });
                        }}
                        style={{ padding: '5px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                      />
                    </div>
                  </div>
                ))}

                <div>
                  <label style={{ fontSize: '10.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                    Included Rules & Terms (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={newPolicyForm.termsText}
                    onChange={(e) => setNewPolicyForm({ ...newPolicyForm, termsText: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box', fontFamily: 'inherit' }}
                  />
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '11px', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Save & Publish Policy Bundle
                </button>
              </form>
            )}

            {adminPolicies.map((pol) => (
              <div
                key={pol.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  padding: '14px',
                  border: pol.isActive !== false ? '1px solid #e2e8f0' : '1px dashed #cbd5e1',
                  opacity: pol.isActive !== false ? 1 : 0.7,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: '#4f46e5', background: '#eef2ff', padding: '2px 7px', borderRadius: '6px' }}>
                      {pol.badge}
                    </span>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a', marginTop: '4px' }}>
                      {pol.name}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                      {pol.summary}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: '6px',
                    backgroundColor: pol.isActive !== false ? '#ecfdf5' : '#f1f5f9',
                    color: pol.isActive !== false ? '#059669' : '#64748b',
                  }}>
                    {pol.isActive !== false ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>

                <div style={{ fontSize: '11px', color: '#334155', fontWeight: 700 }}>
                  {pol.slabs?.length || 0} Timed Slabs • {pol.terms?.length || 0} Policy Rules
                </div>

                <div style={{ display: 'flex', gap: '8px', paddingTop: '6px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    type="button"
                    onClick={() => setPreviewPolicy(pol)}
                    style={{ flex: 1, backgroundColor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe', borderRadius: '9px', padding: '7px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <Eye size={13} />
                    <span>View Policies</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePolicyActive(pol.id)}
                    style={{ flex: 1, backgroundColor: pol.isActive !== false ? '#fffbeb' : '#ecfdf5', color: pol.isActive !== false ? '#b45309' : '#059669', border: '1px solid #e2e8f0', borderRadius: '9px', padding: '7px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    {pol.isActive !== false ? 'Disable Preset' : 'Enable Preset'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {adminTab === 'complaints' && (
          <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Role-Based Passenger Privacy Control */}
            <div style={{
              backgroundColor: '#f8fafc',
              border: '1.5px solid #cbd5e1',
              borderRadius: '16px',
              padding: '13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '9px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a' }}>
                    🔒 Role-Based Passenger Privacy Lock
                  </div>
                  <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                    Block unauthorized staff & 3rd parties from viewing Passenger Name, Phone, or OTP. Restrict full manifest strictly to assigned Bus Owner & Conductor.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(privacyPolicy.blockThirdPartyAndUnassignedStaff)}
                  onChange={(e) => {
                    const updated = savePrivacyPolicy({ blockThirdPartyAndUnassignedStaff: e.target.checked });
                    setPrivacyPolicy(updated);
                    setAdminToast(
                      e.target.checked
                        ? 'Strict Privacy Lock ENABLED: Unauthorized staff blocked from Passenger Name/Phone/OTP.'
                        : 'Privacy Lock relaxed for support staff.'
                    );
                    setTimeout(() => setAdminToast(''), 3500);
                  }}
                  style={{ width: '20px', height: '20px', accentColor: '#dc2626', flexShrink: 0 }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => navigate('/qa-portal')}
                  style={{ flex: 1, minWidth: '130px', padding: '8px 10px', borderRadius: '10px', border: '1px solid #c7d2fe', backgroundColor: '#eef2ff', color: '#3730a3', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  🧪 Open QA Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminToast('📲 Test Push Notification dispatched to active Staff & Customer channels!');
                    setTimeout(() => setAdminToast(''), 3500);
                  }}
                  style={{ flex: 1, minWidth: '130px', padding: '8px 10px', borderRadius: '10px', border: '1px solid #a7f3d0', backgroundColor: '#ecfdf5', color: '#065f46', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  🔔 Test Push Navigation
                </button>
              </div>
            </div>

            {/* Complaint Filter */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'all', label: `All Tickets (${adminQaTickets.length + customerRatings.length})` },
                { id: 'pending', label: `Open (${adminQaTickets.filter((t) => t.status === 'pending').length})` },
                { id: 'resolved', label: `Resolved (${adminQaTickets.filter((t) => t.status === 'resolved').length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setComplaintFilter(f.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '99px',
                    border: complaintFilter === f.id ? '1.5px solid #dc2626' : '1px solid #cbd5e1',
                    backgroundColor: complaintFilter === f.id ? '#fef2f2' : '#ffffff',
                    color: complaintFilter === f.id ? '#b91c1c' : '#475569',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Live Support / Complaint / Price-Issue Tickets */}
            {adminQaTickets
              .filter((t) => complaintFilter === 'all' || t.status === complaintFilter)
              .map((tk) => (
                <div key={tk._id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', padding: '2px 7px', borderRadius: '6px', backgroundColor: tk.status === 'resolved' ? '#dcfce7' : '#fef2f2', color: tk.status === 'resolved' ? '#166534' : '#dc2626' }}>
                      {tk.status} • {tk.userRole || 'user'}
                    </span>
                    <span style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 700 }}>{tk.route || tk.screenName}</span>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a' }}>{tk.title}</div>
                  <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.4 }}>{tk.description}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', fontSize: '10.5px', color: '#64748b' }}>
                    <span>By: <strong>{tk.testerName || 'Customer / Staff'}</strong></span>
                    {tk.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await api.patch(`/qa-feedback/${tk._id}`, {
                              status: 'resolved',
                              aiUnderstanding: 'Reviewed by Platform Admin Oversight',
                              aiResultSummary: 'Marked reviewed from Admin Complaints Panel',
                              sendEmail: false,
                            });
                          } catch {}
                          setAdminQaTickets((prev) => prev.map((x) => (x._id === tk._id ? { ...x, status: 'resolved' } : x)));
                          setAdminToast('Complaint ticket marked resolved.');
                          setTimeout(() => setAdminToast(''), 3000);
                        }}
                        style={{ padding: '4px 10px', borderRadius: '8px', border: 'none', backgroundColor: '#059669', color: '#ffffff', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ✓ Resolve Ticket
                      </button>
                    )}
                  </div>
                </div>
              ))}

            {/* Customer Feedback & Ratings Feed */}
            {complaintFilter !== 'pending' && customerRatings.map((r) => (
              <div key={r.id} style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '14px', padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#92400e' }}>
                  <span>⭐ {r.stars}/5 • {r.contextType} ({r.bookingRef})</span>
                  <span>{r.routeOrService}</span>
                </div>
                <div style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: 700, marginTop: '4px' }}>{r.feedback}</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                  Passenger: {r.customerName} ({r.customerPhone})
                </div>
              </div>
            ))}
          </div>
        )}

        {previewPolicy && (
          <PolicyDetailsModal policy={previewPolicy} onClose={() => setPreviewPolicy(null)} titlePrefix="Admin Preset" />
        )}

        {rejectingPayout && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '18px',
              width: '100%',
              maxWidth: '380px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}>
              <div style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
                Reject Withdrawal Request?
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                {rejectingPayout.companyName} ({rejectingPayout.ownerName}) • ₹{Number(rejectingPayout.amount || 0).toLocaleString()}
              </div>
              <textarea
                rows={2}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason for rejecting withdrawal..."
                style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setRejectingPayout(null)}
                  style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#334155', border: 'none', borderRadius: '10px', padding: '10px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminPayoutDecision(rejectingPayout._id, 'reject', rejectReason)}
                  style={{ flex: 1, backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {rejectingBus && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            zIndex: 100001,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '18px',
              width: '100%',
              maxWidth: '380px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}>
              <div style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a' }}>
                Reject Bus Document Verification?
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                {rejectingBus.busName} ({rejectingBus.registrationNumber || rejectingBus.chassisNumber})
              </div>
              <textarea
                rows={2}
                value={busRejectReason}
                onChange={(e) => setBusRejectReason(e.target.value)}
                placeholder="Reason (e.g. RC / Chassis / Insurance mismatch)..."
                style={{ width: '100%', padding: '9px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setRejectingBus(null)}
                  style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#334155', border: 'none', borderRadius: '10px', padding: '10px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminBusDecision(rejectingBus, 'reject', busRejectReason)}
                  style={{ flex: 1, backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Reject Bus Docs
                </button>
              </div>
            </div>
          </div>
        )}
        <div style={{ height: '120px', flexShrink: 0 }} />
      </div>
    );
  }

  const fleet = [
    { id: 'b1', name: 'Night Bus Royal Star', number: 'MP-04-NB-1122', type: 'AC Sleeper 2+1', seats: 36, status: 'On Route', route: 'Bhopal ➔ Indore' },
    { id: 'b2', name: 'Night Bus Gold Line', number: 'MP-09-NB-5544', type: 'Multi-Axle Volvo Sleeper', seats: 40, status: 'Boarding', route: 'Bhopal ➔ Ujjain' },
    { id: 'b3', name: 'Night Bus Comfort Seater', number: 'MP-20-NB-7788', type: 'Push-Back Seater', seats: 45, status: 'Scheduled', route: 'Jabalpur ➔ Amarkantak' },
    { id: 'b4', name: 'Night Bus Express Star', number: 'MP-19-NB-3300', type: 'AC Sleeper 2+1', seats: 36, status: 'In Depot', route: 'Rewa ➔ Omkareshwar' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, backgroundColor: '#fff7ed', minHeight: '100%', paddingBottom: '120px' }}>
      {/* ── Bhagwa / Saffron Orange Bus Owner Header ────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 52%, #f97316 100%)',
        padding: '16px 18px 24px',
        color: '#ffffff',
        borderBottomLeftRadius: '26px',
        borderBottomRightRadius: '26px',
        boxShadow: '0 8px 22px rgba(234, 88, 12, 0.3)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '8px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#ffedd5', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {ownerCompanyName ? `${ownerCompanyName} • ${t('owner.cockpit', 'Fleet Operations Cockpit')}` : t('owner.cockpit', 'Saffron Fleet Operations Cockpit')}
            </div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
              {ownerCompanyName || user?.name || 'Bus Operator'} 👋
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <select
              aria-label="Owner Dashboard Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.22)',
                border: '1px solid rgba(255, 255, 255, 0.4)',
                borderRadius: '18px',
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: 800,
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              {supportedLanguages.map((lang) => (
                <option key={lang.code} value={lang.code} style={{ color: '#0f172a' }}>
                  🌐 {lang.short}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setCompanyDraft(ownerCompanyName);
                setShowFleetSettingsModal(true);
              }}
              title="Company & Fleet Branding Settings"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                padding: '5px 9px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 800,
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              <Settings size={13} />
              <span>{t('owner.settings', 'Settings')}</span>
            </button>

            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.22)',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              padding: '4px 10px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: 800,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              <ShieldCheck size={13} />
              <span>{t('owner.verified', 'Verified')}</span>
            </div>
          </div>
        </div>

        {/* Animated Saffron Highway Bus Banner */}
        <div style={{ marginBottom: '12px' }}>
          <NightBusHighwayStrip
            variant="saffron"
            durationSec={1.8}
            label={ownerCompanyName ? `${ownerCompanyName.toUpperCase()} • BUS FLEET` : 'NIGHT BUS OWNER • EXPRESS FLEET'}
          />
        </div>

        {/* Top Earnings Overview Card */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.16)',
          border: '1px solid rgba(255, 237, 213, 0.35)',
          borderRadius: '16px',
          padding: '14px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backdropFilter: 'blur(10px)',
        }}>
          <div>
            <div style={{ fontSize: '11px', color: '#ffedd5', fontWeight: 700 }}>
              {t('owner.todayRevenue', "TODAY'S FLEET REVENUE")}
            </div>
            <div style={{ fontSize: '22px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
              ₹{displayTodayEarnings.toLocaleString()}
            </div>
          </div>
          <div style={{
            backgroundColor: '#fef3c7',
            color: '#b45309',
            fontSize: '11px',
            fontWeight: 900,
            padding: '5px 10px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
          }}>
            <TrendingUp size={12} />
            <span>+14% Today</span>
          </div>
        </div>
      </div>

      {/* ── Quick Actions Grid ─────────────────────────────────────────── */}
      <div style={{ padding: '20px 16px 0' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 900, color: '#7c2d12', margin: '0 0 12px' }}>
          {t('owner.opsCenter', 'Operations Control Center')}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          
          <div
            onClick={() => navigate('/owner/buses')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.08)',
              cursor: 'pointer',
              border: '1px solid #fed7aa',
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: '#ffedd5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ea580c',
              marginBottom: '10px',
            }}>
              <Bus size={22} />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{t('owner.manageFleet', 'Manage Fleet')}</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              {stats.totalBuses} • {t('owner.manageFleetSub', 'Coaches, Berths & Layouts')}
            </div>
          </div>

          <div
            onClick={() => navigate('/owner/routes/builder')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              cursor: 'pointer',
              border: '1px solid #f1f5f9',
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: '#ecfdf5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              marginBottom: '10px',
            }}>
              <MapPin size={22} />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{t('owner.routeBuilder', 'Route Builder')}</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              {t('owner.routeBuilderSub', 'Stops, Fares & Night Timetables')}
            </div>
          </div>

          <div
            onClick={() => navigate('/owner/yatra')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              cursor: 'pointer',
              border: '1px solid #f1f5f9',
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: '#fef3c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#d97706',
              marginBottom: '10px',
            }}>
              <Sparkles size={22} />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{t('owner.yatraTours', 'Yatra Tours 🛕')}</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              {t('owner.yatraToursSub', 'Publish Pilgrimages & Manifests')}
            </div>
          </div>

          <div
            onClick={() => navigate('/owner/revenue')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              cursor: 'pointer',
              border: '1px solid #f1f5f9',
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: '#fdf2f8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#db2777',
              marginBottom: '10px',
            }}>
              <Wallet size={22} />
            </div>
            <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>{t('owner.payoutsWallet', 'Payouts & Wallet')}</div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              ₹{stats.monthEarnings.toLocaleString()} {t('owner.payoutsWalletSub', 'Settled')}
            </div>
          </div>

          <div
            onClick={() => document.getElementById('owner-crew-ops-hub')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              gridColumn: '1 / -1',
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.08)',
              cursor: 'pointer',
              border: '1.5px solid #fed7aa',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#eef2ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4f46e5',
              }}>
                <Users size={22} />
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>
                  Staff, Crew Sessions & Live Manifest
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  Captains, Drivers, Bus Assignments, OTPs, Boarding & Exit/Drop Logs
                </div>
              </div>
            </div>
            <ChevronRight size={18} color="#ea580c" />
          </div>

        </div>
      </div>

      {/* ── Key Metrics Cards Row ───────────────────────────────────────── */}
      <div style={{ padding: '20px 16px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            padding: '14px',
            border: '1px solid #f1f5f9',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
          }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
              {t('owner.activeOnRoad', 'ACTIVE ON ROAD')}
            </div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a', marginTop: '4px' }}>
              {stats.activeBuses} <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>/ {stats.totalBuses}</span>
            </div>
            <div style={{ fontSize: '10px', color: '#059669', fontWeight: 700, marginTop: '2px' }}>
              2 in scheduled maintenance
            </div>
          </div>

          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            padding: '14px',
            border: '1px solid #f1f5f9',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
          }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
              {t('owner.berthOccupancy', 'BERTH OCCUPANCY')}
            </div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a', marginTop: '4px' }}>
              {stats.occupancyRate}
            </div>
            <div style={{ fontSize: '10px', color: '#ea580c', fontWeight: 800, marginTop: '2px' }}>
              {stats.todayBookings + localBerthsCount} {t('owner.berthsReserved', 'Berths Reserved')}
            </div>
          </div>
        </div>
      </div>

      {/* ── Live Fleet Tracking List ────────────────────────────────────── */}
      <div style={{ padding: '24px 16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 900, color: '#7c2d12', margin: 0 }}>
            {t('owner.activeFleetStatus', 'Active Fleet Status')}
          </h2>
          <button
            onClick={() => navigate('/owner/buses')}
            style={{ background: 'none', border: 'none', color: '#ea580c', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
          >
            {t('owner.allBuses', 'All Buses →')}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {fleet.map((bus) => (
            <div
              key={bus.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '14px',
                border: '1px solid #f1f5f9',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                  {bus.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  {bus.number} • {bus.route}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: bus.status === 'On Route' ? '#ecfdf5' : bus.status === 'Boarding' ? '#fffbeb' : '#f1f5f9',
                  color: bus.status === 'On Route' ? '#059669' : bus.status === 'Boarding' ? '#d97706' : '#475569',
                }}>
                  {bus.status}
                </span>

                <button
                  onClick={() => navigate(`/live-tracking/${bus.number}`)}
                  style={{
                    backgroundColor: '#ffedd5',
                    color: '#c2410c',
                    border: '1px solid #fed7aa',
                    borderRadius: '8px',
                    padding: '6px 8px',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Radio size={12} color="#10b981" />
                  <span>GPS</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Live Passenger SOS Alert Receiver (Owner Dashboard) ── */}
      {ownerSosAlerts.some((a) => a.status !== 'resolved') && (
        <div style={{ padding: '8px 16px 4px' }}>
          <div style={{ background: 'linear-gradient(135deg, #991b1b 0%, #dc2626 100%)', borderRadius: '16px', padding: '13px', color: '#ffffff', boxShadow: '0 4px 14px rgba(220,38,38,0.3)' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>🚨 LIVE PASSENGER SOS ALERT ({ownerSosAlerts.filter((a) => a.status !== 'resolved').length})</span>
              <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '99px' }}>URGENT</span>
            </div>
            {ownerSosAlerts.filter((a) => a.status !== 'resolved').slice(0, 3).map((sos) => (
              <div key={sos.id} style={{ background: 'rgba(0,0,0,0.22)', borderRadius: '10px', padding: '9px', marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 900 }}>{sos.passengerName || 'Passenger'} • PNR: {sos.pnr}</div>
                  <div style={{ fontSize: '10.5px', opacity: 0.9 }}>{sos.busName || 'NightBus'} • {sos.route || 'Live Corridor'}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setOwnerSosAlerts(updateSosAlertStatus(sos.id, 'acknowledged_by_owner', user?.name || 'Bus Owner'));
                      setOwnerOpsNotice(`🚨 SOS ${sos.id} acknowledged — Captain & Crew alerted!`);
                    }}
                    style={{ padding: '5px 9px', borderRadius: '8px', border: 'none', background: '#fef08a', color: '#78350f', fontSize: '10.5px', fontWeight: 900, cursor: 'pointer' }}
                  >
                    Acknowledge
                  </button>
                  <button
                    type="button"
                    onClick={() => setOwnerSosAlerts(updateSosAlertStatus(sos.id, 'resolved', user?.name || 'Bus Owner'))}
                    style={{ padding: '5px 9px', borderRadius: '8px', border: 'none', background: '#22c55e', color: '#ffffff', fontSize: '10.5px', fontWeight: 900, cursor: 'pointer' }}
                  >
                    Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── FASTag Toll Profit Ledger, WhatsApp Tracking & Crew Settlement Suite ── */}
      {(() => {
        const grossRev = Number(stats.revenue) || 28450;
        const tollTotal = (tollLedger.entries || []).reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
        const crewDueTotal = (crewSettlementList || []).reduce((acc, c) => acc + (Number(c.bhattaPerTrip) || 0), 0);
        const netProfit = grossRev - tollTotal - crewDueTotal;
        return (
          <div style={{ padding: '10px 16px 4px' }}>
            <div style={{ background: '#ffffff', border: '1.5px solid #bae6fd', borderRadius: '18px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 900, color: '#0c4a6e' }}>
                    🛣️ FASTag Tolls, Net Profit & WhatsApp Hub
                  </div>
                  <div style={{ fontSize: '11px', color: '#475569' }}>
                    FASTag Bal: ₹{Number(tollLedger.fastagBalance || 0).toLocaleString()} • Real-time Toll & Bhatta deduction
                  </div>
                </div>
                <span style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '4px 10px', borderRadius: '99px', fontSize: '11.5px', fontWeight: 900 }}>
                  Net Profit: ₹{netProfit.toLocaleString()}
                </span>
              </div>

              {ownerOpsNotice && (
                <div style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', borderRadius: '10px', padding: '8px 10px', fontSize: '11.5px', fontWeight: 800 }}>
                  {ownerOpsNotice}
                </div>
              )}

              {/* Profit Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', textAlign: 'center' }}>
                <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#64748b' }}>GROSS FARE</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>₹{grossRev.toLocaleString()}</div>
                </div>
                <div style={{ background: '#fef2f2', borderRadius: '10px', padding: '8px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#b91c1c' }}>FASTAG TOLLS</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#dc2626' }}>-₹{tollTotal.toLocaleString()}</div>
                </div>
                <div style={{ background: '#fffbeb', borderRadius: '10px', padding: '8px', border: '1px solid #fde68a' }}>
                  <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#92400e' }}>CREW BHATTA</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#b45309' }}>-₹{crewDueTotal.toLocaleString()}</div>
                </div>
              </div>

              {/* Log FASTag Toll */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px auto', gap: '6px', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Toll Plaza (e.g. Sonkatch NH-52)"
                  value={newTollForm.plazaName}
                  onChange={(e) => setNewTollForm((p) => ({ ...p, plazaName: e.target.value }))}
                  style={{ padding: '7px 9px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                />
                <input
                  type="number"
                  placeholder="₹ Toll"
                  value={newTollForm.amount}
                  onChange={(e) => setNewTollForm((p) => ({ ...p, amount: e.target.value }))}
                  style={{ padding: '7px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px', fontWeight: 800 }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newTollForm.plazaName.trim() || !Number(newTollForm.amount)) return;
                    const updated = addFastagTollExpense(newTollForm);
                    setTollLedger(updated);
                    setNewTollForm((p) => ({ ...p, plazaName: '', amount: '' }));
                    setOwnerOpsNotice('✅ FASTag Toll logged & deducted from Net Profit!');
                  }}
                  style={{ padding: '7px 10px', borderRadius: '8px', border: 'none', background: '#0284c7', color: '#fff', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
                >
                  + Log Toll
                </button>
              </div>

              {/* WhatsApp Alerts Integration */}
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#166534' }}>💬 WhatsApp Tracking & Toll Alerts</span>
                  <input
                    type="text"
                    value={whatsappPrefs.whatsappNumber}
                    onChange={(e) => setWhatsappPrefs(saveWhatsappPrefs({ whatsappNumber: e.target.value }))}
                    style={{ width: '130px', padding: '4px 7px', borderRadius: '7px', border: '1px solid #86efac', fontSize: '11px', fontWeight: 800 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '11px', fontWeight: 700, color: '#14532d' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="checkbox" checked={whatsappPrefs.sendTollAlerts} onChange={(e) => setWhatsappPrefs(saveWhatsappPrefs({ sendTollAlerts: e.target.checked }))} />
                    Toll Alerts
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="checkbox" checked={whatsappPrefs.sendLiveTracking} onChange={(e) => setWhatsappPrefs(saveWhatsappPrefs({ sendLiveTracking: e.target.checked }))} />
                    Live Tracking
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="checkbox" checked={whatsappPrefs.sendManifestDigest} onChange={(e) => setWhatsappPrefs(saveWhatsappPrefs({ sendManifestDigest: e.target.checked }))} />
                    Trip Audit Digest
                  </label>
                  <button
                    type="button"
                    onClick={() => setOwnerOpsNotice(`📲 WhatsApp Toll & Net Profit ₹${netProfit.toLocaleString()} sent to ${whatsappPrefs.whatsappNumber}!`)}
                    style={{ marginLeft: 'auto', padding: '4px 9px', borderRadius: '7px', border: 'none', background: '#16a34a', color: '#fff', fontSize: '10.5px', fontWeight: 900, cursor: 'pointer' }}
                  >
                    Send Test WhatsApp
                  </button>
                </div>
              </div>

              {/* Driver & Crew Online Settlement (Bhatta / Commission / Salary) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#0f172a' }}>
                  💼 Crew Salary, Commission & Online Bhatta Settlement
                </div>
                {crewSettlementList.map((cr) => (
                  <div key={cr.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', borderRadius: '10px', padding: '8px 10px', border: '1px solid #e2e8f0', gap: '8px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{cr.name} ({cr.role})</div>
                      <div style={{ fontSize: '10.5px', color: '#64748b' }}>Bhatta: ₹{cr.bhattaPerTrip} • Salary Due: ₹{Number(cr.salaryDue || 0).toLocaleString()}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          creditStaffWalletOrBhatta({ title: `Online Bhatta Settled (${cr.name})`, category: 'bhatta', amount: cr.bhattaPerTrip, type: 'credit' });
                          setOwnerOpsNotice(`✅ Online Bhatta ₹${cr.bhattaPerTrip} credited to ${cr.name}'s Staff Wallet!`);
                        }}
                        style={{ padding: '5px 8px', borderRadius: '7px', border: '1px solid #fde68a', background: '#fffbeb', color: '#92400e', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        Pay ₹{cr.bhattaPerTrip} Bhatta
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          creditStaffWalletOrBhatta({ title: `Commission & Drop Incentive (${cr.name})`, category: 'commission', amount: 250, type: 'credit' });
                          setCrewSettlementList(updateCrewProfile(cr.id, { salaryDue: Math.max(0, Number(cr.salaryDue || 0) - 250) }));
                          setOwnerOpsNotice(`✅ ₹250 Commission credited to ${cr.name}!`);
                        }}
                        style={{ padding: '5px 8px', borderRadius: '7px', border: 'none', background: '#4f46e5', color: '#fff', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        +₹250 Incentive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Crew Management, Complete Session, Manifest, OTP & Exit/Drop Hub ── */}
      <OwnerCrewOperationsHub />

      {/* ── Full-Width Owner Safety, Insurance, Permit & Cleanliness Pride Carousel ── */}
      {(() => {
        const slides = OWNER_SAFETY_SLIDES[language] || OWNER_SAFETY_SLIDES[language === 'mr' ? 'hi' : 'en'] || OWNER_SAFETY_SLIDES.en;
        const activeSlide = slides[ownerSlideIdx % slides.length];
        return (
          <div style={{ padding: '4px 16px 105px' }}>
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '15px', fontWeight: 900, color: '#7c2d12' }}>
                🛡️ {t('owner.safetyBannerTitle', 'Owner Safety, Legal Compliance & Service Pride')}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                {t('owner.safetyBannerSub', 'Trusted fleets earn repeat passengers and honest sustainable growth.')}
              </div>
            </div>

            <div
              style={{
                background: activeSlide.gradient,
                borderRadius: '22px',
                padding: '22px 18px',
                color: '#ffffff',
                minHeight: '165px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 12px 26px rgba(15, 23, 42, 0.22)',
              }}
            >
              <div>
                <span style={{ fontSize: '10px', fontWeight: 900, background: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '99px', letterSpacing: '0.5px' }}>
                  {activeSlide.badge}
                </span>
                <h3 style={{ margin: '12px 0 6px', fontSize: '18px', fontWeight: 900, color: '#ffffff', lineHeight: 1.25 }}>
                  {activeSlide.title}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.92)', lineHeight: 1.5 }}>
                  {activeSlide.desc}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setOwnerSlideIdx(idx)}
                      style={{
                        width: idx === ownerSlideIdx % slides.length ? '22px' : '8px',
                        height: '8px',
                        borderRadius: '99px',
                        border: 'none',
                        background: idx === ownerSlideIdx % slides.length ? '#ffffff' : 'rgba(255,255,255,0.4)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setOwnerSlideIdx((i) => (i + 1) % slides.length)}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: '1px solid rgba(255,255,255,0.35)',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '5px 12px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Next Slide →
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Owner Company & Fleet Settings Modal ───────────────────────── */}
      {showFleetSettingsModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '22px',
            width: '100%',
            maxWidth: '420px',
            padding: '20px',
            boxShadow: '0 20px 44px rgba(15, 23, 42, 0.3)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 900, color: '#9a3412' }}>
                  Fleet & Company Settings ⚙️
                </h3>
                <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                  Personalize your animated Fleet Header banner
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFleetSettingsModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} color="#475569" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                  Your Company Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shakti Travels"
                  value={companyDraft}
                  onChange={(e) => setCompanyDraft(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: '11px',
                    border: '1.5px solid #fdba74',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '10px 12px' }}>
                <div style={{ fontSize: '10px', fontWeight: 800, color: '#c2410c', textTransform: 'uppercase' }}>
                  Live Animation Banner Preview
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 900, color: '#7c2d12', marginTop: '4px' }}>
                  {companyDraft.trim() ? `${companyDraft.trim().toUpperCase()} • BUS FLEET` : 'NIGHT BUS OWNER • EXPRESS FLEET'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setShowFleetSettingsModal(false)}
                  style={{ flex: 1, background: '#f1f5f9', color: '#334155', border: 'none', borderRadius: '11px', padding: '10px', fontSize: '12.5px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cleanName = companyDraft.trim();
                    setOwnerCompanyName(cleanName);
                    try {
                      if (cleanName) {
                        localStorage.setItem('nightbus_owner_company_name', cleanName);
                      } else {
                        localStorage.removeItem('nightbus_owner_company_name');
                      }
                    } catch {}
                    setShowFleetSettingsModal(false);
                  }}
                  style={{
                    flex: 1.5,
                    background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '11px',
                    padding: '10px',
                    fontSize: '12.5px',
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  Save Company Name
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerDashboardScreen;
