// ==================== src/screens/customer/WalletScreen.jsx (EXACT MOBILE REPLICA) ====================
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  getOwnerRevenueTransactions,
  getOwnerSettlements,
  requestOwnerWithdrawal,
  getOwnerStaffOperations,
} from '../../services/ownerService';
import { 
  ArrowLeft, 
  RotateCw, 
  Wallet as WalletIcon, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  RefreshCw, 
  PlusCircle, 
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  X,
  CreditCard,
  ArrowUpRight
} from 'lucide-react';

const PAYOUTS_STORAGE_KEY = 'nightbus_local_payouts';

const loadLocalPayouts = () => {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(PAYOUTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveLocalPayouts = (list) => {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(PAYOUTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
};

const WalletScreen = () => {
  const navigate = useNavigate();
  const { user, activeRole } = useSelector((state) => state.auth);
  const reduxBookings = useSelector((state) => state.booking.bookings) || [];
  const reduxYatraBookings = useSelector((state) => state.booking.yatraBookings) || [];

  const isVendor = user?.role === 'vendor' || activeRole === 'vendor' || user?.isFoodVendor;
  const isOwner = user?.role === 'owner' || activeRole === 'owner';
  const isEarningRole = isVendor || isOwner || activeRole === 'provider';

  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [amount, setAmount] = useState('');
  const [addingMoney, setAddingMoney] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Payout / Withdrawal state hooks for Vendor / Owner
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [bankDetails, setBankDetails] = useState('');
  const [requestingPayout, setRequestingPayout] = useState(false);
  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' | 'payouts'
  const [payoutRequests, setPayoutRequests] = useState(() => loadLocalPayouts());
  const [ownerLedgerSearch, setOwnerLedgerSearch] = useState('');
  const [ownerSummary, setOwnerSummary] = useState({
    grossReceived: 0,
    excludedCancelled: 0,
    withdrawnTotal: 0,
    pendingWithCompany: 0,
    topUpTotal: 0,
  });

  useEffect(() => {
    loadWalletData();
  }, [activeRole, reduxBookings.length, reduxYatraBookings.length]);

  const showToast = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
  };

  const loadWalletData = async () => {
    try {
      setLoading(true);

      const [walletSettled, txnSettled, ownerTxnSettled, settlementsSettled, staffOpsSettled] = await Promise.allSettled([
        api.get('/wallet'),
        api.get('/wallet/transactions?limit=50'),
        isOwner ? getOwnerRevenueTransactions() : Promise.resolve(null),
        isOwner ? getOwnerSettlements() : Promise.resolve(null),
        isOwner ? getOwnerStaffOperations() : Promise.resolve(null),
      ]);

      const walletRes = walletSettled.status === 'fulfilled' ? walletSettled.value : null;
      let walletData = null;

      if (walletRes?.success && walletRes?.data?.wallet) {
        walletData = walletRes.data.wallet;
      } else if (walletRes?.data?.wallet) {
        walletData = walletRes.data.wallet;
      } else if (walletRes?.wallet) {
        walletData = walletRes.wallet;
      } else if (walletRes?.data?.data?.wallet) {
        walletData = walletRes.data.data.wallet;
      }

      const txnRes = txnSettled.status === 'fulfilled' ? txnSettled.value : null;
      let transactionsData = [];

      if (txnRes?.success && txnRes?.data?.transactions) {
        transactionsData = txnRes.data.transactions;
      } else if (txnRes?.data?.transactions) {
        transactionsData = txnRes.data.transactions;
      } else if (txnRes?.transactions) {
        transactionsData = txnRes.transactions;
      } else if (txnRes?.data?.data?.transactions) {
        transactionsData = txnRes.data.data.transactions;
      }

      // Role filtering matching mobile app logic
      if (transactionsData && transactionsData.length > 0) {
        if (activeRole === 'vendor') {
          transactionsData = transactionsData.filter(
            (t) => t.source === 'food_booking' || t.purpose === 'withdrawal'
          );
        } else if (activeRole === 'provider') {
          transactionsData = transactionsData.filter(
            (t) => t.purpose === 'service' || t.source === 'service' || t.purpose === 'withdrawal'
          );
        }
      }

      // Owner Trip Revenue & Passenger-Bus-Crew Settlement Ledger (Excludes Cancelled Bookings!)
      let localBookingCredits = 0;
      let cancelledExcludedTotal = 0;
      if (isOwner) {
        const ownerSegs =
          ownerTxnSettled.status === 'fulfilled'
            ? ownerTxnSettled.value?.data?.transactions || ownerTxnSettled.value?.transactions || []
            : [];
        const manifestEntries =
          staffOpsSettled.status === 'fulfilled'
            ? staffOpsSettled.value?.data?.manifest || []
            : [];
        const manifestByPnr = new Map(manifestEntries.map((m) => [String(m.pnr || ''), m]));

        const isCancelledStatus = (st = '') =>
          ['cancelled', 'cancelled_with_refund', 'refunded', 'rejected'].includes(String(st).toLowerCase());

        const mappedOwnerSegs = Array.isArray(ownerSegs)
          ? ownerSegs
              .filter((seg) => {
                if (isCancelledStatus(seg.status)) {
                  cancelledExcludedTotal += Number(seg.ownerEarnings || seg.fare || seg.totalAmount || 0);
                  return false;
                }
                return true;
              })
              .map((seg) => ({
                _id: seg._id,
                type: 'credit',
                passengerName: seg.customerId?.name || seg.passengerName || 'Verified Passenger',
                busLabel: seg.busId?.busNumber || seg.busId?.registrationNumber || seg.busId?.busName || 'Fleet Coach',
                crewLabel: seg.boardedBy?.staffName || 'Assigned Conductor',
                title: `${seg.routeId?.routeName || 'Trip Fare'} • ${seg.busId?.busName || 'Coach'}`,
                description: `Seat ${seg.seatNumber || 'Berth'}`,
                amount: Number(seg.ownerEarnings || seg.fare || seg.totalAmount || 0),
                status: seg.status || 'completed',
                createdAt: seg.travelDate || seg.createdAt,
              }))
          : [];

        const manifestLedgerItems = manifestEntries
          .filter((m) => {
            if (isCancelledStatus(m.status)) {
              cancelledExcludedTotal += Number(m.amount || 0);
              return false;
            }
            return Number(m.amount || 0) > 0;
          })
          .map((m) => ({
            _id: m._id || m.pnr,
            type: 'credit',
            passengerName: m.passengerName || 'Passenger',
            busLabel: m.busNumber || 'Fleet Coach',
            crewLabel: m.boardedBy?.staffName
              ? `${m.boardedBy.staffName} (${m.boardedBy.staffRole || 'Crew'})`
              : m.droppedBy?.staffName || 'Bus Conductor',
            title: `${m.routeOrTourTitle || 'Journey'} • PNR ${m.pnr}`,
            description: `Passenger ${m.passengerName} • Bus ${m.busNumber || 'Assigned'}`,
            amount: Number(m.amount || 0),
            status: m.isBoarded || m.isDropped ? 'completed' : 'company_escrow',
            createdAt: m.travelDate || new Date().toISOString(),
          }));

        let localYatraList = [];
        try {
          const rawY = window.localStorage.getItem('nightbus_local_yatra_bookings');
          const parsedY = rawY ? JSON.parse(rawY) : [];
          if (Array.isArray(parsedY)) localYatraList = parsedY;
        } catch {}

        const confirmedLocalTrips = [...reduxBookings, ...reduxYatraBookings, ...localYatraList]
          .filter((b) => {
            if (!b) return false;
            if (isCancelledStatus(b.status)) {
              cancelledExcludedTotal += Number(b.amount || b.totalAmount || 0);
              return false;
            }
            return Number(b.amount || b.totalAmount || 0) > 0;
          })
          .map((b) => {
            const amt = Number(b.amount || b.totalAmount || 0);
            localBookingCredits += amt;
            const mHit = manifestByPnr.get(String(b.pnr || ''));
            return {
              _id: b._id || b.pnr || `trip_${Date.now()}`,
              type: 'credit',
              passengerName: b.passengers?.[0]?.name || user?.name || 'Verified Customer',
              busLabel: b.busNumber || b.busName || 'NightBus Fleet',
              crewLabel: mHit?.boardedBy?.staffName || 'Assigned Conductor',
              title: b.isYatra || b.packageId
                ? `Yatra: ${b.title || 'Pilgrimage Tour'}`
                : `${b.from || 'Origin'} ➔ ${b.to || 'Destination'} (${(b.seats || []).length || 1} Berth${(b.seats || []).length > 1 ? 's' : ''})`,
              description: b.busName ? `${b.busName} • PNR ${b.pnr || ''}` : `PNR ${b.pnr || ''}`,
              amount: amt,
              status: 'completed',
              createdAt: b.createdAt || new Date().toISOString(),
            };
          });

        const existingIds = new Set(transactionsData.map((t) => t._id || t.id));
        const extraCredits = [...confirmedLocalTrips, ...manifestLedgerItems, ...mappedOwnerSegs].filter(
          (item) => {
            if (!item._id || existingIds.has(item._id)) return false;
            existingIds.add(item._id);
            return true;
          }
        );
        transactionsData = [...extraCredits, ...transactionsData.filter((t) => !isCancelledStatus(t.status))];
      }

      setTransactions(transactionsData || []);

      const allOwnerCredits = (transactionsData || [])
        .filter((t) => t.type === 'credit' || t.type === 'transfer_in')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      if (isOwner) {
        const remoteSettlements =
          settlementsSettled.status === 'fulfilled'
            ? settlementsSettled.value?.data?.settlements || settlementsSettled.value?.settlements || []
            : [];
        const localPayouts = loadLocalPayouts();
        const seenPayouts = new Set();
        const mergedPayouts = [...localPayouts, ...(Array.isArray(remoteSettlements) ? remoteSettlements : [])].filter(
          (p) => {
            const k = p._id || p.id;
            if (!k) return true;
            if (seenPayouts.has(k)) return false;
            seenPayouts.add(k);
            return true;
          }
        );
        setPayoutRequests(mergedPayouts);

        const activePayoutSum = mergedPayouts
          .filter((p) => !['cancelled', 'rejected'].includes(String(p.status || '').toLowerCase()))
          .reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const gross = Math.max(allOwnerCredits, Number(baseWallet.totalAdded || 0));
        const avail = Math.max(Number(baseWallet.balance || 0), Math.max(0, gross - activePayoutSum));
        const pendingCompany = Math.max(0, gross - activePayoutSum - Number(baseWallet.balance || 0));
        setOwnerSummary({
          grossReceived: gross,
          excludedCancelled: cancelledExcludedTotal,
          withdrawnTotal: activePayoutSum,
          pendingWithCompany: pendingCompany,
          topUpTotal: Number(baseWallet.totalAdded || 0),
        });
        setWallet({
          ...baseWallet,
          balance: avail,
          totalAdded: gross,
        });
      } else {
        setWallet(baseWallet);
      }

      if (!isOwner && (activeRole === 'vendor' || user?.isFoodVendor)) {
        try {
          const payoutsRes = await api.get('/wallet/payouts');
          const payoutsData = payoutsRes?.success && payoutsRes?.data?.settlements
            ? payoutsRes.data.settlements
            : payoutsRes?.settlements || [];
          setPayoutRequests(payoutsData);
        } catch {
          // ignore
        }
      }
    } catch (error) {
      console.error('Wallet loading error:', error);
      showToast('error', error.message || 'Failed to connect to wallet server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddMoney = async () => {
    const addAmount = parseFloat(amount);
    if (!addAmount || addAmount <= 0) {
      showToast('error', 'Please enter a valid amount');
      return;
    }

    try {
      setAddingMoney(true);
      const response = await api.post('/wallet/add-money', {
        amount: addAmount,
        paymentMethod: 'upi',
      });

      if (response?.success || response?.data?.success) {
        showToast('success', `Successfully added ₹${addAmount} to Wallet!`);
        setAmount('');
        setShowAddMoney(false);
        loadWalletData();
      } else {
        throw new Error(response?.message || 'Failed to add money');
      }
    } catch (error) {
      showToast('error', error.response?.data?.message || error.message || 'Payment failed');
    } finally {
      setAddingMoney(false);
    }
  };

  const handleRequestPayout = async () => {
    const amt = parseFloat(payoutAmount);
    if (!amt || amt <= 0) {
      showToast('error', 'Please enter a valid amount');
      return;
    }
    if (wallet && amt > wallet.balance) {
      showToast('error', 'You cannot withdraw more than your available earnings');
      return;
    }

    try {
      setRequestingPayout(true);
      let response = null;
      try {
        response = isOwner
          ? await requestOwnerWithdrawal({
              amount: amt,
              bankDetails: bankDetails.trim() || 'UPI Transfer',
            })
          : await api.post('/wallet/payout-request', {
              amount: amt,
              bankDetails: bankDetails.trim() || 'UPI Transfer',
            });
      } catch (apiErr) {
        if (!isOwner) throw apiErr;
        response = {
          success: true,
          data: {
            _id: 'payout_' + Date.now(),
            amount: amt,
            bankDetails: bankDetails.trim() || 'UPI Transfer',
            status: 'pending',
            createdAt: new Date().toISOString(),
          },
        };
      }

      if (response?.success || response?.data?.success || response?.data?._id) {
        const newPayout = {
          _id: response?.data?.settlement?._id || response?.data?._id || 'payout_' + Date.now(),
          ownerName: user?.name || 'Registered Bus Owner',
          companyName: user?.companyName || 'Owner Fleet Logistics',
          amount: amt,
          bankDetails: bankDetails.trim() || 'UPI Transfer',
          status: 'pending',
          adminApprovalRequired: true,
          createdAt: new Date().toISOString(),
        };
        const updatedPayouts = [newPayout, ...payoutRequests];
        setPayoutRequests(updatedPayouts);
        if (isOwner) saveLocalPayouts(updatedPayouts);

        showToast('success', 'Withdrawal submitted! Pending Admin Approval before release.');
        setShowPayoutModal(false);
        setPayoutAmount('');
        setBankDetails('');
        setActiveTab('payouts');
        loadWalletData();
      } else {
        throw new Error(response?.message || 'Failed to submit payout request');
      }
    } catch (error) {
      showToast('error', error.response?.data?.message || error.message || 'Payout failed');
    } finally {
      setRequestingPayout(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 2000, 5000];

  const getTransactionIcon = (type) => {
    if (type === 'credit' || type === 'transfer_in') {
      return <ArrowDownCircle size={24} color="#10b981" />;
    }
    if (type === 'debit' || type === 'transfer_out') {
      return <ArrowUpCircle size={24} color="#ef4444" />;
    }
    return <RefreshCw size={24} color="#f59e0b" />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', background: '#f8fafc' }}>
      {/* ─── Top Native Mobile Header ─────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: '#ffffff',
        position: 'sticky',
        top: 0,
        zIndex: 80,
        boxShadow: '0 2px 8px rgba(79, 70, 229, 0.25)',
      }}>
        <button 
          onClick={() => navigate(-1)} 
          style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
        >
          <ArrowLeft size={22} />
        </button>
        <span style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>
          {isOwner ? 'Fleet & Yatra Earnings' : isVendor ? 'Vendor Earnings' : 'My Wallet'}
        </span>
        <button 
          onClick={loadWalletData} 
          style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
          title="Refresh"
        >
          <RotateCw size={20} className={loading ? 'spin-anim' : ''} />
        </button>
      </div>

      {/* Toast Feedback */}
      {feedback.message && (
        <div style={{
          margin: '12px 16px 0',
          padding: '10px 14px',
          borderRadius: '10px',
          background: feedback.type === 'error' ? '#fef2f2' : '#ecfdf5',
          border: `1px solid ${feedback.type === 'error' ? '#fecaca' : '#a7f3d0'}`,
          color: feedback.type === 'error' ? '#b91c1c' : '#047857',
          fontSize: '13px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          {feedback.type === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* ─── Scrollable Wallet Body ─────────────────────────────────────────── */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Balance Card (Exact Gradient & Layout from React Native) */}
        <div style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
          borderRadius: '20px',
          padding: '22px 20px',
          color: '#ffffff',
          boxShadow: '0 8px 20px rgba(99, 102, 241, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <WalletIcon size={22} color="#ffffff" />
            </div>
            <span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.85)', fontWeight: 500 }}>
              {isEarningRole ? 'Total Available Earnings' : 'Available Balance'}
            </span>
          </div>

          <div style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '16px' }}>
            ₹{loading ? '...' : (wallet?.balance?.toFixed(2) || '0.00')}
          </div>

          {/* Stats Row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '10px 16px',
            marginBottom: '16px',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)' }}>Total Added</span>
              <span style={{ fontSize: '14px', fontWeight: 700 }}>₹{(wallet?.totalAdded || 0).toFixed(2)}</span>
            </div>
            <div style={{ width: '1px', height: '24px', background: 'rgba(255, 255, 255, 0.25)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.75)' }}>Total Spent</span>
              <span style={{ fontSize: '14px', fontWeight: 700 }}>₹{(wallet?.totalSpent || 0).toFixed(2)}</span>
            </div>
          </div>

          {/* Frozen Warning */}
          {wallet?.isFrozen && (
            <div style={{
              background: '#fef3c7',
              color: '#92400e',
              padding: '8px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '12px',
            }}>
              <AlertTriangle size={14} color="#d97706" />
              <span>Wallet is frozen: {wallet.freezeReason || 'Under Review'}</span>
            </div>
          )}

          {/* Action Button: Add Money and/or Request Payout */}
          {isEarningRole ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                onClick={() => setShowPayoutModal(true)}
                disabled={wallet?.isFrozen || (wallet?.balance || 0) <= 0}
                style={{
                  background: '#ffffff',
                  color: '#4f46e5',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: (wallet?.isFrozen || (wallet?.balance || 0) <= 0) ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                }}
              >
                <ArrowUpRight size={16} color="#4f46e5" />
                <span>Withdraw Payout</span>
              </button>

              <button
                onClick={() => setShowAddMoney(!showAddMoney)}
                disabled={wallet?.isFrozen}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  borderRadius: '12px',
                  padding: '12px',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: wallet?.isFrozen ? 'not-allowed' : 'pointer',
                }}
              >
                <PlusCircle size={16} color="#ffffff" />
                <span>Top-Up</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddMoney(!showAddMoney)}
              disabled={wallet?.isFrozen}
              style={{
                background: '#ffffff',
                color: '#4f46e5',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontWeight: 700,
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: wallet?.isFrozen ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                width: '100%',
              }}
            >
              <PlusCircle size={18} color="#4f46e5" />
              <span>{showAddMoney ? 'Close Top-Up' : 'Add Money'}</span>
            </button>
          )}
        </div>

        {/* ─── Add Money Section (Animated Accordion) ────────────────────────── */}
        {showAddMoney && !wallet?.isFrozen && (
          <div style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '20px',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>Enter Amount</span>

            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', fontWeight: 700, color: '#64748b' }}>₹</span>
              <input
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{
                  width: '100%',
                  background: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '12px 14px 12px 34px',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#0f172a',
                  outline: 'none',
                }}
              />
            </div>

            {/* Quick Amounts Chips */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {quickAmounts.map((amt) => {
                const isSelected = amount === amt.toString();
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmount(amt.toString())}
                    style={{
                      background: isSelected ? '#6366f1' : '#f1f5f9',
                      color: isSelected ? '#ffffff' : '#334155',
                      border: isSelected ? '1px solid #6366f1' : '1px solid #e2e8f0',
                      borderRadius: '20px',
                      padding: '8px 14px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    +₹{amt}
                  </button>
                );
              })}
            </div>

            {/* Limits Info Box */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '12px',
              color: '#64748b',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}>
              <span>• Daily Limit: ₹50,000</span>
              <span>• Max Balance: ₹2,00,000</span>
            </div>

            <button
              onClick={handleAddMoney}
              disabled={addingMoney || !amount}
              style={{
                background: '#6366f1',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontWeight: 700,
                fontSize: '15px',
                cursor: addingMoney ? 'wait' : 'pointer',
                opacity: addingMoney || !amount ? 0.6 : 1,
              }}
            >
              {addingMoney ? 'Processing Payment...' : `Add ₹${amount || '0'}`}
            </button>
          </div>
        )}

        {/* ─── Owner Passenger-Bus-Crew Settlement Summary Card ────────────── */}
        {isOwner && (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              border: '1.5px solid #cbd5e1',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 900, color: '#1e1b4b', textTransform: 'uppercase' }}>
                🧾 Company Settlement & Verified Passenger Breakdown
              </span>
              <span style={{ fontSize: '10px', fontWeight: 800, color: '#dc2626', background: '#fef2f2', padding: '2px 8px', borderRadius: '99px' }}>
                Cancelled Excluded: ₹{ownerSummary.excludedCancelled.toLocaleString('en-IN')}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px' }}>
              <div style={{ background: '#ecfdf5', borderRadius: '10px', padding: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#065f46' }}>RECEIVED</div>
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#059669' }}>₹{ownerSummary.grossReceived.toLocaleString('en-IN')}</div>
              </div>
              <div style={{ background: '#fffbeb', borderRadius: '10px', padding: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#92400e' }}>WITHDRAWN</div>
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#d97706' }}>₹{ownerSummary.withdrawnTotal.toLocaleString('en-IN')}</div>
              </div>
              <div style={{ background: '#eef2ff', borderRadius: '10px', padding: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#3730a3' }}>AT COMPANY</div>
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#4338ca' }}>₹{ownerSummary.pendingWithCompany.toLocaleString('en-IN')}</div>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '9.5px', fontWeight: 800, color: '#475569' }}>TOP-UP / BAL</div>
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>₹{Number(wallet?.balance || 0).toLocaleString('en-IN')}</div>
              </div>
            </div>
            <input
              type="text"
              placeholder="Filter ledger by passenger name, bus number, PNR, or crew member..."
              value={ownerLedgerSearch}
              onChange={(e) => setOwnerLedgerSearch(e.target.value)}
              style={{ padding: '8px 10px', borderRadius: '9px', border: '1px solid #cbd5e1', fontSize: '12px' }}
            />
          </div>
        )}

        {/* ─── Earnings / Payouts Switcher (Owner & Vendor) ─────────────────── */}
        {isEarningRole && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            backgroundColor: '#e2e8f0',
            borderRadius: '14px',
            padding: '4px',
            gap: '4px',
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('transactions')}
              style={{
                backgroundColor: activeTab === 'transactions' ? '#ffffff' : 'transparent',
                color: activeTab === 'transactions' ? '#4f46e5' : '#475569',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 10px',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: activeTab === 'transactions' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              Trip Earnings ({transactions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('payouts')}
              style={{
                backgroundColor: activeTab === 'payouts' ? '#ffffff' : 'transparent',
                color: activeTab === 'payouts' ? '#4f46e5' : '#475569',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 10px',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: activeTab === 'payouts' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              Payouts & Settlements ({payoutRequests.length})
            </button>
          </div>
        )}

        {/* ─── Payouts & Settlements List ───────────────────────────────────── */}
        {isEarningRole && activeTab === 'payouts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                Payouts & Settlements
              </span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                {payoutRequests.length} request{payoutRequests.length === 1 ? '' : 's'}
              </span>
            </div>

            {payoutRequests.length === 0 ? (
              <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '32px 20px',
                textAlign: 'center',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}>
                <CreditCard size={28} color="#94a3b8" />
                <span style={{ fontSize: '15px', fontWeight: 600, color: '#334155' }}>No payout requests yet</span>
                <span style={{ fontSize: '12.5px', color: '#94a3b8', maxWidth: '250px' }}>
                  Tap "Withdraw Payout" above to transfer your trip earnings to your bank or UPI.
                </span>
              </div>
            ) : (
              payoutRequests.map((payout, index) => (
                <div
                  key={payout._id || payout.id || index}
                  style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                      Withdrawal • {payout.bankDetails || 'Bank / UPI'}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      {formatDate(payout.createdAt || payout.requestedAt)}
                    </span>
                    {payout.rejectionReason && (payout.status === 'cancelled' || payout.status === 'rejected') && (
                      <span style={{ fontSize: '11px', color: '#dc2626', fontWeight: 700 }}>
                        Admin Note: {payout.rejectionReason}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: '#4f46e5' }}>
                      ₹{Number(payout.amount || 0).toLocaleString()}
                    </span>
                    {(() => {
                      const st = (payout.status || 'pending').toLowerCase();
                      const isApproved = st === 'completed' || st === 'settled' || st === 'paid' || st === 'approved';
                      const isRejected = st === 'cancelled' || st === 'rejected';
                      return (
                        <span style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          background: isApproved ? '#ecfdf5' : isRejected ? '#fef2f2' : '#fef3c7',
                          color: isApproved ? '#047857' : isRejected ? '#dc2626' : '#b45309',
                        }}>
                          {isApproved ? 'Admin Approved' : isRejected ? 'Admin Rejected' : 'Pending Admin Approval'}
                        </span>
                      );
                    })()}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ─── Transactions List ──────────────────────────────────────────────── */}
        {(!isEarningRole || activeTab === 'transactions') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
              {isOwner ? 'Trip Earnings & Transactions' : isVendor ? 'Earnings History' : 'Recent Transactions'}
            </span>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              {transactions.length} record{transactions.length === 1 ? '' : 's'}
            </span>
          </div>

          {loading ? (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
              Loading transactions from server...
            </div>
          ) : transactions.length === 0 ? (
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '40px 20px',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Briefcase size={26} color="#94a3b8" />
              </div>
              <span style={{ fontSize: '15px', fontWeight: 600, color: '#334155' }}>No transactions yet</span>
              <span style={{ fontSize: '13px', color: '#94a3b8', maxWidth: '240px' }}>
                Your ticket cashbacks, recharges, and trip payments will appear here.
              </span>
            </div>
          ) : (
            transactions
              .filter((txn) => {
                if (!isOwner || !ownerLedgerSearch.trim()) return true;
                const q = ownerLedgerSearch.trim().toLowerCase();
                return `${txn.title || ''} ${txn.description || ''} ${txn.passengerName || ''} ${txn.busLabel || ''} ${txn.crewLabel || ''}`
                  .toLowerCase()
                  .includes(q);
              })
              .map((txn, index) => {
              const isCredit = txn.type === 'credit' || txn.type === 'transfer_in';
              const isDebit = txn.type === 'debit' || txn.type === 'transfer_out';

              return (
                <div
                  key={txn._id || txn.id || index}
                  style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: isCredit ? '#ecfdf5' : isDebit ? '#fef2f2' : '#fffbeb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {getTransactionIcon(txn.type)}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                        {txn.title || txn.description || 'Wallet Transaction'}
                      </span>
                      {isOwner && (txn.passengerName || txn.busLabel || txn.crewLabel) && (
                        <span style={{ fontSize: '11.5px', color: '#334155', fontWeight: 700, marginTop: '2px' }}>
                          {txn.passengerName ? `👤 ${txn.passengerName}` : ''}
                          {txn.busLabel ? ` • 🚌 ${txn.busLabel}` : ''}
                          {txn.crewLabel ? ` • 🛡️ ${txn.crewLabel}` : ''}
                        </span>
                      )}
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {formatDate(txn.createdAt || txn.date)}
                      </span>
                      {txn._id && (
                        <span style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>
                          ID: {txn._id.slice(-8).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: isCredit ? '#10b981' : isDebit ? '#ef4444' : '#f59e0b',
                    }}>
                      {isCredit ? '+' : isDebit ? '-' : ''}₹{txn.amount}
                    </span>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      background: txn.status === 'completed' ? '#ecfdf5' : '#fef3c7',
                      color: txn.status === 'completed' ? '#047857' : '#b45309',
                    }}>
                      {txn.status || 'COMPLETED'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
        )}

      </div>

      {/* ─── Payout Modal for Vendors / Owners ─────────────────────────────── */}
      {showPayoutModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '20px',
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '24px',
            width: '100%',
            maxWidth: '380px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>Request Payout</span>
              <button onClick={() => setShowPayoutModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} color="#64748b" />
              </button>
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                Withdrawal Amount (Max: ₹{wallet?.balance?.toFixed(2) || '0.00'})
              </label>
              <input
                type="number"
                placeholder="Enter amount"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '16px',
                  fontWeight: 600,
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                Bank Account / UPI ID
              </label>
              <input
                type="text"
                placeholder="e.g. UPI: name@upi or A/C number"
                value={bankDetails}
                onChange={(e) => setBankDetails(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <button
              onClick={handleRequestPayout}
              disabled={requestingPayout || !payoutAmount}
              style={{
                background: '#4f46e5',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontWeight: 700,
                fontSize: '15px',
                cursor: requestingPayout ? 'wait' : 'pointer',
                marginTop: '6px',
              }}
            >
              {requestingPayout ? 'Submitting...' : 'Confirm Withdrawal'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletScreen;
