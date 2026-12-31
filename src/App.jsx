// ==================== src/App.jsx (100% AUTHENTIC MOBILE APP SHELL) ====================
import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BellRing } from 'lucide-react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import RoleSwitcherModal from './components/RoleSwitcherModal';
import FloatingFeedbackWidget from './components/FloatingFeedbackWidget';
import { BusRouteLoaderOverlay } from './components/BusRoadAnimation';
import { clearAllFlowDrafts } from './utils/draftFlowStore';
import {
  initializeWebNotifications,
  INCOMING_NOTIFICATION_EVENT,
} from './services/notificationService';

// Auth Screens
import LoginScreen from './screens/auth/LoginScreen';
import TestLoginScreen from './screens/auth/TestLoginScreen';

// Customer Screens
import HomeScreen from './screens/customer/HomeScreen';
import SearchScreen from './screens/customer/SearchScreen';
import JourneyResultsScreen from './screens/customer/JourneyResultsScreen';
import SeatSelectionScreen from './screens/customer/SeatSelectionScreen';
import PassengerDetailsScreen from './screens/customer/PassengerDetailsScreen';
import BookingConfirmationScreen from './screens/customer/BookingConfirmationScreen';
import MyBookingsScreen from './screens/customer/MyBookingsScreen';
import BookingDetailsScreen from './screens/customer/BookingDetailsScreen';
import LiveTrackingScreen from './screens/customer/LiveTrackingScreen';
import YatraListScreen from './screens/customer/YatraListScreen';
import YatraDetailsScreen from './screens/customer/YatraDetailsScreen';
import RentalRequestScreen from './screens/customer/RentalRequestScreen';
import FoodHomeScreen from './screens/customer/FoodHomeScreen';
import WalletScreen from './screens/customer/WalletScreen';
import NotificationsScreen from './screens/customer/NotificationsScreen';

// Owner Screens
import OwnerDashboardScreen from './screens/owner/OwnerDashboardScreen';
import BusManagementScreen from './screens/owner/BusManagementScreen';
import SmartRouteBuilderScreen from './screens/owner/SmartRouteBuilderScreen';
import OwnerYatraScreen from './screens/owner/OwnerYatraScreen';

// Staff Screens
import StaffDashboardScreen from './screens/staff/StaffDashboardScreen';
import QRScannerScreen from './screens/staff/QRScannerScreen';
import PassengerManifestScreen from './screens/staff/PassengerManifestScreen';
import ManualVerificationScreen from './screens/staff/ManualVerificationScreen';
import ManualLocationScreen from './screens/staff/ManualLocationScreen';

// Developer & Common
import DeveloperDashboardScreen from './screens/developer/DeveloperDashboardScreen';
import BookingWorkflowScreen from './screens/developer/BookingWorkflowScreen';
import QaTestingPortalScreen from './screens/developer/QaTestingPortalScreen';
import ProfileScreen from './screens/common/ProfileScreen';

