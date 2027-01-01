// ==================== src/components/RefundTrackerBadge.jsx ====================
import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, Clock, AlertCircle, Landmark, Wallet } from 'lucide-react';
import { syncBookingRefundStatus } from '../services/bookingService';

/**
 * Displays real-time cancellation -> Razorpay Bank/UPI refund progress
 * with RRN/ARN bank reference and a live "Refresh Bank Status" action.
 */
const RefundTrackerBadge = ({
  booking,
  bookingType = 'yatra', // 'yatra' | 'bus'
  onRefundUpdated,
  dark = false,
}) => {
  const [syncing, setSyncing] = useState(false);
  const [liveRefund, setLiveRefund] = useState(null);
  const [syncNote, setSyncNote] = useState('');

  if (!booking) return null;

  const refundStatus = liveRefund?.status || booking.refundStatus || 'initiated';
  const refundMethod = liveRefund?.refundMethod || booking.refundMethod || (booking.paymentMethod === 'wallet' ? 'wallet' : 'razorpay_original_source');
  const razorpayRefundId = liveRefund?.gatewayRefId || booking.razorpayRefundId || '';
  const bankRef = liveRefund?.bankTransactionId || booking.bankReferenceNumber || '';
  const refundSpeed = liveRefund?.speedProcessed || booking.refundSpeed || 'normal';
  const etaText =
    liveRefund?.estimatedSettlementText ||
    (refundMethod === 'wallet'
      ? 'Credited instantly to NightBus Wallet'
      : refundStatus === 'completed' || refundStatus === 'processed'
        ? 'Credited to original Bank / UPI'
        : refundSpeed === 'instant' || refundSpeed === 'optimum'
          ? 'Instant UPI / IMPS (within minutes)'
          : '5-7 business days to original Bank / UPI');

  const amount = Number(booking.refundAmount ?? booking.partialRefundAmount ?? 0);
  const fee = Number(booking.cancellationFee ?? 0);
  const origPaid = Number(booking.originalPaidAmount ?? (amount + fee) ?? booking.amount ?? 0);
  const percent = booking.refundPercent ?? booking.refundPercentage ?? (origPaid > 0 ? Math.round((amount / origPaid) * 100) : 0);
  const processedBy =
    liveRefund?.processedBy ||
    booking.refundProcessedBy ||
    (booking.cancelledBy === 'admin'
      ? 'NightBus Support Desk (Admin)'
      : booking.cancelledBy === 'owner'
        ? 'Bus Operator Desk'
        : 'Automated NightBus Refund System');
  const destinationLabel =
    liveRefund?.refundDestination ||
    booking.refundDestination ||
    (refundMethod === 'wallet'
      ? 'NightBus App Wallet (Instant Credit)'
      : `Original Payment Source (${booking.paymentMethod ? String(booking.paymentMethod).toUpperCase() : 'Razorpay / UPI / Bank'})`);
  const cancelledAtText = booking.cancelledAt
    ? new Date(booking.cancelledAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : 'At Cancellation';
  const isZeroRefund = amount <= 0;
  const isCompleted = refundStatus === 'completed' || refundStatus === 'processed';
  const isFailed = refundStatus === 'failed';
  const isWallet = refundMethod === 'wallet';
  const isLiveMongoId = /^[0-9a-fA-F]{24}$/.test(String(booking._id || ''));

  if (isZeroRefund) {
    return (
      <div style={{
        width: '100%',
        backgroundColor: dark ? 'rgba(15, 23, 42, 0.72)' : '#fef2f2',
        border: dark ? '1px solid rgba(248, 113, 113, 0.35)' : '1px solid #fecaca',
        borderRadius: '12px',
        padding: '10px 12px',
        fontSize: '11.5px',
        color: dark ? '#fca5a5' : '#991b1b',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap',
      }}>
        <span style={{ fontWeight: 800 }}>
          Cancelled • ₹0 Refund Applicable ({percent || 0}% under policy)
        </span>
        <span style={{
          fontSize: '10px',
          fontWeight: 800,
          padding: '2px 8px',
          borderRadius: '999px',
          backgroundColor: dark ? 'rgba(255,255,255,0.1)' : '#fee2e2',
          color: dark ? '#fecaca' : '#b91c1c',
        }}>
          No Refund Due
        </span>
      </div>
    );
  }

  const handleSyncStatus = async () => {
    if (!isLiveMongoId || syncing) return;
    setSyncing(true);
    setSyncNote('');
    try {
      const res = await syncBookingRefundStatus(bookingType, booking._id);
      if (res?.success && res?.data) {
        setLiveRefund(res.data);
        setSyncNote(res.data.status === 'completed' ? 'Bank/UPI credit confirmed!' : 'Synced live with Razorpay.');
        if (onRefundUpdated) onRefundUpdated(res.data);
      }
    } catch (err) {
      setSyncNote(err?.message || 'Status already up to date.');
    } finally {
      setSyncing(false);
    }
  };

  const steps = [
    { key: 'cancelled', label: 'Cancelled', done: true },
    { key: 'initiated', label: isWallet ? 'Wallet Refund' : 'Gateway Initiated', done: true },
    {
      key: 'settlement',
      label: isWallet ? 'Wallet Credited' : isCompleted ? 'Bank / UPI Credited' : isFailed ? 'Bank Failed' : 'Bank Clearing',
      done: isCompleted,
      active: !isCompleted && !isFailed,
      failed: isFailed,
    },
  ];

  const bg = dark
    ? 'rgba(15, 23, 42, 0.72)'
    : isCompleted
      ? '#ecfdf5'
      : isFailed
        ? '#fef2f2'
        : '#f8fafc';
  const border = dark
    ? '1px solid rgba(148, 163, 184, 0.28)'
    : isCompleted
      ? '1px solid #a7f3d0'
      : isFailed
        ? '1px solid #fecaca'
        : '1px solid #e2e8f0';
  const textPrimary = dark ? '#f8fafc' : '#0f172a';
  const textMuted = dark ? '#94a3b8' : '#475569';

  return (
    <div style={{
      width: '100%',
      backgroundColor: bg,
      border,
      borderRadius: '12px',
      padding: '10px 12px',
      fontSize: '11.5px',
      color: textPrimary,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800 }}>
          {isFailed ? (
            <AlertCircle size={15} color="#dc2626" />
          ) : isCompleted ? (
            <CheckCircle2 size={15} color="#059669" />
          ) : (
            <Clock size={15} color="#4f46e5" />
          )}
          <span>
            Refund ₹{Number(amount).toLocaleString()} {percent ? `(${percent}%)` : ''} •{' '}
            {isCompleted ? 'Settled' : isFailed ? 'Failed' : 'In Progress'}
          </span>
        </div>

        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: '2px 8px',
          borderRadius: '999px',
          fontSize: '10px',
          fontWeight: 800,
          backgroundColor: isWallet ? '#eef2ff' : '#e0f2fe',
          color: isWallet ? '#4338ca' : '#0369a1',
        }}>
          {isWallet ? <Wallet size={11} /> : <Landmark size={11} />}
          {isWallet ? 'NightBus Wallet' : 'Original Bank / UPI'}
        </span>
      </div>

      {/* 3-Step Horizontal Lifecycle */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', alignItems: 'center' }}>
        {steps.map((s) => (
          <div key={s.key} style={{
            padding: '5px 6px',
            borderRadius: '8px',
            backgroundColor: s.failed
              ? (dark ? 'rgba(220,38,38,0.2)' : '#fee2e2')
              : s.done
                ? (dark ? 'rgba(16,185,129,0.2)' : '#d1fae5')
                : s.active
                  ? (dark ? 'rgba(99,102,241,0.2)' : '#e0e7ff')
                  : (dark ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
            color: s.failed
              ? (dark ? '#fca5a5' : '#991b1b')
              : s.done
                ? (dark ? '#6ee7b7' : '#065f46')
                : (dark ? '#c7d2fe' : '#3730a3'),
            fontSize: '10px',
            fontWeight: 800,
            textAlign: 'center',
          }}>
            {s.done ? '✓ ' : s.failed ? '✕ ' : '⏳ '}
            {s.label}
          </div>
        ))}
      </div>

      {/* Full Refund Audit Trail: Who, What Happened, Where It Went */}
      <div style={{
        backgroundColor: dark ? 'rgba(255,255,255,0.05)' : '#ffffff',
        border: dark ? '1px solid rgba(148,163,184,0.2)' : '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '8px 10px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '6px 10px',
        fontSize: '10.5px',
        color: textMuted,
      }}>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>Processed By</div>
          <div style={{ fontWeight: 800, color: textPrimary }}>{processedBy}</div>
        </div>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>Refund Destination</div>
          <div style={{ fontWeight: 800, color: isWallet ? '#4338ca' : '#0369a1' }}>{destinationLabel}</div>
        </div>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>Fare Breakdown</div>
          <div style={{ fontWeight: 700, color: textPrimary }}>
            Paid ₹{origPaid.toLocaleString()} − Fee ₹{fee.toLocaleString()} = <strong style={{ color: '#059669' }}>₹{amount.toLocaleString()}</strong>
          </div>
        </div>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', opacity: 0.75 }}>What Happened</div>
          <div style={{ fontWeight: 700, color: textPrimary }}>
            {booking.cancellationReason || 'Ticket Cancelled'} • {cancelledAtText}
          </div>
        </div>
      </div>

      {/* Metadata Row: Razorpay Refund ID, Bank RRN/ARN, ETA */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'space-between', alignItems: 'center', fontSize: '10.5px', color: textMuted }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span>ETA: <strong>{etaText}</strong></span>
          {razorpayRefundId && (
            <span>Gateway Ref: <code>{razorpayRefundId}</code></span>
          )}
          {bankRef && (
            <span style={{ color: '#059669', fontWeight: 700 }}>Bank / UPI Ref (RRN/ARN): <code>{bankRef}</code></span>
          )}
          {syncNote && <span style={{ color: '#4f46e5', fontWeight: 700 }}>{syncNote}</span>}
        </div>

        {isLiveMongoId && !isWallet && (!isCompleted || !bankRef) && (
          <button
            type="button"
            onClick={handleSyncStatus}
            disabled={syncing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: '8px',
              border: '1px solid #c7d2fe',
              backgroundColor: '#eef2ff',
              color: '#4338ca',
              fontSize: '10.5px',
              fontWeight: 800,
              cursor: syncing ? 'not-allowed' : 'pointer',
            }}
          >
            <RefreshCw size={12} />
            {syncing ? 'Checking...' : isCompleted ? 'Fetch Bank RRN' : 'Check Bank Status'}
          </button>
        )}
      </div>
    </div>
  );
};

export default RefundTrackerBadge;
