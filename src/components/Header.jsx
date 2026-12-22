// ==================== src/components/Header.jsx (FLEXIBLE DRAGGABLE TESTING COMPANION) ====================
import React, { useState, useEffect, useRef } from 'react';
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
  ClipboardCheck,
  GripHorizontal,
  Minimize2,
  Maximize2,
  Move,
  X
} from 'lucide-react';

const HUB_POS_KEY = 'nightbus_hub_pos_v1';
const HUB_CORNER_KEY = 'nightbus_hub_corner_v1';
const HUB_COLLAPSED_KEY = 'nightbus_hub_collapsed_v1';

const CORNERS = ['top-right', 'bottom-left', 'top-left', 'bottom-right'];

const getCornerStyle = (corner) => {
  switch (corner) {
    case 'top-left':
      return { top: '20px', left: '20px', right: 'auto', bottom: 'auto' };
    case 'bottom-left':
      return { bottom: '20px', left: '20px', top: 'auto', right: 'auto' };
    case 'bottom-right':
      return { bottom: '84px', right: '20px', top: 'auto', left: 'auto' };
    case 'top-right':
    default:
      return { top: '20px', right: '20px', bottom: 'auto', left: 'auto' };
  }
};

const Header = ({ onOpenRoleModal, viewMode = 'phone', onToggleViewMode }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, activeRole } = useSelector((state) => state.auth);
  const [testingPush, setTestingPush] = useState(false);

  const [corner, setCorner] = useState(() => {
    try {
      return localStorage.getItem(HUB_CORNER_KEY) || 'top-right';
    } catch {
      return 'top-right';
    }
  });
  const [dragPos, setDragPos] = useState(() => {
    try {
      const raw = localStorage.getItem(HUB_POS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed.x === 'number' && typeof parsed.y === 'number' ? parsed : null;
    } catch {
      return null;
    }
  });
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(HUB_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileCollapsed, setMobileCollapsed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const hubRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, origLeft: 0, origTop: 0 });

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!dragStateRef.current.active || !hubRef.current) return;
      const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
      const dx = clientX - dragStateRef.current.startX;
      const dy = clientY - dragStateRef.current.startY;
      const rect = hubRef.current.getBoundingClientRect();
      const maxX = Math.max(12, window.innerWidth - rect.width - 12);
      const maxY = Math.max(12, window.innerHeight - rect.height - 12);
      const nextX = Math.min(maxX, Math.max(12, dragStateRef.current.origLeft + dx));
      const nextY = Math.min(maxY, Math.max(12, dragStateRef.current.origTop + dy));
      setDragPos({ x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
      setDragPos((current) => {
        if (current) {
          try {
            localStorage.setItem(HUB_POS_KEY, JSON.stringify(current));
          } catch {}
        }
        return current;
      });
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, []);

  const handleStartDrag = (e) => {
    if (e.target.closest('button')) return;
    if (!hubRef.current) return;
    const rect = hubRef.current.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    dragStateRef.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      origLeft: rect.left,
      origTop: rect.top,
    };
    setIsDragging(true);
    setDragPos({ x: rect.left, y: rect.top });
  };

  const handleShiftCorner = () => {
    const nextIdx = (CORNERS.indexOf(corner) + 1) % CORNERS.length;
    const nextCorner = CORNERS[nextIdx];
    setCorner(nextCorner);
    setDragPos(null);
    try {
      localStorage.setItem(HUB_CORNER_KEY, nextCorner);
      localStorage.removeItem(HUB_POS_KEY);
    } catch {}
  };

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(HUB_COLLAPSED_KEY, String(next));
      } catch {}
      return next;
    });
  };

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

  const positionStyle = dragPos
    ? { top: `${dragPos.y}px`, left: `${dragPos.x}px`, right: 'auto', bottom: 'auto' }
    : getCornerStyle(corner);

  return (
    <>
      {/* Desktop Hub (> 900px) — Draggable, Corner-Shiftable & Collapsible */}
      <aside
        ref={hubRef}
        className="desktop-testing-floating-hub"
        aria-label="Testing Tools"
        style={{
          ...positionStyle,
          padding: collapsed ? '8px 12px' : '10px 14px 12px',
          gap: collapsed ? '0px' : '10px',
          maxWidth: collapsed ? 'fit-content' : '92vw',
          userSelect: isDragging ? 'none' : 'auto',
          transition: isDragging ? 'none' : 'padding 0.18s ease, opacity 0.18s ease',
        }}
      >
        {/* Drag Handle Header Bar */}
        <div
          onPointerDown={handleStartDrag}
          onTouchStart={handleStartDrag}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            cursor: isDragging ? 'grabbing' : 'grab',
            paddingBottom: collapsed ? 0 : '4px',
            borderBottom: collapsed ? 'none' : '1px solid rgba(148, 163, 184, 0.18)',
          }}
          title="Drag anywhere to move • Click arrows to shift corner"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <GripHorizontal size={14} color="#94a3b8" />
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#34d399', letterSpacing: '0.5px' }}>
              HOSTINGER LIVE
            </span>
          </div>

          {!collapsed && (
            <span style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>
              server.nightbusjourney.com
            </span>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '4px' }}>
            <button
              type="button"
              onClick={handleShiftCorner}
              title={`Shift corner (current: ${dragPos ? 'custom' : corner})`}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#cbd5e1',
                borderRadius: '6px',
                padding: '3px 5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Move size={11} />
            </button>

            <button
              type="button"
              onClick={toggleCollapsed}
              title={collapsed ? 'Expand Testing Hub' : 'Minimize so you can see behind'}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                color: '#f8fafc',
                borderRadius: '6px',
                padding: '3px 6px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '10px',
                fontWeight: 700,
              }}
            >
              {collapsed ? <Maximize2 size={11} /> : <Minimize2 size={11} />}
              <span>{collapsed ? 'Show' : 'Hide'}</span>
            </button>
          </div>
        </div>

        {!collapsed && (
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
        )}
      </aside>

      {/* Mobile & Tablet Floating Role Pill (<= 900px) — Collapsible */}
      <div
        className="mobile-role-floating-pill"
        style={{
          alignItems: 'center',
          gap: '6px',
          maxWidth: 'calc(100vw - 24px)',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {mobileCollapsed ? (
          <button
            type="button"
            onClick={() => setMobileCollapsed(false)}
            style={{
              background: 'rgba(15, 23, 42, 0.88)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(52, 211, 153, 0.45)',
              color: '#6ee7b7',
              borderRadius: '24px',
              padding: '7px 11px',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
            }}
            title="Expand Dev Tools"
          >
            <Maximize2 size={12} color="#34d399" />
            <span>Tools</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setMobileCollapsed(true)}
              style={{
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#cbd5e1',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                flexShrink: 0,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Minimize Dev Tools Bar"
            >
              <X size={13} />
            </button>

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
                flexShrink: 0,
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
                flexShrink: 0,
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
                flexShrink: 0,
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
                flexShrink: 0,
              }}
              title="Switch User Role Persona"
            >
              <SlidersHorizontal size={13} color="#818cf8" />
              <span>Role: <strong style={{ color: '#a5b4fc', textTransform: 'capitalize' }}>{activeRole || 'Customer'}</strong></span>
            </button>
          </>
        )}
      </div>
    </>
  );
};

export default Header;
