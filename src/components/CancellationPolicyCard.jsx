// ==================== src/components/CancellationPolicyCard.jsx ====================
import React, { useState } from 'react';
import { ShieldCheck, Clock, CheckCircle2, Eye, X, AlertCircle } from 'lucide-react';

export const PolicyDetailsModal = ({ policy, onClose, titlePrefix = 'Cancellation Policy' }) => {
  if (!policy) return null;
  const accent = policy.accentColor || '#4f46e5';

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(4px)',
      zIndex: 999999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '22px',
        width: '100%',
        maxWidth: '430px',
        maxHeight: '85vh',
        overflowY: 'auto',
        padding: '20px',
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
          <div>
            <span style={{
              backgroundColor: '#eef2ff',
              color: accent,
              fontSize: '10px',
              fontWeight: 800,
              padding: '3px 8px',
              borderRadius: '8px',
              textTransform: 'uppercase',
            }}>
              {titlePrefix} • {policy.badge || 'Admin Verified'}
            </span>
            <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', margin: '6px 0 2px' }}>
              {policy.name}
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.4 }}>
              {policy.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <X size={18} color="#475569" />
          </button>
        </div>

        {/* Refund Slabs */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={13} color={accent} />
            <span>Timed Refund Schedule ({policy.slabs?.length || 0} Slabs)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(policy.slabs || []).map((slab, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a' }}>
                    {slab.label}
                  </div>
                  {slab.note && (
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      {slab.note}
                    </div>
                  )}
                </div>
                <span style={{
                  backgroundColor: Number(slab.refundPercent) >= 50 ? '#ecfdf5' : Number(slab.refundPercent) > 0 ? '#fffbeb' : '#fef2f2',
                  color: Number(slab.refundPercent) >= 50 ? '#059669' : Number(slab.refundPercent) > 0 ? '#b45309' : '#dc2626',
                  border: `1px solid ${Number(slab.refundPercent) >= 50 ? '#a7f3d0' : Number(slab.refundPercent) > 0 ? '#fde68a' : '#fecaca'}`,
                  padding: '4px 10px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                }}>
                  {slab.refundPercent}% Refund
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Terms & Protection Guarantees */}
        {Array.isArray(policy.terms) && policy.terms.length > 0 && (
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '14px',
            padding: '12px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <ShieldCheck size={14} color="#059669" />
              <span>Included Policy Guarantees & Terms</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {policy.terms.map((t, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '11.5px', color: '#064e3b', lineHeight: 1.4 }}>
                  <CheckCircle2 size={14} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          style={{
            width: '100%',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            padding: '12px',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          Close Policy Details
        </button>
      </div>
    </div>
  );
};

export const CancellationPolicyHighlightCard = ({ policy, compact = false }) => {
  const [showModal, setShowModal] = useState(false);
  if (!policy) return null;

  const accent = policy.accentColor || '#4f46e5';

  return (
    <>
      <div style={{
        background: 'linear-gradient(135deg, #fffbeb 0%, #fefce8 100%)',
        border: '1.5px solid #fcd34d',
        borderRadius: '16px',
        padding: compact ? '11px 13px' : '14px 16px',
        boxShadow: '0 2px 10px rgba(245, 158, 11, 0.12)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <ShieldCheck size={17} color="#b45309" />
            <div>
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Cancellation & Refund Policy (Highlighted)
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0f172a' }}>
                {policy.name}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            style={{
              backgroundColor: '#ffffff',
              color: accent,
              border: `1px solid ${accent}`,
              borderRadius: '8px',
              padding: '4px 9px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              flexShrink: 0,
            }}
          >
            <Eye size={12} />
            <span>View Policies</span>
          </button>
        </div>

        {/* Top slabs preview */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '6px' }}>
          {(policy.slabs || []).slice(0, compact ? 2 : 4).map((slab, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #fde68a',
                borderRadius: '9px',
                padding: '6px 8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 700 }}>{slab.label}</span>
              <span style={{
                fontSize: '12px',
                fontWeight: 900,
                color: Number(slab.refundPercent) >= 50 ? '#059669' : Number(slab.refundPercent) > 0 ? '#d97706' : '#dc2626',
              }}>
                {slab.refundPercent}% Refund
              </span>
            </div>
          ))}
        </div>

        {!compact && policy.terms?.[0] && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#78350f', fontWeight: 600 }}>
            <AlertCircle size={12} color="#d97706" />
            <span>{policy.terms[0]}</span>
          </div>
        )}
      </div>

      {showModal && (
        <PolicyDetailsModal policy={policy} onClose={() => setShowModal(false)} />
      )}
    </>
  );
};

export default CancellationPolicyHighlightCard;
