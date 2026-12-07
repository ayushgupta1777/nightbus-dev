# QA Resolution & Staging Audit Log

This document tracks all QA issues reported during testing (manual and automated) on the **NightBus DEV Staging Cockpit** ([https://ayushgupta1777.github.io/nightbus-dev/](https://ayushgupta1777.github.io/nightbus-dev/)), their root cause analysis, code fixes, and verification status before production deployment.

---

## 📊 Summary Metrics

| Metric | Value |
| :--- | :--- |
| **Pipeline Status** | 🟢 Active & Autonomous |
| **Testing Cockpit URL** | [https://ayushgupta1777.github.io/nightbus-dev/](https://ayushgupta1777.github.io/nightbus-dev/) |
| **Backend API** | `https://server.nightbusjourney.com/api/qa-feedback` |
| **Resolver Script** | [scripts/qaResolver.js](file:///a:/warrol/bus/web/scripts/qaResolver.js) |
| **Queue Policy** | Auto-logged to this file & erased from live queue upon resolution |

---

## 📜 Resolved Issues Audit Trail

### [MEDIUM] Ticket `6ae24038e144f6f7e88eb9bb` - in that bottom side that is cutting half that bottom feature
- **Timestamp**: 2026-10-28 18:40:31 UTC
- **Route & Screen**: `/` (`HomeScreen`)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](file:///a:/warrol/bus/web/src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: In that bottom side that is cutting half that bottom feature or option in that page looking it item few of going outside only half visible.
- **Root Cause**: The scrollable container did not have sufficient bottom clearance above the fixed bottom navigation bar (`BottomNav`), and quick service items lacked flex/min-width constraints.
- **AI Resolution**: Increased scroll container bottom padding to 100px so bottom cards/features scroll completely clear above the bottom bar. Constrained Quick Services grid items with `minWidth: 0` and text-overflow ellipsis to prevent horizontal clipping.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Verification**: Production build verified (`npm run build`). Deployed to staging.
- **Status**: Verified & Erased from Live Database Queue

---

### [MEDIUM] Ticket `6ae871fbe144f6f7e88fe552` - Test ticket: Verify autonomous resolve and erase
- **Timestamp**: 2026-11-02 11:20:20 UTC
- **Route & Screen**: `/profile` (ProfileScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/common/ProfileScreen.jsx](file:///a:/warrol/bus/web/src/screens/common/ProfileScreen.jsx)
- **Reported Issue**: Testing that AI can fetch, log, and erase this ticket from the database
- **AI Resolution**: Verified end-to-end resolution and auto-erase pipeline
- **Files Modified**: `src/screens/common/ProfileScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue

---



tghat    will aculay  gaon start   righat so  why you are  say inthat  athat  on     journy  statuse shoudl be perfect like  yet  to  strt  an d   if  dta that come   to    perlt statuse chnage   and also  add more  few dta like  for  netc   one  week   add  ayatat  for  every dat y  that will  stsrat  for  somwher so that we can stet that    
### [HIGH] Ticket `6aefd89ae144f6f7e89282d4` - Register new coach 
Add route  were to we're we go
- **Timestamp**: 2026-12-06 18:03:01 UTC
- **Route & Screen**: `/owner/buses` (BusManagementScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/BusManagementScreen.jsx](src/screens/owner/BusManagementScreen.jsx)
- **Reported Issue**: Register new coach  Add route  were to we're we go
- **AI Resolution**: Added Primary Route (From origin, To destination, Departure Time, Arrival Time) fields to the Register New Coach modal in BusManagementScreen.jsx, synced Coach Type seat counts, and generated outbound/return corridors from the entered route instead of hardcoding Bhopal ISBT.
- **Files Modified**: `src/screens/owner/BusManagementScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1559b5efb2d817df3f9174` - Rezopay company name change night bus
- **Timestamp**: 2026-12-06 18:11:15 UTC
- **Route & Screen**: `/checkout` (BookingConfirmationScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/BookingConfirmationScreen.jsx](src/screens/customer/BookingConfirmationScreen.jsx)
- **Reported Issue**: Rezopay company name change night bus
- **AI Resolution**: Changed Razorpay checkout company name to 'Night Bus' in BookingConfirmationScreen.jsx and YatraDetailsScreen.jsx.
- **Files Modified**: `src/screens/customer/BookingConfirmationScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b15551aefb2d817df3f2bc9` - Work on ui 
 all, heritage, pilgrimag
- **Timestamp**: 2026-12-06 18:11:16 UTC
- **Route & Screen**: `/yatra` (YatraListScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/YatraListScreen.jsx](src/screens/customer/YatraListScreen.jsx)
- **Reported Issue**: Work on ui   all, heritage, pilgrimag
- **AI Resolution**: Redesigned Yatra category filter pills (All, Pilgrimage, Heritage, Adventure, Leisure) with responsive flex-wrap, count badges, uniform pilgrimage/religious matching, and card category badges in YatraListScreen.jsx.
- **Files Modified**: `src/screens/customer/YatraListScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b15583defb2d817df3f2bdf` - I have generate a ticket the name was amit kumar 28 area old...
- **Timestamp**: 2026-12-06 18:11:16 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: I have generate a ticket the name was amit kumar 28 area old but ticket is not show on yatre booking
- **AI Resolution**: Added dedicated yatraBookings persistence in bookingSlice.js, dispatched addYatraBooking from YatraDetailsScreen.jsx, opened MyBookingsScreen directly on the Yatra Tours tab when navigating from Yatra checkout, and displayed pilgrim names/ages.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6aefd790e144f6f7e8928285` - Katni to jabalpur just generate ticket  
Barth no. L1,L4,
L1...
- **Timestamp**: 2026-12-06 18:11:16 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: Katni to jabalpur just generate ticket   Barth no. L1,L4, L10, L17 L11, L12
- **AI Resolution**: Persisted bus bookings in bookingSlice.js localStorage, merged local and backend bookings newest-first in MyBookingsScreen.jsx, and enabled flex-wrap for multi-berth badge lists.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6aeadefde144f6f7e891fc5d` - Katni to jabalpur ticket book just now but in ticket section...
- **Timestamp**: 2026-12-06 18:11:17 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: Katni to jabalpur ticket book just now but in ticket section not showing
- **AI Resolution**: Fixed MyBookingsScreen.jsx overwriting Redux bookings on load by merging and deduplicating localStorage + backend bookings sorted newest-first.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6aefd96fe144f6f7e893055f` - Trip of Katni to jabalpur  5430 rs is not show in bus owner ...
- **Timestamp**: 2026-12-06 18:11:17 UTC
- **Route & Screen**: `/owner/revenue` (AppScreen (/owner/revenue))
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/...](src/screens/...)
- **Reported Issue**: Trip of Katni to jabalpur  5430 rs is not show in bus owner and pay out also not show
- **AI Resolution**: Fixed ownerService.js revenue/settlements/withdraw endpoints, updated WalletScreen.jsx (/owner/revenue) to show trip earnings + local trip revenue and a Payouts & Settlements tab with withdrawal support, and updated OwnerDashboardScreen.jsx.
- **Files Modified**: `src/screens/...`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b15a5dbefb2d817df3ff79f` - that otp is one of the issue  that i finout  here  like can ...
- **Timestamp**: 2026-12-06 18:15:47 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: that otp is one of the issue  that i finout  here  like can  again see that issue porly lke that sjhoing      wrong kind of otp and that is not look proper
- **AI Resolution**: Fixed invalid/non-numeric boarding OTPs (such as 'emo_01' or hex _id slices) by adding resolveSixDigitOtp() in MyBookingsScreen.jsx, generating explicit 6-digit boardingOtp at booking time in BookingConfirmationScreen.jsx and YatraDetailsScreen.jsx, and rendering a dedicated 6-digit Boarding OTP strip on Bus and Yatra cards.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b16816cefb2d817df410f9e` - Their in save button
- **Timestamp**: 2026-12-07 10:04:38 UTC
- **Route & Screen**: `/owner/routes/builder` (SmartRouteBuilderScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/SmartRouteBuilderScreen.jsx](src/screens/owner/SmartRouteBuilderScreen.jsx)
- **Reported Issue**: Their in save button
- **AI Resolution**: Added a top header Save Route button, sticky bottom Save Action Bar, explicit validation toast feedback, and Edit & Save actions on existing corridor cards in SmartRouteBuilderScreen.jsx.
- **Files Modified**: `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b168134efb2d817df410f9b` - Complete the full setup of bus route setting
- **Timestamp**: 2026-12-07 10:04:39 UTC
- **Route & Screen**: `/owner/routes/builder` (SmartRouteBuilderScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/SmartRouteBuilderScreen.jsx](src/screens/owner/SmartRouteBuilderScreen.jsx)
- **Reported Issue**: Complete the full setup of bus route setting
- **AI Resolution**: Completed full bus route settings in SmartRouteBuilderScreen.jsx and ownerService.js: added Assigned Coach/Bus selector, editable Total Distance and Rate/KM, Operating Days (Mon-Sun + Daily/Weekdays/Weekends presets), Schedule Type, Multi-Round trip departures, Manual Approval toggle, Auto-Create Return Corridor option, Sort KM for stops, and full route editing.
- **Files Modified**: `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---
