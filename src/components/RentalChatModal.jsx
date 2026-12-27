// ==================== src/components/RentalChatModal.jsx ====================
import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useLanguage } from '../context/LanguageContext';
import { getRentalUi } from '../i18n/rentalTranslations';
import BusSwitchRatingWidget from './BusSwitchRatingWidget';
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
  Upload,
  MapPin,
  Navigation,
  Camera,
  ListChecks,
  Plus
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

const DEFAULT_PARTNER_RATE_MENU = {
  wash: [
    { label: 'Full Bus Exterior Body Wash', price: '600' },
    { label: 'Deep Interior & Seat Vacuum/Clean', price: '450' },
    { label: 'Front Windshield & Cabin Wash', price: '200' },
    { label: 'Foam & Shampoo Pressure Wash', price: '350' },
    { label: 'Underbody Water Jet Wash', price: '300' },
    { label: 'Body Wax & Tyre Polish', price: '250' },
  ],
  tyre: [
    { label: 'On-Spot Highway Dispatch Fee', price: '300' },
    { label: 'Heavy Tubeless / Tube Puncture Repair', price: '450' },
    { label: 'Nitrogen (N₂) Air Filling & Check', price: '150' },
  ],
  taxi: [
    { label: 'Base Trip / Pickup Charge', price: '800' },
    { label: 'Driver Allowance', price: '300' },
    { label: 'Toll / Parking Estimate', price: '200' },
  ],
  default: [
    { label: 'Base Service Package', price: '1200' },
    { label: 'Additional / Custom Requirement', price: '400' },
  ],
};

