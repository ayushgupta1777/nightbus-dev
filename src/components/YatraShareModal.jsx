// ==================== src/components/YatraShareModal.jsx ====================
import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  Download,
  Gift,
  Sparkles,
  ExternalLink,
  MessageCircle,
  Send
} from 'lucide-react';

export const getOrCreateReferralCode = (user) => {
  try {
    const existing = localStorage.getItem('nightbus_my_referral_code');
    if (existing) return existing;
    const prefix = (user?.name || 'NB')
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'NB';
    const code = `NB-${prefix}${Math.floor(100 + Math.random() * 900)}`;
    localStorage.setItem('nightbus_my_referral_code', code);
    return code;
  } catch {
    return 'NB-YATRA200';
  }
};

const buildShareSummaryText = (pkg, refCode, shareUrl) => {
  const fromCity = pkg?.departurePoint?.city || 'Origin';
  const toCity = pkg?.destinationCity || 'Holy Destination';
  const price = pkg?.pricePerPerson ? `₹${Number(pkg.pricePerPerson).toLocaleString('en-IN')}` : 'Best Price';
  const dates = pkg?.startDate && pkg?.endDate ? `${pkg.startDate} to ${pkg.endDate}` : 'Upcoming Dates';
  const timeStr = pkg?.departurePoint?.time || '06:00 AM';

  return [
    `🛕 *${pkg?.title || 'NightBus Yatra Tour'}*`,
    `📍 Route: ${fromCity} ➔ ${toCity}`,
    `📅 Dates: ${dates} (${timeStr})`,
    `💰 Fare: ${price} / Pilgrim (All-Inclusive)`,
    `🚌 Coach: ${pkg?.coachType || 'Luxury Sleeper Coach'}`,
    `🎁 Invite Code: *${refCode}* (Book directly via link)`,
    `👉 Book Now: ${shareUrl}`,
  ].join('\n');
};

const createPosterFile = async (pkg, refCode) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Gradient Background
  const grad = ctx.createLinearGradient(0, 0, 1200, 630);
  grad.addColorStop(0, '#312e81');
  grad.addColorStop(0.55, '#6d28d9');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  // Attempt to draw banner image cleanly if CORS/data URI allows
  const imgSrc = pkg?.images?.[0];
  if (imgSrc) {
    try {
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = imgSrc;
      });
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.drawImage(img, 0, 0, 1200, 630);
      ctx.restore();
    } catch {
      // Safe fallback to clean gradient card if external Unsplash image restricts CORS canvas export
    }
  }

  // Dark overlay for crisp readability
  ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
  ctx.fillRect(48, 48, 1104, 534);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('NIGHTBUS YATRA SPECIAL • GROUP & FAMILY BOOKING', 88, 112);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText((pkg?.title || 'Pilgrimage Yatra Tour').slice(0, 34), 88, 192);

  const routeLine = `${pkg?.departurePoint?.city || 'Origin'} -> ${pkg?.destinationCity || 'Shrine'}  |  ${pkg?.startDate || ''} to ${pkg?.endDate || ''}`;
  ctx.fillStyle = '#e0e7ff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(routeLine, 88, 256);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText(`₹${Number(pkg?.pricePerPerson || 0).toLocaleString('en-IN')} / Pilgrim`, 88, 355);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '24px sans-serif';
  ctx.fillText((pkg?.description || 'Direct coach departure with verified pickup/drop & Darshan support.').slice(0, 74), 88, 420);

  // Referral Pill
  ctx.fillStyle = '#4f46e5';
  ctx.fillRect(88, 470, 560, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(`Referral Code: ${refCode}  •  Tap Link to Book`, 112, 515);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(null);
        resolve(new File([blob], `nightbus-yatra-${pkg?._id || 'tour'}.jpg`, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.9
    );
  });
};