function App() {
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('phone'); // 'phone' or 'web'
  const [liveNotifToast, setLiveNotifToast] = useState(null);
  const [routeTransitioning, setRouteTransitioning] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const scrollContainerRef = useRef(null);
  const scrollPositionsRef = useRef({});
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => {
      scrollPositionsRef.current[location.key] = el.scrollTop;
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [location.key]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    const targetTop =
      navigationType === 'POP'
        ? (scrollPositionsRef.current[location.key] ?? 0)
        : 0;
    const applyScroll = () => {
      if (el) el.scrollTop = targetTop;
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: navigationType === 'POP' ? targetTop : 0, behavior: 'auto' });
      }
    };
    applyScroll();
    const rafId = requestAnimationFrame(applyScroll);
    return () => cancelAnimationFrame(rafId);
  }, [location.key, location.pathname, location.search, navigationType]);

  useEffect(() => {
    setRouteTransitioning(true);
    if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/test-login') {
      clearAllFlowDrafts();
    }
    const tId = setTimeout(() => setRouteTransitioning(false), 380);
    return () => clearTimeout(tId);
  }, [location.pathname]);

  useEffect(() => {
    initializeWebNotifications(user);
  }, [user?._id, user?.id]);

  useEffect(() => {
    let timer = null;
    const onIncoming = (e) => {
      if (!e?.detail) return;
      setLiveNotifToast(e.detail);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setLiveNotifToast(null), 4500);
    };
    window.addEventListener(INCOMING_NOTIFICATION_EVENT, onIncoming);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(INCOMING_NOTIFICATION_EVENT, onIncoming);
    };
  }, []);

  // Hide bottom nav on specific fullscreen views like scanner, auth screens, and live tracking
  const hideBottomNavOnRoutes = ['/staff/scanner', '/login', '/test-login'];
  const showBottomNav = !hideBottomNavOnRoutes.includes(location.pathname) && !location.pathname.startsWith('/live-tracking');

  return (
    <>
      {liveNotifToast && (
        <div
          onClick={() => {
            setLiveNotifToast(null);
            navigate('/notifications');
          }}
          style={{
            position: 'fixed',
            top: '14px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(92vw, 370px)',
            background: '#0f172a',
            color: '#ffffff',
            borderRadius: '14px',
            padding: '11px 14px',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(99, 102, 241, 0.5)',
            zIndex: 10000,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
          }}
        >
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '10px',
            background: '#4f46e5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <BellRing size={16} color="#fef08a" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffffff' }}>
              {liveNotifToast.title}
            </div>
            <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '2px' }}>
              {liveNotifToast.body}
            </div>
          </div>
        </div>
      )}

      {/* Floating Testing Companion for Developers / Testers */}
      <Header 
        onOpenRoleModal={() => setIsRoleModalOpen(true)}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode(prev => prev === 'phone' ? 'web' : 'phone')}
      />

      {/* ─── Authentic Native Mobile Container ────────────── */}
      <div className={`phone-device-shell ${viewMode === 'web' ? 'web-mode' : ''}`}>
        {/* Scrollable Mobile Screen Content */}
        <div className="mobile-screen-scroll" ref={scrollContainerRef}>
          <Routes>
            {/* Customer Experience Routes */}
            <Route path="/" element={<HomeScreen />} />
            <Route path="/search" element={<SearchScreen />} />
            <Route path="/results" element={<JourneyResultsScreen />} />
            <Route path="/seat-selection/:busId" element={<SeatSelectionScreen />} />
            <Route path="/passengers" element={<PassengerDetailsScreen />} />
            <Route path="/checkout" element={<BookingConfirmationScreen />} />
            <Route path="/my-bookings" element={<MyBookingsScreen />} />
            <Route path="/booking/:id" element={<BookingDetailsScreen />} />
            <Route path="/live-tracking/:tripId" element={<LiveTrackingScreen />} />
            <Route path="/yatra" element={<YatraListScreen />} />
            <Route path="/yatra/:packageId" element={<YatraDetailsScreen />} />
            <Route path="/rentals" element={<RentalRequestScreen />} />
            <Route path="/food" element={<FoodHomeScreen />} />
            <Route path="/wallet" element={<WalletScreen />} />
            <Route path="/notifications" element={<NotificationsScreen />} />
            <Route path="/profile" element={<ProfileScreen onOpenRoleModal={() => setIsRoleModalOpen(true)} />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/test-login" element={<TestLoginScreen />} />

            {/* Bus Owner Routes */}
            <Route path="/owner/dashboard" element={<OwnerDashboardScreen />} />
            <Route path="/owner/buses" element={<BusManagementScreen />} />
            <Route path="/owner/routes" element={<SmartRouteBuilderScreen />} />
            <Route path="/owner/routes/builder" element={<SmartRouteBuilderScreen />} />
            <Route path="/owner/yatra" element={<OwnerYatraScreen />} />
            <Route path="/owner/revenue" element={<WalletScreen />} />

            {/* Staff Routes */}
            <Route path="/staff/dashboard" element={<StaffDashboardScreen />} />
            <Route path="/staff/scanner" element={<QRScannerScreen />} />
            <Route path="/staff/manifest" element={<PassengerManifestScreen />} />
            <Route path="/staff/verify" element={<ManualVerificationScreen />} />
            <Route path="/staff/location" element={<ManualLocationScreen />} />

            {/* Developer Cockpit */}
            <Route path="/developer" element={<DeveloperDashboardScreen />} />
            <Route path="/workflow" element={<BookingWorkflowScreen />} />
            <Route path="/qa-portal" element={<QaTestingPortalScreen />} />
          </Routes>
        </div>

        {/* Authentic React Native Bottom Tab Bar */}
        {showBottomNav && <BottomNav />}
      </div>

      {/* Role Testing Modal */}
      <RoleSwitcherModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
      />

      {/* Universal Floating QA Feedback & AI Auto-Fix Widget */}
      <FloatingFeedbackWidget viewMode={viewMode} />
      <BusRouteLoaderOverlay visible={routeTransitioning} />
    </>
  );
}

export default App;
