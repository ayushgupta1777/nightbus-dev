// ==================== src/components/RentalChatModal.jsx ====================
import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Send,
  ShieldCheck,
  IndianRupee,
  QrCode,
  Banknote,
  CreditCard,
  CheckCircle2,
  Calendar,
  Sparkles,
  Car,
  Copy,
  Check,
  Upload
} from 'lucide-react';

export const formatPrettyDateTime = (dateStr, timeStr) => {
  if (!dateStr) return timeStr || 'Flexible Schedule';
  let prettyDate = dateStr;
  try {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      prettyDate = parsed.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  } catch {}
  if (!timeStr) return prettyDate;

  let prettyTime = timeStr;
  if (/^\d{2}:\d{2}$/.test(timeStr)) {
    const [hh, mm] = timeStr.split(':').map(Number);
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const hour12 = hh % 12 === 0 ? 12 : hh % 12;
    prettyTime = `${String(hour12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${suffix}`;
  }
  return `${prettyDate} • ${prettyTime}`;
};

const RentalChatModal = ({ thread, onClose, onUpdateThread }) => {
  const [roleView, setRoleView] = useState('customer'); // 'customer' | 'partner'
  const [messageText, setMessageText] = useState('');
  const [offerAmountInput, setOfferAmountInput] = useState('');
  const [utrInput, setUtrInput] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Driver / Company QR & Payment Setup state
  const [partnerName, setPartnerName] = useState(thread?.partnerProfile?.name || 'Verified Operator / Driver');
  const [partnerUpi, setPartnerUpi] = useState(thread?.partnerProfile?.upiId || 'nightbus.partner@upi');
  const partnerGatewayLabel = thread?.partnerProfile?.gatewayLabel || 'NightBus Instant UPI / Razorpay';
  const [customQrImage, setCustomQrImage] = useState(thread?.partnerProfile?.customQrImage || '');
  const [showQrSetup, setShowQrSetup] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread?.messages?.length]);

  if (!thread) return null;

  const agreedAmount = thread.agreedAmount || thread.latestQuote || thread.maxBudgetNum || 2500;
  const upiUri = `upi://pay?pa=${encodeURIComponent(partnerUpi || 'nightbus.partner@upi')}&pn=${encodeURIComponent(
    partnerName || 'NightBus Partner'
  )}&am=${encodeURIComponent(agreedAmount)}&cu=INR&tn=${encodeURIComponent(`NightBus ${thread.id}`)}`;

  const appendMessages = (newMsgs, extraPatch = {}) => {
    const updated = {
      ...thread,
      ...extraPatch,
      messages: [...(thread.messages || []), ...newMsgs],
      updatedAt: new Date().toISOString(),
    };
    onUpdateThread(updated);
  };

  const handleSendText = (e) => {
    e.preventDefault();
    const text = messageText.trim();
    if (!text) return;
    appendMessages([
      {
        id: `msg-${Date.now()}`,
        sender: roleView,
        senderName: roleView === 'customer' ? 'You (Customer)' : partnerName,
        type: 'text',
        text,
        timestamp: new Date().toISOString(),
      },
    ]);
    setMessageText('');
  };

  const handleSendBudgetOffer = () => {
    const amt = Number(String(offerAmountInput).replace(/[^\d]/g, ''));
    if (!amt || amt <= 0) return;

    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: roleView,
          senderName: roleView === 'customer' ? 'You (Customer)' : partnerName,
          type: 'quote',
          amount: amt,
          text:
            roleView === 'customer'
              ? `Customer budget proposal: ₹${amt.toLocaleString('en-IN')}`
              : `${partnerName} sent quote offer: ₹${amt.toLocaleString('en-IN')}`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        latestQuote: amt,
        status: thread.paymentStatus === 'paid' || thread.paymentStatus === 'cash_confirmed' ? thread.status : 'negotiating',
      }
    );
    setOfferAmountInput('');
  };

  const handleAcceptBudget = (amt) => {
    const finalAmt = Number(amt) || agreedAmount;
    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: 'system',
          senderName: 'NightBus Deal Desk',
          type: 'deal_locked',
          amount: finalAmt,
          text: `Budget finalized at ₹${finalAmt.toLocaleString('en-IN')}. Choose UPI QR, Online Payment, or Cash below to confirm booking!`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        agreedAmount: finalAmt,
        latestQuote: finalAmt,
        status: 'budget_agreed',
      }
    );
  };

  const handleSavePartnerQrAndPost = () => {
    const updatedProfile = {
      name: partnerName.trim() || 'Verified Operator / Driver',
      upiId: partnerUpi.trim() || 'nightbus.partner@upi',
      gatewayLabel: partnerGatewayLabel.trim() || 'NightBus Instant UPI / Razorpay',
      customQrImage,
    };
    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: 'partner',
          senderName: updatedProfile.name,
          type: 'payment_card',
          amount: agreedAmount,
          upiId: updatedProfile.upiId,
          gatewayLabel: updatedProfile.gatewayLabel,
          customQrImage: updatedProfile.customQrImage,
          text: `${updatedProfile.name} shared Company/Driver Payment QR & Cash/Online options for ₹${agreedAmount.toLocaleString('en-IN')}.`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        partnerProfile: updatedProfile,
        paymentCardShared: true,
      }
    );
    setShowQrSetup(false);
  };

  const handleCustomQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomQrImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePayQrConfirmed = () => {
    const refText = utrInput.trim() || `UPI${Date.now().toString().slice(-8)}`;
    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: 'customer',
          senderName: 'You (Customer)',
          type: 'payment_receipt',
          method: 'qr_upi',
          amount: agreedAmount,
          refId: refText,
          text: `Paid ₹${agreedAmount.toLocaleString('en-IN')} via Company/Driver UPI QR (Ref: ${refText}).`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        agreedAmount,
        paymentMethod: 'qr_upi',
        paymentStatus: 'paid',
        paymentRef: refText,
        status: 'confirmed',
      }
    );
    setUtrInput('');
  };

  const handlePayGateway = () => {
    const refText = `NBG-${Date.now().toString().slice(-7)}`;
    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: 'customer',
          senderName: 'You (Customer)',
          type: 'payment_receipt',
          method: 'online_gateway',
          amount: agreedAmount,
          refId: refText,
          text: `Online Payment Gateway verified for ₹${agreedAmount.toLocaleString('en-IN')} (Txn: ${refText}).`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        agreedAmount,
        paymentMethod: 'online_gateway',
        paymentStatus: 'paid',
        paymentRef: refText,
        status: 'confirmed',
      }
    );
  };

  const handleSelectCash = () => {
    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: 'customer',
          senderName: 'You (Customer)',
          type: 'payment_receipt',
          method: 'cash',
          amount: agreedAmount,
          refId: 'CASH-ON-SPOT',
          text: `Cash Payment selected — Customer will pay ₹${agreedAmount.toLocaleString('en-IN')} directly on pickup/arrival.`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        agreedAmount,
        paymentMethod: 'cash',
        paymentStatus: 'cash_confirmed',
        paymentRef: 'CASH-ON-SPOT',
        status: 'confirmed',
      }
    );
  };

  const handleCopyUpi = () => {
    try {
      navigator.clipboard?.writeText(partnerUpi);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {}
  };

  const isCompleted = thread.paymentStatus === 'paid' || thread.paymentStatus === 'cash_confirmed';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '540px',
          height: '90vh',
          maxHeight: '780px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.45)',
        }}
      >
        {/* Colorful Gradient Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #4338ca 0%, #6d28d9 55%, #db2777 100%)',
            color: '#ffffff',
            padding: '14px 16px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 900,
                    background: 'rgba(255,255,255,0.2)',
                    padding: '2px 8px',
                    borderRadius: '99px',
                    letterSpacing: '0.03em',
                  }}
                >
                  {thread.id}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    background: 'rgba(16, 185, 129, 0.25)',
                    border: '1px solid rgba(167, 243, 208, 0.45)',
                    padding: '2px 8px',
                    borderRadius: '99px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <ShieldCheck size={11} /> Private Chat (Phone Hidden)
                </span>
              </div>
              <h3 style={{ margin: '6px 0 2px', fontSize: '16px', fontWeight: 900, color: '#ffffff' }}>
                {thread.title}
              </h3>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} /> {formatPrettyDateTime(thread.date, thread.time)}
                </span>
                {thread.location && <span>📍 {thread.location}</span>}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <X size={17} />
            </button>
          </div>

          {/* Role Toggle & Budget Strip */}
          <div
            style={{
              marginTop: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
              background: 'rgba(15, 23, 42, 0.25)',
              padding: '8px 10px',
              borderRadius: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', fontSize: '11.5px' }}>
              <div>
                <div style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.75)' }}>Customer Max Budget</div>
                <div style={{ fontWeight: 900 }}>
                  {thread.maxBudgetNum ? `₹${thread.maxBudgetNum.toLocaleString('en-IN')}` : 'Open'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.75)' }}>Deal / Quote</div>
                <div style={{ fontWeight: 900, color: '#fde68a' }}>
                  ₹{agreedAmount.toLocaleString('en-IN')} {thread.agreedAmount ? '✓' : '(Est)'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.16)', borderRadius: '99px', padding: '2px' }}>
              <button
                type="button"
                onClick={() => setRoleView('customer')}
                style={{
                  border: 'none',
                  borderRadius: '99px',
                  padding: '4px 9px',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: roleView === 'customer' ? '#ffffff' : 'transparent',
                  color: roleView === 'customer' ? '#4338ca' : '#ffffff',
                }}
              >
                👤 Customer
              </button>
              <button
                type="button"
                onClick={() => setRoleView('partner')}
                style={{
                  border: 'none',
                  borderRadius: '99px',
                  padding: '4px 9px',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: roleView === 'partner' ? '#ffffff' : 'transparent',
                  color: roleView === 'partner' ? '#4338ca' : '#ffffff',
                }}
              >
                🚕 Driver / Co.
              </button>
            </div>
          </div>
        </div>

        {/* Driver / Company QR & Payment Setup Bar (when in Driver/Co. View or toggled) */}
        {roleView === 'partner' && (
          <div style={{ background: '#fffbeb', borderBottom: '1px solid #fde68a', padding: '10px 14px', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#92400e', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Car size={14} /> Partner Payment & QR Controls
              </span>
              <button
                type="button"
                onClick={() => setShowQrSetup((v) => !v)}
                style={{
                  background: '#f59e0b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {showQrSetup ? 'Hide QR Setup' : 'Set / Push Company QR to Chat'}
              </button>
            </div>

            {showQrSetup && (
              <div style={{ marginTop: '8px', display: 'grid', gap: '7px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Driver / Company Name"
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    style={{ padding: '7px 9px', borderRadius: '8px', border: '1px solid #fcd34d', fontSize: '12px' }}
                  />
                  <input
                    type="text"
                    placeholder="UPI ID (e.g. cab@upi)"
                    value={partnerUpi}
                    onChange={(e) => setPartnerUpi(e.target.value)}
                    style={{ padding: '7px 9px', borderRadius: '8px', border: '1px solid #fcd34d', fontSize: '12px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <label
                    style={{
                      background: '#ffffff',
                      border: '1px dashed #d97706',
                      borderRadius: '8px',
                      padding: '5px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#92400e',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Upload size={12} /> {customQrImage ? 'QR Image Ready ✓' : 'Upload Own QR Image (Optional)'}
                    <input type="file" accept="image/*" onChange={handleCustomQrUpload} style={{ display: 'none' }} />
                  </label>
                  <button
                    type="button"
                    onClick={handleSavePartnerQrAndPost}
                    style={{
                      marginLeft: 'auto',
                      background: '#059669',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Send QR & Pay Card in Chat
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Messages Feed */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '14px',
            backgroundColor: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {(thread.messages || []).map((msg) => {
            const isCust = msg.sender === 'customer';
            const isSystem = msg.sender === 'system';

            if (msg.type === 'quote') {
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isCust ? 'flex-end' : 'flex-start',
                    maxWidth: '86%',
                    background: isCust ? 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)' : 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                    border: isCust ? '1.5px solid #818cf8' : '1.5px solid #34d399',
                    borderRadius: '16px',
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontSize: '10px', fontWeight: 800, color: '#475569' }}>{msg.senderName}</div>
                  <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a', margin: '3px 0' }}>
                    ₹{Number(msg.amount).toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#334155' }}>{msg.text}</div>
                  {!thread.agreedAmount && (
                    <button
                      type="button"
                      onClick={() => handleAcceptBudget(msg.amount)}
                      style={{
                        marginTop: '8px',
                        background: '#059669',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '5px 10px',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      ✓ Accept & Lock ₹{Number(msg.amount).toLocaleString('en-IN')}
                    </button>
                  )}
                </div>
              );
            }

            if (msg.type === 'deal_locked' || msg.type === 'payment_receipt') {
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: 'center',
                    width: '94%',
                    background: msg.type === 'payment_receipt' ? '#ecfdf5' : '#eff6ff',
                    border: msg.type === 'payment_receipt' ? '1.5px solid #10b981' : '1.5px solid #60a5fa',
                    borderRadius: '14px',
                    padding: '10px 12px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 900, color: msg.type === 'payment_receipt' ? '#065f46' : '#1e40af' }}>
                    {msg.type === 'payment_receipt' ? '✅ Payment Confirmed in Chat' : '🤝 Final Budget Locked'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#1e293b', marginTop: '3px' }}>{msg.text}</div>
                </div>
              );
            }

            if (msg.type === 'payment_card') {
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: 'flex-start',
                    width: '94%',
                    background: '#ffffff',
                    border: '2px solid #8b5cf6',
                    borderRadius: '16px',
                    padding: '12px',
                    boxShadow: '0 6px 16px rgba(109, 40, 217, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#5b21b6', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <QrCode size={14} /> {msg.senderName} • Pay via QR / Cash
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 900, color: '#059669' }}>
                      ₹{agreedAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#475569' }}>{msg.text}</div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                style={{
                  alignSelf: isSystem ? 'center' : isCust ? 'flex-end' : 'flex-start',
                  maxWidth: isSystem ? '94%' : '82%',
                  backgroundColor: isSystem ? '#f1f5f9' : isCust ? '#4f46e5' : '#ffffff',
                  color: isSystem ? '#334155' : isCust ? '#ffffff' : '#0f172a',
                  border: isCust ? 'none' : '1px solid #e2e8f0',
                  borderRadius: isCust ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  padding: '9px 12px',
                  boxShadow: '0 2px 6px rgba(15,23,42,0.04)',
                }}
              >
                {!isSystem && (
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      opacity: isCust ? 0.85 : 0.65,
                      marginBottom: '2px',
                    }}
                  >
                    {msg.senderName}
                  </div>
                )}
                <div style={{ fontSize: '12.5px', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{msg.text}</div>
              </div>
            );
          })}

          {/* Embedded Interactive In-Chat Payment Panel (Always accessible right inside chat!) */}
          <div
            style={{
              background: isCompleted
                ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)',
              border: isCompleted ? '2px solid #10b981' : '1.5px solid #c4b5fd',
              borderRadius: '18px',
              padding: '12px',
              marginTop: '4px',
            }}
          >
            {isCompleted ? (
              <div style={{ textAlign: 'center', padding: '6px' }}>
                <CheckCircle2 size={28} color="#059669" style={{ marginBottom: '4px' }} />
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#065f46' }}>
                  Booking Confirmed • {thread.paymentMethod === 'cash' ? 'Cash on Arrival' : thread.paymentMethod === 'qr_upi' ? 'UPI QR Paid' : 'Online Payment Paid'}
                </div>
                <div style={{ fontSize: '11.5px', color: '#047857', marginTop: '2px' }}>
                  Amount: ₹{agreedAmount.toLocaleString('en-IN')} • Ref: {thread.paymentRef}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 900, color: '#4c1d95', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={14} color="#7c3aed" /> In-Chat Payment System (Company / Driver QR, Online or Cash)
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#059669', background: '#d1fae5', padding: '2px 8px', borderRadius: '99px' }}>
                    Payable: ₹{agreedAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Live Company / Driver QR Block */}
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '10px',
                    marginBottom: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ background: '#ffffff', padding: '6px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                    {customQrImage ? (
                      <img src={customQrImage} alt="Partner Payment QR" style={{ width: '88px', height: '88px', objectFit: 'contain' }} />
                    ) : (
                      <QRCodeSVG value={upiUri} size={88} includeMargin={false} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#0f172a' }}>
                      {partnerName} • Scan QR to Pay
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                      <code style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '6px', color: '#334155' }}>
                        {partnerUpi}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        style={{ background: '#eef2ff', border: 'none', borderRadius: '6px', padding: '2px 7px', fontSize: '10.5px', fontWeight: 800, color: '#4338ca', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                      >
                        {copiedUpi ? <Check size={11} /> : <Copy size={11} />} {copiedUpi ? 'Copied' : 'Copy UPI'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                      <input
                        type="text"
                        placeholder="Optional UTR / Ref #"
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value)}
                        style={{ flex: 1, minWidth: '90px', padding: '6px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                      />
                      <button
                        type="button"
                        onClick={handlePayQrConfirmed}
                        style={{
                          background: '#4f46e5',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          fontSize: '11px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        I Paid via QR
                      </button>
                    </div>
                  </div>
                </div>

                {/* Online Gateway + Cash Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handlePayGateway}
                    style={{
                      background: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '11px',
                      padding: '9px 10px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <CreditCard size={14} /> Pay Online (Gateway)
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectCash}
                    style={{
                      background: '#ffffff',
                      color: '#065f46',
                      border: '2px solid #10b981',
                      borderRadius: '11px',
                      padding: '9px 10px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Banknote size={15} /> Pay Cash on Spot
                  </button>
                </div>
              </div>
            )}
          </div>

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Negotiation Offer Bar + Chat Input */}
        <div style={{ borderTop: '1px solid #e2e8f0', background: '#ffffff', padding: '10px 12px', flexShrink: 0 }}>
          {/* Quick Budget Offer Bar */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <IndianRupee size={13} color="#059669" style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="number"
                placeholder={roleView === 'customer' ? 'Propose your budget (₹)...' : 'Send driver/company quote (₹)...'}
                value={offerAmountInput}
                onChange={(e) => setOfferAmountInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 26px',
                  borderRadius: '10px',
                  border: '1.5px solid #cbd5e1',
                  fontSize: '12px',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <button
              type="button"
              onClick={handleSendBudgetOffer}
              style={{
                background: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '7px 12px',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {roleView === 'customer' ? 'Send Budget' : 'Send Quote'}
            </button>
            {!thread.agreedAmount && (
              <button
                type="button"
                onClick={() => handleAcceptBudget(agreedAmount)}
                style={{
                  background: '#eef2ff',
                  color: '#3730a3',
                  border: '1px solid #a5b4fc',
                  borderRadius: '10px',
                  padding: '7px 10px',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Lock ₹{agreedAmount}
              </button>
            )}
          </div>

          <form onSubmit={handleSendText} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder={
                roleView === 'customer'
                  ? 'Type message in private chat (no phone needed)...'
                  : 'Reply as Driver / Operator...'
              }
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: '12px',
                border: '1.5px solid #cbd5e1',
                fontSize: '13px',
              }}
            />
            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '0 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Send size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RentalChatModal;
