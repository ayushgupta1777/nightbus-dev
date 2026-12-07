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

### [HIGH] Ticket `6b16fa00efb2d817df42d65c` - Change of color combination to ui
- **Timestamp**: 2026-12-07 18:31:21 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Change of color combination to ui
- **AI Resolution**: Refreshed HomeScreen.jsx color combination with Midnight Navy-Indigo gradient (#0f172a -> #1e1b4b -> #312e81), warm amber gold (#f59e0b) accents, and high-contrast card surfaces.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b16f9beefb2d817df42d64d` - Admin can approval of withdrawal payout to bus owner
- **Timestamp**: 2026-12-07 18:31:22 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `admin` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: Admin can approval of withdrawal payout to bus owner
- **AI Resolution**: Added Admin Payout Approvals queue to OwnerDashboardScreen.jsx when activeRole is admin, integrating GET /admin/settlements/all, local payout requests, and Approve/Reject actions via PATCH /admin/settlements/:id/status.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b16f8dfefb2d817df42d608` - Give all overview of all companies buses show in the admin
- **Timestamp**: 2026-12-07 18:31:23 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `admin` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: Give all overview of all companies buses show in the admin
- **AI Resolution**: Added Admin All Companies & Buses overview in OwnerDashboardScreen.jsx grouping all operators and fleet buses (from /admin/buses, localStorage, and multi-company fleet data) with search and seat counts.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b16f7cdefb2d817df42bbb9` - The food order bottom page  hide by ui give a full page of b...
- **Timestamp**: 2026-12-07 18:31:24 UTC
- **Route & Screen**: `/food` (FoodHomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/FoodHomeScreen.jsx](src/screens/customer/FoodHomeScreen.jsx)
- **Reported Issue**: The food order bottom page  hide by ui give a full page of bottom
- **AI Resolution**: Fixed bottom clipping and BottomNav overlap in FoodHomeScreen.jsx by increasing scroll bottom clearance and switching the floating cart bar to sticky positioning above BottomNav.
- **Files Modified**: `src/screens/customer/FoodHomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b16f6e6efb2d817df42bbb0` - I have generate a ti yatra packag but not show in page
- **Timestamp**: 2026-12-07 18:31:24 UTC
- **Route & Screen**: `/yatra` (YatraListScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/YatraListScreen.jsx](src/screens/customer/YatraListScreen.jsx)
- **Reported Issue**: I have generate a ti yatra packag but not show in page
- **AI Resolution**: Persisted owner-generated Yatra packages in localStorage from OwnerYatraScreen.jsx (also fixed /bus-owner/buses endpoint) and merged them into YatraListScreen.jsx and YatraDetailsScreen.jsx.
- **Files Modified**: `src/screens/customer/YatraListScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b16f629efb2d817df42bba9` - Instant booking feature give pickup-drop pointto set by the ...
- **Timestamp**: 2026-12-07 18:31:24 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Instant booking feature give pickup-drop pointto set by the bus owner
- **AI Resolution**: Added owner-defined Pickup & Drop Point selectors and Instant Book flow in HomeScreen.jsx, carried through JourneyResultsScreen, SeatSelectionScreen, PassengerDetailsScreen, and BookingConfirmationScreen, with pickup/drop configuration in BusManagementScreen.jsx.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b16adddefb2d817df42bb61` - I have setup of nayak night bus  40 seater did not show  in ...
- **Timestamp**: 2026-12-07 18:31:25 UTC
- **Route & Screen**: `/owner/buses` (BusManagementScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/BusManagementScreen.jsx](src/screens/owner/BusManagementScreen.jsx)
- **Reported Issue**: I have setup of nayak night bus  40 seater did not show  in buses page
- **AI Resolution**: Connected BusManagementScreen.jsx to getOwnerBuses() and addBus() on mount/submit, added editable seat capacity (e.g. 40-seater) and pickup/drop inputs, and synced localStorage + toast feedback.
- **Files Modified**: `src/screens/owner/BusManagementScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b16862cefb2d817df428563` - Intermediate  halt full page is not show
- **Timestamp**: 2026-12-07 18:31:25 UTC
- **Route & Screen**: `/owner/routes/builder` (SmartRouteBuilderScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/SmartRouteBuilderScreen.jsx](src/screens/owner/SmartRouteBuilderScreen.jsx)
- **Reported Issue**: Intermediate  halt full page is not show
- **AI Resolution**: Added a dedicated 3rd top mode tab (Halts) and Full Page button in SmartRouteBuilderScreen.jsx so Intermediate Halts and Pickup/Drop stages open in a full-screen editor.
- **Files Modified**: `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b16fa71efb2d817df430ab6` - Clearly full page no show
- **Timestamp**: 2026-12-07 18:32:31 UTC
- **Route & Screen**: `/owner/routes/builder` (SmartRouteBuilderScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/SmartRouteBuilderScreen.jsx](src/screens/owner/SmartRouteBuilderScreen.jsx)
- **Reported Issue**: Clearly full page no show
- **AI Resolution**: Made SmartRouteBuilderScreen.jsx full-width (width: 100%, boxSizing: border-box) with 140px bottom clearance, dedicated Halts full-page tab, and sticky header Save button on both Route Setup and Halts views.
- **Files Modified**: `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b16fbbfefb2d817df430af4` - Give all details of yatra and pickups and drop point
- **Timestamp**: 2026-12-07 18:34:08 UTC
- **Route & Screen**: `/yatra` (YatraListScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/YatraListScreen.jsx](src/screens/customer/YatraListScreen.jsx)
- **Reported Issue**: Give all details of yatra and pickups and drop point
- **AI Resolution**: Added full Yatra package descriptions, departure times, pickupPoints, dropPoints, and all highlights on YatraListScreen.jsx cards, Pickup & Drop Points card on YatraDetailsScreen.jsx, and pickup/drop inputs in OwnerYatraScreen.jsx.
- **Files Modified**: `src/screens/customer/YatraListScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [CRITICAL] Ticket `6b170cfaefb2d817df445b1a` - Yaar ismein na ismein ismein ek bahut badi chij machine hai ...
- **Timestamp**: 2026-12-07 19:52:51 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Yaar ismein na ismein ismein ek bahut badi chij machine hai samajhna bahut bada fees aur ek messenger a raha hai yah feature hai cancellation ka first off all ine d Yatra booking site Yatra booking mein cancellation hai hi nahin aap cancellation Kaisa banana hai yah top class one of the great joki Aaj Tak nahin hua aur Aisa friend banana jismein 1000000 problem ho is level ka cancellation banana hai samjho time per cancellation policy show karni hai properli highlight karni t he policy kahan se decide hongi yah bus vah site jo hai na Sahi 10 minut side bus hona decide Karen bus hona side se basona decide Karega yah policy per yad rakhna pas owner ko apan likhane nahin Dena bus hunar ko yah policy likhane nahin Dena yah print policy karenge please set policy is rahenge please kaisi rahengi yah Jo admin Hai admin decide Karega aur bus owner site Khali options honge ki kaun si type ki policies aapko rakhni hai select karne ki theek hai aur ISI policy ke according hoga chalega theek hai cancel hoga theek hai inhi policy yah policy bahut important hongi yah Jo admin rahega chutiya vahi decide Karen photo site Karega ki kaun si policy kitni policies Hain matlab obviously like options rahenge to bus owner ka option dikh raha hai bus owner ko option dikha rahe hain per admin kya rahega ki admin yah options banaega alag alag aur ek option ke andar kafi jyada content incluid rahega matlab ek option mein ek policy nahin rahegi ek option ke andar multiple policies aaengi proper review karne ka option hai jismein view policies likha rahe ho bus owner dekh paye aur yahi policy 24 select Karega bus hunar ko bus booking karte time pura show hoga highlight Karega jismein koi bhi bad mein चिक-चिक Na Ho samajh gaye aap yahi policy jab Koi kab lagu Ho jaayengi Jaise koi book Karega vah wali bus cancellation cancellation mein yah lagu hongi samajh gaye aap isko apan ko properli banana hai top class wonderful Jo ho sakta hai
- **AI Resolution**: Implemented full Cancellation Policy & Refund system: Admin multi-slab preset creator in OwnerDashboardScreen, Owner preset-only selector + View Policies modal in BusManagementScreen and OwnerYatraScreen, highlighted policy cards in JourneyResultsScreen, BookingConfirmationScreen and YatraDetailsScreen, and live refund breakdown cancellation flow for Bus & Yatra tickets in MyBookingsScreen and BookingDetailsScreen.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b170263efb2d817df43d33e` - फूड में फूड का जो पेज है उसमें सबसे नीचे बॉटम का कुछ भी शो न...
- **Timestamp**: 2026-12-07 19:52:51 UTC
- **Route & Screen**: `/food` (FoodHomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/FoodHomeScreen.jsx](src/screens/customer/FoodHomeScreen.jsx)
- **Reported Issue**: फूड में फूड का जो पेज है उसमें सबसे नीचे बॉटम का कुछ भी शो नहीं हो रहा है बहुत सारी चीज छुप जा रही है उसमें इंप्रूवमेंट लो और उसको शो करो ऊपर
- **AI Resolution**: Fixed mobile flex-scroll bottom clipping in index.css (.mobile-screen-scroll::after spacer) and added explicit bottom spacer + drawer padding in FoodHomeScreen so bottom items, cart bar, and checkout modal confirm button are fully reachable.
- **Files Modified**: `src/screens/customer/FoodHomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b16fe2eefb2d817df433234` - Instant confirm ticket  but we have to improve in the bus ow...
- **Timestamp**: 2026-12-07 19:52:52 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Instant confirm ticket  but we have to improve in the bus owner side to set a drop and pickup point That bus owner can select the pickup and drop
- **AI Resolution**: Added interactive Set Pickup & Drop modal and one-tap preset boarding/drop point chips in BusManagementScreen Add Coach form, persisted to owner buses for Customer Instant Book and route selection.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b16fcf4efb2d817df433219` - Book intercity bus  Katni to jabalpur  show page of buses bu...
- **Timestamp**: 2026-12-07 19:52:52 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Book intercity bus  Katni to jabalpur  show page of buses but in bottom hidden
- **AI Resolution**: Fixed intercity bus search results bottom scroll clearance in JourneyResultsScreen (paddingBottom 140px + .mobile-screen-scroll::after spacer) and raised SeatSelectionScreen sticky bar above BottomNav.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---
