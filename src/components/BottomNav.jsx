// ==================== src/components/BottomNav.jsx (EXACT REACT NATIVE TAB BAR) ====================
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLanguage } from '../context/LanguageContext';
import {
  Home,
  Ticket,
  Briefcase,
  UtensilsCrossed,
  User,
  BarChart3,
  Bus,
  QrCode,
  Users,
  Settings,
  Wrench,
  ShieldCheck,
  Sparkles,
  KeyRound
} from 'lucide-react';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeRole } = useSelector((state) => state.auth);
  const { t } = useLanguage();




  // Exact 5 Tabs from CustomerStack.js: HomeTab, BookingsTab, ServicesTab, FoodTab, ProfileTab
  const customerTabs = [
    { path: '/', label: t('tabs.home', 'Home'), icon: Home },
    { path: '/my-bookings', label: t('tabs.trips', 'My Trips'), icon: Ticket },
    { path: '/rentals', label: t('tabs.services', 'Services'), icon: Briefcase },
    { path: '/food', label: t('tabs.food', 'Food'), icon: UtensilsCrossed },
    { path: '/profile', label: t('tabs.profile', 'Profile'), icon: User },
  ];

  // OwnerStack.js Tabs
  const ownerTabs = [
    { path: '/owner/dashboard', label: t('tabs.dashboard', 'Dashboard'), icon: BarChart3 },
    { path: '/owner/buses', label: t('tabs.buses', 'Buses'), icon: Bus },
    { path: '/owner/routes', label: t('tabs.routes', 'Routes'), icon: Settings },
    { path: '/wallet', label: t('tabs.revenue', 'Revenue'), icon: Ticket },
    { path: '/profile', label: t('tabs.profile', 'Profile'), icon: User },
  ];

  // StaffStack.js Tabs
  const staffTabs = [
    { path: '/staff/dashboard', label: t('tabs.dashboard', 'Dashboard'), icon: Bus },
    { path: '/staff/scanner', label: t('tabs.scanQr', 'Scan QR'), icon: QrCode },
    { path: '/staff/manifest', label: t('tabs.manifest', 'Manifest'), icon: Users },
    { path: '/staff/verify', label: t('tabs.verifyOtp', 'Verify OTP'), icon: KeyRound },
    { path: '/profile', label: t('tabs.profile', 'Profile'), icon: User },
  ];

  // VendorStack.js Tabs
  const vendorTabs = [
    { path: '/food', label: t('tabs.orders', 'Orders'), icon: UtensilsCrossed },
    { path: '/wallet', label: t('tabs.earnings', 'Earnings'), icon: Ticket },
    { path: '/profile', label: t('tabs.profile', 'Profile'), icon: User },
  ];

  // ProviderStack.js Tabs
  const providerTabs = [
    { path: '/rentals', label: t('tabs.requests', 'Requests'), icon: Wrench },
    { path: '/wallet', label: t('tabs.wallet', 'Wallet'), icon: Ticket },
    { path: '/profile', label: t('tabs.profile', 'Profile'), icon: User },
  ];

  // AdminStack.js Tabs
  const adminTabs = [
    { path: '/owner/dashboard', label: t('tabs.oversight', 'Oversight'), icon: ShieldCheck },
    { path: '/developer?tab=homeCms', label: t('tabs.homeAds', 'Home Ads'), icon: Sparkles },
    { path: '/staff/manifest', label: t('tabs.manifest', 'Manifest'), icon: Users },
    { path: '/profile', label: t('tabs.profile', 'Profile'), icon: User },
  ];

  let currentTabs = customerTabs;
  if (activeRole === 'owner') currentTabs = ownerTabs;
  else if (activeRole === 'staff') currentTabs = staffTabs;
  else if (activeRole === 'vendor') currentTabs = vendorTabs;
  else if (activeRole === 'provider') currentTabs = providerTabs;
  else if (activeRole === 'admin') currentTabs = adminTabs;

  return (
    <nav style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 'calc(60px + env(safe-area-inset-bottom, 0px))',
      backgroundColor: '#ffffff',
      borderTop: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      zIndex: 90,
      padding: '4px 6px calc(6px + env(safe-area-inset-bottom, 0px))',
      boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.04)',
    }}>
      {currentTabs.map((tab) => {
        const Icon = tab.icon;
        const tabPathname = tab.path.split('?')[0];
        const isActive = location.pathname === tabPathname ||
          (tabPathname !== '/' && location.pathname.startsWith(tabPathname));

        const activeColor = activeRole === 'owner' ? '#eab308'
          : activeRole === 'staff' ? '#0ea5e9'
            : activeRole === 'vendor' ? '#f97316'
              : activeRole === 'provider' ? '#10b981'
                : '#6366f1';

        return (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              flex: 1,
              height: '100%',
              color: isActive ? activeColor : '#9ca3af',
              transition: 'all 0.15s ease',
              padding: '4px 0',
            }}
          >
            <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} color={isActive ? activeColor : '#9ca3af'} />
            <span style={{
              fontSize: '11px',
              fontWeight: isActive ? 600 : 500,
            }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