const RentalChatModal = ({ thread, onClose, onUpdateThread }) => {
  const { language } = useLanguage();
  const rui = getRentalUi(language);
  const [roleView, setRoleView] = useState('customer'); // 'customer' | 'partner'
  const [messageText, setMessageText] = useState('');
  const [offerAmountInput, setOfferAmountInput] = useState('');
  const [utrInput, setUtrInput] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Quick In-Chat Location + Vehicle Info Share state
  const [showSpotPanel, setShowSpotPanel] = useState(false);
  const [vehicleNumberInput, setVehicleNumberInput] = useState(thread?.vehicleNumber || '');
  const [spotNoteInput, setSpotNoteInput] = useState('');
  const [spotGpsStatus, setSpotGpsStatus] = useState('');

  // Driver / Company / Washing Center QR & Itemized Price Setup state
  const [partnerName, setPartnerName] = useState(thread?.partnerProfile?.name || 'Verified Operator / Driver');
  const [partnerUpi, setPartnerUpi] = useState(thread?.partnerProfile?.upiId || 'nightbus.partner@upi');
  const [customQrImage, setCustomQrImage] = useState(thread?.partnerProfile?.customQrImage || '');
  const [showQrSetup, setShowQrSetup] = useState(false);
  const [showRateSetup, setShowRateSetup] = useState(false);

  const initialMenu =
    DEFAULT_PARTNER_RATE_MENU[thread?.serviceCategory] || DEFAULT_PARTNER_RATE_MENU.default;
  const [rateItems, setRateItems] = useState(() =>
    thread?.partnerRateMenu?.length ? thread.partnerRateMenu : initialMenu.map((x) => ({ ...x, enabled: true }))
  );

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

  const handleSendLiveGpsInChat = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setSpotGpsStatus('Browser GPS unavailable — type landmark in chat.');
      return;
    }
    setSpotGpsStatus('Fetching live GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setSpotGpsStatus('Live location shared in chat!');
        appendMessages(
          [
            {
              id: `msg-${Date.now()}`,
              sender: roleView,
              senderName: roleView === 'customer' ? 'You (Customer)' : partnerName,
              type: 'location_card',
              lat,
              lng,
              text: `📍 Live GPS Location Shared: ${lat}, ${lng}${vehicleNumberInput.trim() ? ` • Vehicle: ${vehicleNumberInput.trim().toUpperCase()}` : ''}`,
              timestamp: new Date().toISOString(),
            },
          ],
          { location: `GPS (${lat}, ${lng})` }
        );
      },
      () => {
        setSpotGpsStatus('GPS permission denied — enter landmark below.');
      },
      { timeout: 3500 }
    );
  };

  const handleSendVehicleDetailsInChat = () => {
    const vNo = vehicleNumberInput.trim().toUpperCase();
    const note = spotNoteInput.trim();
    if (!vNo && !note) return;

    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: roleView,
          senderName: roleView === 'customer' ? 'You (Customer)' : partnerName,
          type: 'vehicle_card',
          vehicleNumber: vNo || 'Not Specified',
          spotNote: note || 'Vehicle & spot clarity update',
          text: `🚌 Vehicle Number: ${vNo || 'N/A'}\n📝 Spot Detail: ${note || 'Ready for pickup / service'}`,
          timestamp: new Date().toISOString(),
        },
      ],
      vNo ? { vehicleNumber: vNo } : {}
    );
    setSpotNoteInput('');
    setShowSpotPanel(false);
  };

  const handleSendChatPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        appendMessages([
          {
            id: `msg-${Date.now()}`,
            sender: roleView,
            senderName: roleView === 'customer' ? 'You (Customer)' : partnerName,
            type: 'photo_card',
            image: reader.result,
            text: `📷 Shared spot / vehicle photo (${file.name})`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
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

  const activeRateTotal = rateItems
    .filter((i) => i.enabled)
    .reduce((sum, i) => sum + (Number(String(i.price).replace(/[^\d]/g, '')) || 0), 0);

  const handleSendItemizedRateCard = () => {
    const selected = rateItems.filter((i) => i.enabled && i.label.trim());
    if (selected.length === 0) return;
    const total = selected.reduce((sum, i) => sum + (Number(String(i.price).replace(/[^\d]/g, '')) || 0), 0);

    appendMessages(
      [
        {
          id: `msg-${Date.now()}`,
          sender: 'partner',
          senderName: partnerName,
          type: 'itemized_quote',
          items: selected,
          amount: total,
          text: `${partnerName} shared itemized price menu (Total: ₹${total.toLocaleString('en-IN')}).`,
          timestamp: new Date().toISOString(),
        },
      ],
      {
        partnerRateMenu: rateItems,
        latestQuote: total,
      }
    );
    setShowRateSetup(false);
  };

  const handleSavePartnerQrAndPost = () => {
    const updatedProfile = {
      name: partnerName.trim() || 'Verified Operator / Driver',
      upiId: partnerUpi.trim() || 'nightbus.partner@upi',
      gatewayLabel: thread?.partnerProfile?.gatewayLabel || 'NightBus Instant UPI / Razorpay',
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
        padding: '10px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '550px',
          height: '92vh',
          maxHeight: '800px',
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
            padding: '13px 16px',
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
                  <ShieldCheck size={11} /> {rui.chatPrivateBadge}
                </span>
                {thread.vehicleNumber && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 900,
                      background: '#fef3c7',
                      color: '#92400e',
                      padding: '2px 8px',
                      borderRadius: '99px',
                    }}
                  >
                    🚌 {thread.vehicleNumber}
                  </span>
                )}
              </div>
              <h3 style={{ margin: '5px 0 2px', fontSize: '15.5px', fontWeight: 900, color: '#ffffff' }}>
                {thread.title}
              </h3>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
              marginTop: '9px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
              background: 'rgba(15, 23, 42, 0.25)',
              padding: '7px 10px',
              borderRadius: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', fontSize: '11.5px' }}>
              <div>
                <div style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.75)' }}>{rui.chatCustomerMax}</div>
                <div style={{ fontWeight: 900 }}>
                  {thread.maxBudgetNum ? `₹${thread.maxBudgetNum.toLocaleString('en-IN')}` : rui.openLabel}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.75)' }}>{rui.chatDealQuote}</div>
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
                {rui.chatRoleCustomer}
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
                {rui.chatRolePartner}
              </button>
            </div>
          </div>
        </div>

        {/* Partner / Vendor Rate Menu + QR Setup Controls */}
        {roleView === 'partner' && (
          <div style={{ background: '#fffbeb', borderBottom: '1px solid #fde68a', padding: '9px 12px', flexShrink: 0, maxHeight: '240px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#92400e', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Car size={13} /> {rui.chatVendorControlsTitle}
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowRateSetup((v) => !v);
                    setShowQrSetup(false);
                  }}
                  style={{
                    background: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '4px 9px',
                    fontSize: '10.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <ListChecks size={12} /> {showRateSetup ? rui.chatHideRates : rui.chatSetRates}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowQrSetup((v) => !v);
                    setShowRateSetup(false);
                  }}
                  style={{
                    background: '#f59e0b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '4px 9px',
                    fontSize: '10.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {showQrSetup ? rui.chatHideQr : rui.chatQrBtn}
                </button>
              </div>
            </div>

            {/* Partner Itemized Service Rate Builder (e.g. Wash Body / Interior / Front / Foam / Polish) */}
            {showRateSetup && (
              <div style={{ marginTop: '8px', background: '#ffffff', border: '1px solid #d1fae5', borderRadius: '10px', padding: '8px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#065f46', marginBottom: '6px' }}>
                  Configure Per-Item Rates (Bus Body, Interior, Front, Water/Foam, Polish):
                </div>
                <div style={{ display: 'grid', gap: '5px' }}>
                  {rateItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(e) =>
                          setRateItems((prev) => prev.map((it, i) => (i === idx ? { ...it, enabled: e.target.checked } : it)))
                        }
                      />
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          setRateItems((prev) => prev.map((it, i) => (i === idx ? { ...it, label: e.target.value } : it)))
                        }
                        style={{ flex: 1, padding: '4px 7px', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                      />
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) =>
                          setRateItems((prev) => prev.map((it, i) => (i === idx ? { ...it, price: e.target.value } : it)))
                        }
                        style={{ width: '68px', padding: '4px 6px', borderRadius: '7px', border: '1px solid #cbd5e1', fontSize: '11px', fontWeight: 700 }}
                      />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setRateItems((prev) => [...prev, { label: 'Custom Service Item', price: '250', enabled: true }])}
                    style={{
                      background: '#f1f5f9',
                      border: 'none',
                      borderRadius: '7px',
                      padding: '4px 8px',
                      fontSize: '10.5px',
                      fontWeight: 800,
                      color: '#334155',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    <Plus size={11} /> Add Item
                  </button>
                  <button
                    type="button"
                    onClick={handleSendItemizedRateCard}
                    style={{
                      background: '#059669',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '5px 11px',
                      fontSize: '11px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Send Itemized Quote (₹{activeRateTotal.toLocaleString('en-IN')})
                  </button>
                </div>
              </div>
            )}

            {showQrSetup && (
              <div style={{ marginTop: '8px', display: 'grid', gap: '7px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Driver / Shop Name"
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
                    <Upload size={12} /> {customQrImage ? rui.chatQrReady : rui.chatUploadQr}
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
                    {rui.chatPostQr}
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
            padding: '13px',
            backgroundColor: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            gap: '9px',
          }}
        >
          {(thread.messages || []).map((msg) => {
            const isCust = msg.sender === 'customer';
            const isSystem = msg.sender === 'system';

            if (msg.type === 'itemized_quote') {
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: 'flex-start',
                    width: '92%',
                    background: '#ffffff',
                    border: '2px solid #10b981',
                    borderRadius: '16px',
                    padding: '11px',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 900, color: '#065f46' }}>
                      🧾 {msg.senderName} • Itemized Rate Menu
                    </span>
                    <span style={{ fontSize: '13px', fontWeight: 900, color: '#059669' }}>
                      ₹{Number(msg.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gap: '4px', marginBottom: '8px' }}>
                    {(msg.items || []).map((it, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#334155', borderBottom: '1px dashed #e2e8f0', paddingBottom: '3px' }}>
                        <span>• {it.label}</span>
                        <strong>₹{it.price}</strong>
                      </div>
                    ))}
                  </div>
                  {!thread.agreedAmount && (
                    <button
                      type="button"
                      onClick={() => handleAcceptBudget(msg.amount)}
                      style={{
                        background: '#059669',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        fontSize: '11px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      ✓ Accept Itemized Total ₹{Number(msg.amount).toLocaleString('en-IN')}
                    </button>
                  )}
                </div>
              );
            }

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

            if (msg.type === 'location_card' || msg.type === 'vehicle_card') {
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isCust ? 'flex-end' : 'flex-start',
                    maxWidth: '88%',
                    background: msg.type === 'location_card' ? '#ecfeff' : '#fef3c7',
                    border: msg.type === 'location_card' ? '1.5px solid #22d3ee' : '1.5px solid #f59e0b',
                    borderRadius: '14px',
                    padding: '9px 12px',
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontWeight: 900, color: msg.type === 'location_card' ? '#0e7490' : '#92400e', marginBottom: '3px' }}>
                    {msg.senderName} • {msg.type === 'location_card' ? 'Live GPS Location' : 'Vehicle & Spot Detail'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#0f172a', whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                </div>
              );
            }

            if (msg.type === 'photo_card') {
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isCust ? 'flex-end' : 'flex-start',
                    maxWidth: '75%',
                    background: '#ffffff',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '14px',
                    padding: '7px',
                  }}
                >
                  <div style={{ fontSize: '10px', fontWeight: 800, color: '#475569', marginBottom: '4px' }}>{msg.senderName}</div>
                  <img src={msg.image} alt="Shared spot" style={{ width: '100%', maxHeight: '160px', objectFit: 'cover', borderRadius: '10px' }} />
                  <div style={{ fontSize: '11px', color: '#334155', marginTop: '4px' }}>{msg.text}</div>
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
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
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
                  <div style={{ fontSize: '10px', fontWeight: 800, opacity: isCust ? 0.85 : 0.65, marginBottom: '2px' }}>
                    {msg.senderName}
                  </div>
                )}
                <div style={{ fontSize: '12.5px', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{msg.text}</div>
              </div>
            );
          })}

          {/* Embedded Interactive In-Chat Payment Panel */}
          <div
            style={{
              background: isCompleted
                ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)',
              border: isCompleted ? '2px solid #10b981' : '1.5px solid #c4b5fd',
              borderRadius: '18px',
              padding: '11px',
              marginTop: '4px',
            }}
          >
            {isCompleted ? (
              <div style={{ textAlign: 'center', padding: '4px' }}>
                <CheckCircle2 size={26} color="#059669" style={{ marginBottom: '3px' }} />
                <div style={{ fontSize: '13px', fontWeight: 900, color: '#065f46' }}>
                  Booking Confirmed •{' '}
                  {thread.paymentMethod === 'cash'
                    ? rui.chatConfirmedCash
                    : thread.paymentMethod === 'qr_upi'
                    ? rui.chatConfirmedQr
                    : rui.chatConfirmedOnline}
                </div>
                <div style={{ fontSize: '11.5px', color: '#047857', marginTop: '2px' }}>
                  Amount: ₹{agreedAmount.toLocaleString('en-IN')} • Ref: {thread.paymentRef}
                </div>
                <BusSwitchRatingWidget
                  contextType="Marketplace Service"
                  bookingRef={thread.id}
                  routeOrService={thread.title}
                />
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#4c1d95', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={13} color="#7c3aed" /> {rui.chatPayHeader}
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#059669', background: '#d1fae5', padding: '2px 8px', borderRadius: '99px' }}>
                    {rui.chatPayable}: ₹{agreedAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'center',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '9px',
                    marginBottom: '9px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ background: '#ffffff', padding: '5px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                    {customQrImage ? (
                      <img src={customQrImage} alt="Partner Payment QR" style={{ width: '82px', height: '82px', objectFit: 'contain' }} />
                    ) : (
                      <QRCodeSVG value={upiUri} size={82} includeMargin={false} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: '175px' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 900, color: '#0f172a' }}>{partnerName} • {rui.chatScanQr}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                      <code style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '6px', color: '#334155' }}>
                        {partnerUpi}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        style={{
                          background: '#eef2ff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '2px 7px',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          color: '#4338ca',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        {copiedUpi ? <Check size={11} /> : <Copy size={11} />} {copiedUpi ? rui.chatCopied : rui.chatCopyUpi}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '7px' }}>
                      <input
                        type="text"
                        placeholder={rui.chatUtrPlaceholder}
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value)}
                        style={{ flex: 1, minWidth: '85px', padding: '6px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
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
                        {rui.chatPaidQrBtn}
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handlePayGateway}
                    style={{
                      background: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '11px',
                      padding: '8px 10px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <CreditCard size={14} /> {rui.chatPayOnlineBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectCash}
                    style={{
                      background: '#ffffff',
                      color: '#065f46',
                      border: '2px solid #10b981',
                      borderRadius: '11px',
                      padding: '8px 10px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Banknote size={15} /> {rui.chatPayCashBtn}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Quick Share Bar (GPS + Vehicle No. + Spot Photo) + Budget Offer + Chat Input */}
        <div style={{ borderTop: '1px solid #e2e8f0', background: '#ffffff', padding: '9px 12px', flexShrink: 0 }}>
          {/* Quick Share Chips: Live GPS, Vehicle No & Spot Photo */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '7px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleSendLiveGpsInChat}
              style={{
                background: '#ecfeff',
                color: '#0e7490',
                border: '1px solid #a5f3fc',
                borderRadius: '99px',
                padding: '4px 9px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Navigation size={11} /> {rui.chatShareGps}
            </button>
            <button
              type="button"
              onClick={() => setShowSpotPanel((v) => !v)}
              style={{
                background: '#fef3c7',
                color: '#92400e',
                border: '1px solid #fcd34d',
                borderRadius: '99px',
                padding: '4px 9px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <MapPin size={11} /> {showSpotPanel ? rui.chatHideSpot : rui.chatShareSpot}
            </button>
            <label
              style={{
                background: '#f3e8ff',
                color: '#6b21a8',
                border: '1px solid #d8b4fe',
                borderRadius: '99px',
                padding: '4px 9px',
                fontSize: '10.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Camera size={11} /> {rui.chatSendPhoto}
              <input type="file" accept="image/*" onChange={handleSendChatPhoto} style={{ display: 'none' }} />
            </label>
            {spotGpsStatus && <span style={{ fontSize: '10px', fontWeight: 700, color: '#0e7490' }}>{spotGpsStatus}</span>}
          </div>

          {showSpotPanel && (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '8px', marginBottom: '7px', display: 'grid', gap: '6px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  placeholder="Vehicle No (e.g. MP09 AB 4455)"
                  value={vehicleNumberInput}
                  onChange={(e) => setVehicleNumberInput(e.target.value)}
                  style={{ flex: 1, padding: '6px 8px', borderRadius: '8px', border: '1px solid #fcd34d', fontSize: '11.5px', textTransform: 'uppercase' }}
                />
                <input
                  type="text"
                  placeholder="Exact spot / issue (e.g. Near Toll, rear tyre)"
                  value={spotNoteInput}
                  onChange={(e) => setSpotNoteInput(e.target.value)}
                  style={{ flex: 1.3, padding: '6px 8px', borderRadius: '8px', border: '1px solid #fcd34d', fontSize: '11.5px' }}
                />
                <button
                  type="button"
                  onClick={handleSendVehicleDetailsInChat}
                  style={{ background: '#d97706', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '6px 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {/* Budget Offer Bar */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '7px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <IndianRupee size={13} color="#059669" style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="number"
                placeholder={roleView === 'customer' ? rui.chatProposePlaceholder : rui.chatSendQuotePlaceholder}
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
                padding: '7px 11px',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {roleView === 'customer' ? rui.chatSendBudgetBtn : rui.chatSendQuoteBtn}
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
                {rui.chatLockBtn} ₹{agreedAmount}
              </button>
            )}
          </div>

          <form onSubmit={handleSendText} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder={
                roleView === 'customer'
                  ? rui.chatMsgCustomerPlaceholder
                  : rui.chatMsgPartnerPlaceholder
              }
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              style={{
                flex: 1,
                padding: '9px 12px',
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
                padding: '0 15px',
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
