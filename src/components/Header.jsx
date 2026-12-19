// ==================== src/components/Header.jsx (FLOATING TESTING COMPANION) ====================
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import { triggerTestNotification } from '../services/notificationService';
import { 
  SlidersHorizontal,
  Zap,
  LogOut,
  Smartphone,
  Monitor,
  Bell,
  GitBranch,
  ClipboardCheck
} from 'lucide-react';

const Header = ({ onOpenRoleModal, viewMode = 'phone', onToggleViewMode }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, activeRole } = useSelector((state) => state.auth);
  const [testingPush, setTestingPush] = useState(false);

  const handleQuickTestPush = async () => {
    setTestingPush(true);
    try {
      const res = await triggerTestNotification({
        title: 'NightBus Shutter Test 🔔',
        body: `Push arrived cleanly at ${new Date().toLocaleTimeString()}! Tap to open Notification Lab.`,
        type: 'system_alert',
        includeServerRoundtrip: true,
      });
      if (!res.ok) {
        navigate('/notifications');
      }
    } finally {
      setTestingPush(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Hub (> 900px) */}
      <aside className="desktop-testing-floating-hub" aria-label="Testing Tools">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#34d399', letterSpacing: '0.5px' }}>
              HOSTINGER LIVE
            </span>
          </div>
          <span style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>
            server.nightbusjourney.com
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {onToggleViewMode && (
            <button
              onClick={onToggleViewMode}
              style={{
                background: viewMode === 'web' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                border: viewMode === 'web' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid rgba(255, 255, 255, 0.15)',
                color: viewMode === 'web' ? '#38bdf8' : '#ffffff',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
              title="Toggle view width"
            >
              {viewMode === 'web' ? <Smartphone size={13} /> : <Monitor size={13} />}
              <span>{viewMode === 'web' ? 'Mobile View' : 'Tablet View'}</span>
            </button>
          )}

          <button
            onClick={onOpenRoleModal}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#ffffff',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SlidersHorizontal size={13} color="#6366f1" />
            <span>Role: <strong style={{ color: '#a5b4fc', textTransform: 'capitalize' }}>{activeRole || 'Customer'}</strong></span>
          </button>

          <button
            onClick={() => navigate('/test-login')}
            style={{
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.18) 0%, rgba(217, 119, 6, 0.28) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.45)',
              color: '#fef08a',
              borderRadius: '8px',
              padding: '6px 11px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.15)',
            }}
            title="Open Quick Persona Login Screen"
          >
            <Zap size={13} color="#f59e0b" fill="#f59e0b" />
            <span>Quick Login</span>
          </button>

          <button
            onClick={handleQuickTestPush}
            disabled={testingPush}
            style={{
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(16, 185, 129, 0.45)',
              color: '#6ee7b7',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: testingPush ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
            title="Trigger Test Push Notification in Shutter"
          >
            <Bell size={13} color="#34d399" />
            <span>{testingPush ? 'Sending...' : 'Test Push'}</span>
          </button>

          <button
            onClick={() => navigate('/workflow')}
            style={{
              background: 'rgba(99, 102, 241, 0.18)',
              border: '1px solid rgba(99, 102, 241, 0.45)',
              color: '#c7d2fe',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
            title="Inspect Booking Workflows & Lifecycles"
          >
            <GitBranch size={13} color="#a5b4fc" />
            <span>Workflow</span>
          </button>

          <button
            onClick={() => navigate('/qa-portal')}
            style={{
              background: 'rgba(217, 70, 239, 0.18)',
              border: '1px solid rgba(217, 70, 239, 0.45)',
              color: '#f5d0fe',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
            title="Open QA History, AI Understanding & Test Writer"
          >
            <ClipboardCheck size={13} color="#e879f9" />
            <span>QA Portal</span>
          </button>

          {token && (
            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                borderRadius: '8px',
                padding: '6px 8px',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Log out"
            >
              <LogOut size={13} />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile & Tablet Floating Role Pill (<= 900px) */}
      <div className="mobile-role-floating-pill" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          onClick={() => navigate('/workflow')}
          style={{
            background: 'rgba(49, 46, 129, 0.9)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(165, 180, 252, 0.45)',
            color: '#e0e7ff',
            borderRadius: '24px',
            padding: '7px 10px',
            fontSize: '11px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          }}
          title="Booking Workflow Inspector"
        >
          <GitBranch size={12} color="#a5b4fc" />
          <span>Workflow</span>
        </button>

        <button
          onClick={() => navigate('/qa-portal')}
          style={{
            background: 'rgba(134, 25, 143, 0.9)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(240, 171, 252, 0.45)',
            color: '#fae8ff',
            borderRadius: '24px',
            padding: '7px 10px',
            fontSize: '11px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          }}
          title="QA History & Test Writer"
        >
          <ClipboardCheck size={12} color="#f0abfc" />
          <span>QA Portal</span>
        </button>

        <button
          onClick={handleQuickTestPush}
          disabled={testingPush}
          style={{
            background: 'rgba(6, 78, 59, 0.9)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(52, 211, 153, 0.45)',
            color: '#a7f3d0',
            borderRadius: '24px',
            padding: '7px 11px',
            fontSize: '11px',
            fontWeight: 800,
            cursor: testingPush ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          }}
          title="Test Push Notification"
        >
          <Bell size={12} color="#34d399" />
          <span>{testingPush ? 'Sending...' : 'Test Push'}</span>
        </button>

        <button
          onClick={onOpenRoleModal}
          style={{
            background: 'rgba(15, 23, 42, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            color: '#ffffff',
            borderRadius: '24px',
            padding: '7px 12px',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          }}
          title="Switch User Role Persona"
        >
          <SlidersHorizontal size={13} color="#818cf8" />
          <span>Role: <strong style={{ color: '#a5b4fc', textTransform: 'capitalize' }}>{activeRole || 'Customer'}</strong></span>
        </button>
      </div>
    </>
  );
};

export default Header;