const YatraShareModal = ({ pkg, user, onClose }) => {
  const [copiedKey, setCopiedKey] = useState('');
  const [shareStatus, setShareStatus] = useState('');

  if (!pkg) return null;

  const refCode = getOrCreateReferralCode(user);
  const baseSubpath = (import.meta.env?.BASE_URL || '/dev').replace(/\/$/, '');
  const originBase =
    typeof window !== 'undefined' && window.location.origin.includes('github.io')
      ? 'https://ayushgupta1777.github.io/nightbus-dev'
      : typeof window !== 'undefined'
      ? `${window.location.origin}${baseSubpath}`
      : 'https://nightbusjourney.com/dev';

  const bookingUrl = `${originBase}/yatra/${pkg._id}?ref=${encodeURIComponent(refCode)}`;
  const summaryText = buildShareSummaryText(pkg, refCode, bookingUrl);
  const bannerImage = pkg.images?.[0] || 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800&auto=format&fit=crop&q=80';

  const handleCopy = (key, text) => {
    try {
      navigator.clipboard?.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {}
  };

  const handleSystemOrSocialShare = async () => {
    setShareStatus('Preparing banner & summary...');
    try {
      const posterFile = await createPosterFile(pkg, refCode);
      if (typeof navigator !== 'undefined' && navigator.share) {
        if (posterFile && navigator.canShare && navigator.canShare({ files: [posterFile] })) {
          await navigator.share({
            files: [posterFile],
            title: pkg.title,
            text: summaryText,
            url: bookingUrl,
          });
          setShareStatus('Shared image & link!');
          return;
        }
        await navigator.share({
          title: pkg.title,
          text: summaryText,
          url: bookingUrl,
        });
        setShareStatus('Shared summary & link!');
        return;
      }
      handleCopy('summary', summaryText);
      setShareStatus('Copied summary & referral link — paste into Instagram, Facebook, or WhatsApp!');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        handleCopy('summary', summaryText);
        setShareStatus('Copied link & summary cleanly!');
      } else {
        setShareStatus('');
      }
    }
  };

  const handleDownloadPoster = async () => {
    setShareStatus('Creating 1200×630 share poster...');
    const file = await createPosterFile(pkg, refCode);
    if (!file) {
      setShareStatus('Poster ready — copy summary below.');
      return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nightbus-yatra-${pkg._id || 'banner'}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShareStatus('Banner poster downloaded — share on Instagram, Facebook or WhatsApp!');
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(bookingUrl)}&text=${encodeURIComponent(summaryText)}`;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '470px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          overflowX: 'hidden',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.45)',
        }}
      >
        {/* Header Banner Preview */}
        <div style={{ position: 'relative', height: '145px', overflow: 'hidden' }}>
          <img
            src={bannerImage}
            alt={pkg.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(15,23,42,0.25) 0%, rgba(15,23,42,0.88) 100%)' }} />
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.22)',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
          <div style={{ position: 'absolute', bottom: '12px', left: '14px', right: '14px', color: '#ffffff' }}>
            <div style={{ fontSize: '10px', fontWeight: 900, color: '#fde68a', textTransform: 'uppercase' }}>
              Share Yatra & Earn Referral Reward
            </div>
            <div style={{ fontSize: '16px', fontWeight: 900, lineHeight: 1.2 }}>{pkg.title}</div>
            <div style={{ fontSize: '11.5px', color: '#e2e8f0', marginTop: '2px' }}>
              {pkg.departurePoint?.city || 'Origin'} ➔ {pkg.destinationCity} • ₹{Number(pkg.pricePerPerson || 0).toLocaleString('en-IN')}/pilgrim
            </div>
          </div>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Referral Reward Strip */}
          <div style={{
            background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)',
            border: '1.5px solid #c7d2fe',
            borderRadius: '14px',
            padding: '11px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: '#4f46e5', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Gift size={18} />
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 900, color: '#312e81' }}>
                  Referral Code: {refCode}
                </div>
                <div style={{ fontSize: '10.5px', color: '#4338ca' }}>
                  Friends tap link → direct booking page → ₹200 Wallet Cashback on confirm!
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('ref', refCode)}
              style={{
                background: '#ffffff',
                border: '1px solid #a5b4fc',
                borderRadius: '8px',
                padding: '5px 8px',
                fontSize: '10.5px',
                fontWeight: 800,
                color: '#4338ca',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {copiedKey === 'ref' ? <Check size={11} /> : <Copy size={11} />} {copiedKey === 'ref' ? 'Copied' : 'Code'}
            </button>
          </div>

          {/* Quick Text Summary Preview */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 900, color: '#475569', textTransform: 'uppercase' }}>
                Ready-to-Share Tour Summary
              </span>
              <button
                type="button"
                onClick={() => handleCopy('summary', summaryText)}
                style={{ background: '#eef2ff', border: 'none', borderRadius: '6px', padding: '3px 8px', fontSize: '10.5px', fontWeight: 800, color: '#4338ca', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                {copiedKey === 'summary' ? <Check size={11} /> : <Copy size={11} />} {copiedKey === 'summary' ? 'Copied!' : 'Copy All'}
              </button>
            </div>
            <pre style={{ margin: 0, fontSize: '11.5px', color: '#1e293b', whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.45 }}>
              {summaryText}
            </pre>
          </div>

          {/* Primary Native Multi-App Share (WhatsApp / Instagram / Facebook / Any Installed App) */}
          <button
            type="button"
            onClick={handleSystemOrSocialShare}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #db2777 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              padding: '12px 16px',
              fontSize: '13.5px',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <Share2 size={17} />
            <span>Share Banner + Link (WhatsApp / Insta / FB / Any App)</span>
          </button>

          {/* Direct Platform Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                textDecoration: 'none',
                background: '#dcfce7',
                color: '#166534',
                border: '1px solid #86efac',
                borderRadius: '11px',
                padding: '9px 10px',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <MessageCircle size={15} /> WhatsApp
            </a>

            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                textDecoration: 'none',
                background: '#e0f2fe',
                color: '#075985',
                border: '1px solid #7dd3fc',
                borderRadius: '11px',
                padding: '9px 10px',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Send size={14} /> Telegram
            </a>

            <button
              type="button"
              onClick={handleDownloadPoster}
              style={{
                background: '#fdf2f8',
                color: '#9d174d',
                border: '1px solid #fbcfe8',
                borderRadius: '11px',
                padding: '9px 10px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Download size={14} /> Insta / FB Poster
            </button>

            <button
              type="button"
              onClick={() => handleCopy('link', bookingUrl)}
              style={{
                background: '#f1f5f9',
                color: '#334155',
                border: '1px solid #cbd5e1',
                borderRadius: '11px',
                padding: '9px 10px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {copiedKey === 'link' ? <Check size={14} color="#059669" /> : <ExternalLink size={14} />}
              <span>{copiedKey === 'link' ? 'Link Copied!' : 'Copy Booking Link'}</span>
            </button>
          </div>

          {shareStatus && (
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#059669', textAlign: 'center', background: '#ecfdf5', padding: '7px 10px', borderRadius: '9px' }}>
              <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              {shareStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default YatraShareModal;
