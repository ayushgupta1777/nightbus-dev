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

### [HIGH] Ticket `6b17e3c6efb2d817df461872` - तीर्थ यात्रा पैनल डिटेल में अपन को कस्टमर को सेलेक्ट करने के...
- **Timestamp**: 2026-12-08 11:49:45 UTC
- **Route & Screen**: `/yatra` (YatraListScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/YatraListScreen.jsx](src/screens/customer/YatraListScreen.jsx)
- **Reported Issue**: तीर्थ यात्रा पैनल डिटेल में अपन को कस्टमर को सेलेक्ट करने के लिए सीट लेआउट देना है बस का सीट लेआउट कस्टमर कैन सिलेक्ट और सेट तो यात्रा तीर्थ यात्रा में जाने के लिए वह अपनी सीट को चैन स्वयं ही कर सकता है कृपया हमें सेट कर ले आउट बना कर दीजिए जिससे कस्टमर को आसानी हो सिलेक्ट सेट को सेलेक्ट करने में और यह यात्रा की यात्रा यात्रा पैकेज यात्रा बुकिंग वाले में है
- **AI Resolution**: Added interactive Lower/Upper coach seat layout selector in YatraDetailsScreen (Overview & Reservation Modal), badge in YatraListScreen, and selectedSeats display in MyBookingsScreen & OwnerYatraScreen manifest.
- **Files Modified**: `src/screens/customer/YatraListScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b17e366efb2d817df461862` - मैनेज फीट मैनेज फीट में बस नहीं शो हो रही कल मैं एक बस बनाई ...
- **Timestamp**: 2026-12-08 11:49:46 UTC
- **Route & Screen**: `/owner/buses` (BusManagementScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/BusManagementScreen.jsx](src/screens/owner/BusManagementScreen.jsx)
- **Reported Issue**: मैनेज फीट मैनेज फीट में बस नहीं शो हो रही कल मैं एक बस बनाई थी नाइट बस जर्नी से वह उसमें सोई नहीं हो रही है 40 सीटर गाड़ी को मैंने क्रिएट किया था एक नाइट पर जर्नी के नाम से वह क्यों नहीं शो हो रही है क्रिएट कर रहा हूं तो बन रही है कि नहीं बन रही है और नहीं बन रही तो बनाओ उसको शो होना चाहिए सामने पैनल में
- **AI Resolution**: Fixed Manage Fleet bus creation & visibility in BusManagementScreen: immediate optimistic localStorage + state save before API sync, non-blocking validation/fallback reg generation, search filter, and 92px modal bottom padding above BottomNav.
- **Files Modified**: `src/screens/owner/BusManagementScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b17e2faefb2d817df46185b` - इंटरमीडिएट हॉट एंड फूड प्लाजा पूरा पैनल शो नहीं हो रहा है आध...
- **Timestamp**: 2026-12-08 11:49:46 UTC
- **Route & Screen**: `/owner/routes/builder` (SmartRouteBuilderScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/SmartRouteBuilderScreen.jsx](src/screens/owner/SmartRouteBuilderScreen.jsx)
- **Reported Issue**: इंटरमीडिएट हॉट एंड फूड प्लाजा पूरा पैनल शो नहीं हो रहा है आधा आधा पैनल सूरत हो रहा है इंटरमीडिएट हॉट एंड फूड प्लाजा में जितने भी स्टॉपेज दिए वह आधे अधूरे शो हो रहे हैं और शॉप बटन भी शो नहीं हो रही है से बटन भी शो नहीं हो रही है इसको थोड़ा ठीक करिए इंप्रूवमेंट लाइए और नए फीचर्स के दिखाइए इसको नया
- **AI Resolution**: Fixed Intermediate Halts & Food Plazas horizontal/vertical clipping and Save button visibility in SmartRouteBuilderScreen with responsive wrapping headers, minWidth:0 grids, +Food Plaza preset action, plaza amenity tags, and sticky Save controls.
- **Files Modified**: `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b17e277efb2d817df45fe39` - In admin site hamen Puri buses ka interface chahie kitni bus...
- **Timestamp**: 2026-12-08 11:49:46 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `admin` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: In admin site hamen Puri buses ka interface chahie kitni bus Hai kitne owner kitni base run kar rahi hai kitne bus owner Ne registered Kiya Hai bus Ko theek hai aur kitni buses running chal rahi hai on duty per chal rahi hai kitnon ki payment payout approvel and reject option dena ha
- **AI Resolution**: Built Admin Fleet Oversight dashboard in OwnerDashboardScreen showing total owners, all registered buses, Running/On-Duty vs In-Depot filters, and per-owner pending payout links.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b17e1d4efb2d817df45fe36` - एडमिन साइट विड्रोल ऑप्शन अप्रूवल और रिजेक्शन रिजेक्ट रिजेक्ट...
- **Timestamp**: 2026-12-08 11:49:47 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `admin` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: एडमिन साइट विड्रोल ऑप्शन अप्रूवल और रिजेक्शन रिजेक्ट रिजेक्ट ऑप्शन में अपना पेमेंट विड्रोल करना है चाह रहा है तो डायरेक्ट तो करेगा नहीं वह हमारी चालू करेगा एडमिन को अप्रूवल देना पड़े ऐसा एक ऑप्शन डालो ऑप्शन हो अप्रूवल और रिजेक्ट का या उसको देना चाहते कि नहीं देना चाहते ऑथराइज्ड बाय थे एडमिन साइड मनी विड्रोल ऑप्शन अप्रूवल ओर रिजेक्टेड का ऑप्शन
- **AI Resolution**: Implemented Admin Money Withdrawal Approval & Rejection workflow in OwnerDashboardScreen Payouts tab with status filters, rejection note modal, and persisted decision sync to owner WalletScreen.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b17e173efb2d817df45fd6e` - यात्रा पैकेज में ऑटो कंफर्मेशन एंड मैन्युअल अप्रूवल ऑप्शंस ह...
- **Timestamp**: 2026-12-08 11:49:47 UTC
- **Route & Screen**: `/yatra` (YatraListScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/YatraListScreen.jsx](src/screens/customer/YatraListScreen.jsx)
- **Reported Issue**: यात्रा पैकेज में ऑटो कंफर्मेशन एंड मैन्युअल अप्रूवल ऑप्शंस होना चाहिए ताकि कस्टमर को यह पता चले कि ऑटो कंफर्मेशन में ही जाएगा और यह मैन्युअल कंफर्मेशन के लिए जाएगा मैन्युअल अप्रूवल के लिए जाएगा
- **AI Resolution**: Added Auto-Confirmation vs Manual Owner Approval mode in OwnerYatraScreen (create & live card toggle), YatraListScreen badges, YatraDetailsScreen checkout notice & pending_approval booking status, and Owner approve/reject actions in Pilgrim Manifest.
- **Files Modified**: `src/screens/customer/YatraListScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17c02eefb2d817df45d60e` - अपन को इंस्टेंट कंफर्मेशन में जो ओनर पिकअप पॉइंट ड्रॉप प्वाइ...
- **Timestamp**: 2026-12-08 11:49:47 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: अपन को इंस्टेंट कंफर्मेशन में जो ओनर पिकअप पॉइंट ड्रॉप प्वाइंट है जो पैनल बना हुआ है इसको हटाना है यह शो यह सही नहीं लग रहा है उसे पैनल में इंस्टेंट कंफर्मेशन वाले पैनल में यह सही नहीं लग रहा है इसको हटाना है
- **AI Resolution**: Removed the extra Owner Pickup & Drop box panel in HomeScreen and kept clean Pickup Point and Drop Point select inputs.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17bfd2efb2d817df4539d9` - एक वक्त पर एक टिकट कैंसिल हो जो कैंसिल करनी है प्रॉपर उसमें ...
- **Timestamp**: 2026-12-08 11:49:48 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: एक वक्त पर एक टिकट कैंसिल हो जो कैंसिल करनी है प्रॉपर उसमें मेंबर्स कितने हैं यह उसे पर निर्भर करता है और पॉलिसी के अलावा जो भी है रिफंडेबल जो भी होगा
- **AI Resolution**: Added member-wise partial or full cancellation selector in MyBookingsScreen and bookingSlice so refund & deduction scale accurately by number of cancelled members and active policy slabs.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17bfacefb2d817df4539d7` - जस्ट अभी मैं जगन्नाथ पुरी यात्रा की टिकट कैंसिल करी उसके साथ...
- **Timestamp**: 2026-12-08 11:49:48 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: जस्ट अभी मैं जगन्नाथ पुरी यात्रा की टिकट कैंसिल करी उसके साथ-साथ जितनी भी थी काशी विश्वनाथ और अयोध्या पचमढ़ी जो टिकट मैंने बुक करी थी वह भी कैंसिल हो गई ऐसा क्यों इसको सुधारो
- **AI Resolution**: Fixed critical bug where undefined _id in cancelLocalYatraBooking/cancelLocalBusBooking matched and cancelled all other Yatra tickets; enforced strict PNR/ID matching and per-ticket seeded overrides.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17bba0efb2d817df44b779` - कल मैं एक बस क्रिएट करी थी नाइट बस जर्नी के नाम से 40 लीटर b...
- **Timestamp**: 2026-12-08 11:49:49 UTC
- **Route & Screen**: `/owner/buses` (BusManagementScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/BusManagementScreen.jsx](src/screens/owner/BusManagementScreen.jsx)
- **Reported Issue**: कल मैं एक बस क्रिएट करी थी नाइट बस जर्नी के नाम से 40 लीटर but show niki ho raha ha
- **AI Resolution**: Fixed newly created 40-seater buses not persisting/showing in BusManagementScreen Manage Fleet via immediate localStorage save, safe remote merge, and reachable modal Submit button.
- **Files Modified**: `src/screens/owner/BusManagementScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17122defb2d817df44b667` - Instant confirmation ticket panel mein jo aapane alag se top...
- **Timestamp**: 2026-12-08 11:49:49 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Instant confirmation ticket panel mein jo aapane alag se top and pickup point pass hona instead booking Jo aapane panel alag se banaya hua Hai yah panel nahin chahie apan ko apan ko drop aur pickup point select option select to box chahie bus iske alava kuchh bhi nahin chahie hai
- **AI Resolution**: Simplified HomeScreen Instant Confirmation pickup/drop area to clean Pickup Point and Drop Point select boxes without extra panel chrome.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17f248efb2d817df461925` - यह यात्रा पैकेज में जो मैंने अभी क्रिएट करी प्रयागराज कटनी ट...
- **Timestamp**: 2026-12-08 12:06:04 UTC
- **Route & Screen**: `/owner/yatra` (OwnerYatraScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerYatraScreen.jsx](src/screens/owner/OwnerYatraScreen.jsx)
- **Reported Issue**: यह यात्रा पैकेज में जो मैंने अभी क्रिएट करी प्रयागराज कटनी टू प्रयागराज के लिए जबलपुर प्रयागराज के लिए यात्रा क्रिएट करी लेकिन वह पब्लिश ही नहीं हो रही है क्या इशू आ रहा है
- **AI Resolution**: Fixed OwnerYatraScreen tour publishing flow so new Yatra packages save immediately to state & localStorage before background API sync, removed blocking select required validation and BottomNav overlap, and defaulted busId reliably.
- **Files Modified**: `src/screens/owner/OwnerYatraScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17f104efb2d817df4618ff` - Please remove a instant booking button
- **Timestamp**: 2026-12-08 12:06:05 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Please remove a instant booking button
- **AI Resolution**: Removed the Instant Book button from HomeScreen and expanded SEARCH BUSES to full width below the Pickup & Drop select boxes.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17f2b6efb2d817df461965` - यात्रा यात्रा बुकिंग पैनल में मुझे यह क्या बोलते हैं कैंसिले...
- **Timestamp**: 2026-12-08 12:08:17 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: यात्रा यात्रा बुकिंग पैनल में मुझे यह क्या बोलते हैं कैंसिलेशन बटन नहीं शो हो रही है ठीक है और इसके अलावा यह मैन्युअल मैन्युअल कह रहा हूं सिर्फ सिंगल बटन सिंगल सिंगल टिकट कैंसिलेशन ऑप्शन चाहिए मेरे को पूरी टिकट कैंसिल नहीं होना चाहिए जो बटन जी टिकट में कैंसिल बटन दी हुई है वही टिकट कैंसिल हो बस उसके अलावा और दूसरी कैंसिल ना हो
- **AI Resolution**: Fixed Yatra Cancel button visibility for all active and pending_approval bookings, defaulted multi-member modal to single-member cancellation with Single Member vs Full Ticket toggle, and removed shared YT-PASS fallback key collision so cancelling one Yatra ticket only cancels that specific ticket.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17f386efb2d817df461b14` - इसमें पूरा पेज नहीं शो हो रहा है नीचे तक नहीं आ रहा मतलब नीच...
- **Timestamp**: 2026-12-08 12:11:13 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `admin` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: इसमें पूरा पेज नहीं शो हो रहा है नीचे तक नहीं आ रहा मतलब नीचे नायक नाइट बस जो जो मैंने जोड़ा था वह लास्ट में वह शो ही नहीं कर रहा है आधा शो कर रहा है आदर्श वही नहीं कर रहा है मतलब पूरा शो करें ऊपर से नीचे तक रहे हैं तो पूरा शो होना चाहिए
- **AI Resolution**: Fixed mobile vertical scroll clamping and bottom cutoff on Admin OwnerDashboardScreen by adding flex-shrink: 0 to .mobile-screen-scroll > *, increasing ::after spacer to 148px with -webkit-overflow-scrolling: touch in index.css, and adding flexShrink: 0 + 150px bottom clearance + explicit 120px bottom spacer so Nayak Night Bus and bottom cards scroll completely clear of BottomNav and floating pills.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b17f635efb2d817df466afd` - मैं यात्रा पैकेज में जो लोगों ने टिकट बुक करी है मैन्युअल सि...
- **Timestamp**: 2026-12-09 18:27:13 UTC
- **Route & Screen**: `/owner/yatra` (OwnerYatraScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerYatraScreen.jsx](src/screens/owner/OwnerYatraScreen.jsx)
- **Reported Issue**: मैं यात्रा पैकेज में जो लोगों ने टिकट बुक करी है मैन्युअल सिलेक्शन ऑप्शन दिलाना है मैन्युअल अप्रूवल ऑप्शन डाला है इसको अपने अप्रूवल कहां से देंगे कैसे देंगे पैनल देना पड़ेगा ना जहां पास वह एक्सेप्ट करें अप्रूवल करें रिजेक्ट करें उसमें कोई ऑप्शन ही नहीं है ऑप्शन दीजिए उसमें इंप्रूव कीजिए उसे चीज को
- **AI Resolution**: Added dedicated Manual Approvals panel tab with Pending/Approved/Rejected filters and one-tap Accept & Approve / Reject & Refund controls synced with localStorage on OwnerYatraScreen.
- **Files Modified**: `src/screens/owner/OwnerYatraScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1990287cd748c4d345581f` - just checkinng
- **Timestamp**: 2026-12-09 18:27:13 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: just checkinng
- **AI Resolution**: Verified live QA watcher and HomeScreen status cleanly (test check ping from QA).
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1a7afe3e6c526ed33d62dc` - Pick up पॉइंट बॉक्स को हटाना है ड्रॉप प्वाइंट बॉक्स को हटाना...
- **Timestamp**: 2026-12-10 11:35:02 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: Pick up पॉइंट बॉक्स को हटाना है ड्रॉप प्वाइंट बॉक्स को हटाना है
- **AI Resolution**: Removed the Pickup Point and Drop Point select boxes from the hero search card in HomeScreen.jsx.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1a8a933e6c526ed33dd86e` - यात्रा टूर वाले क्षेत्र बॉक्स में जो टिकट आ रही है उन में कै...
- **Timestamp**: 2026-12-10 11:35:03 UTC
- **Route & Screen**: `/my-bookings` (MyBookingsScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/MyBookingsScreen.jsx](src/screens/customer/MyBookingsScreen.jsx)
- **Reported Issue**: यात्रा टूर वाले क्षेत्र बॉक्स में जो टिकट आ रही है उन में कैंसिलेशन बटन नहीं आ रहा है तो कैंसिलेशन बटन उसमें दीजिए और अगर सिंगल क्लिक एक क्लिक करें अगर कैंसिलेशन की एक बटन में क्लिक कर दो एक ही टिकट कैंसिल हो पूरी टिकट कैंसिल बिल्कुल ना हो सिंगल क्लिक सिंगल टिकट कैंसिल उसमें कितने मेंबर है वह सब मैन्युअल डिसाइड करोगे कि किसका किसका कैंसिल करना है एक बार टिक टिक ऑप्शन दीजिए उसमें
- **AI Resolution**: Fixed Yatra Tours cancellation button visibility on MyBookingsScreen.jsx (prevented active confirmed Yatra tours from collapsing to completed on expired demo catalog dates) and updated member-wise checkbox selection so customers manually tick exact member(s) for single-ticket/member cancellation without cancelling the entire ticket.
- **Files Modified**: `src/screens/customer/MyBookingsScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1a7abe3e6c526ed33d62cf` - AC rental request non AC request rental luggage of type and...
- **Timestamp**: 2026-12-10 11:35:03 UTC
- **Route & Screen**: `/rentals` (RentalRequestScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/RentalRequestScreen.jsx](src/screens/customer/RentalRequestScreen.jsx)
- **Reported Issue**: AC rental request non AC request rental luggage of type and minimum budget maximum budget bus add on this page
- **AI Resolution**: Added AC vs Non-AC selective coach options, Luggage & Type of Luggage selective selectors, and blank manual Minimum & Maximum Budget inputs to RentalRequestScreen.jsx.
- **Files Modified**: `src/screens/customer/RentalRequestScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1a8af63e6c526ed33dd87b` - Rental case mein AC non AC luggage how type of luggage and u...
- **Timestamp**: 2026-12-10 11:35:04 UTC
- **Route & Screen**: `/rentals` (RentalRequestScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/RentalRequestScreen.jsx](src/screens/customer/RentalRequestScreen.jsx)
- **Reported Issue**: Rental case mein AC non AC luggage how type of luggage and usme kya bolte hai minimum maximum budget ke liye option box dijiye taki customer usmein selective selective usmein rahega AC non aco luggage mein selective rahega aur kya bolate Hain budget mein blank box rahega usmein text likhna padega manually usko complete kijiye aur dijiye
- **AI Resolution**: Added selective option boxes for AC/Non-AC and Luggage/Luggage Type alongside blank manual Minimum and Maximum Budget input boxes on RentalRequestScreen.jsx.
- **Files Modified**: `src/screens/customer/RentalRequestScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1a93943e6c526ed33e2860` - होम पेज को व्हाट्सएप में होम पेज के बॉटम में मुझे स्लाइडर चा...
- **Timestamp**: 2026-12-10 12:09:53 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `developer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: होम पेज को व्हाट्सएप में होम पेज के बॉटम में मुझे स्लाइडर चाहिए एडवर्टाइजमेंट स्लाइडर जिसमें हम अपने तीर्थ यात्रा और दिल्ली बस उसके एड प्लस जो हम सर्विसेज देने वाले मार्केट प्लेस क्यों एडवर्टाइजमेंट शो कर सके और यह सब ऑपरेट होगा एडमिन के थ्रू एडमिन को करेगा होम पेज में जितना भी कंटेंट आएगा यह सब होम पेज देने वाला होगा कौन एडमिन मतलब यह सेट होना चाहिए एडमिन क्या डालना ऐड में क्या डालना है फोटोस वगैरह जो भी है कस्टमर साइट
- **AI Resolution**: Added Admin-operated Services & Marketplace Advertisement Slider (Tirth Yatra, Daily Bus, Marketplace) at the bottom of HomeScreen.jsx plus a full Home Sliders & Ads CMS tab in DeveloperDashboardScreen.jsx (accessible via BottomNav Home Ads) supporting photo URLs, image uploads, titles, subtitles, CTAs, and active toggles synced via homeContentStore.js.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b1a93d03e6c526ed33e2862` - और उसके नीचे जो स्लाइडर होगा वह रहेगा गो ग्रीन का जो जैसे इल...
- **Timestamp**: 2026-12-10 12:09:53 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `developer` | **Mode**: `phone`
- **Target File**: [src/screens/customer/HomeScreen.jsx](src/screens/customer/HomeScreen.jsx)
- **Reported Issue**: और उसके नीचे जो स्लाइडर होगा वह रहेगा गो ग्रीन का जो जैसे इलेक्ट्रिकल पैसेज हो गई तो 100% इंप्रेशंस जो दुआ निकल आए टीवी गाड़ी हो गई ऐसी बसों के लिए एडवर्टाइजमेंट के लिए सबसे नीचे एक और अलग से स्लाइडर बनाया जाएगा जो गो ग्रीन और एंबीशन फ्री हंड्रेड परसेंट एडमिशन टीवी के लिए होगा अपने सस्टेनेबल डेवलपमेंट से जुड़े हुए जितनी भी चीज हैं वॉटर एयर पॉल्यूशन इन सब चीजों की एडवर्टाइजमेंट का स्लाइडर चाहिए
- **AI Resolution**: Added dedicated lowest-bottom Go Green & 100% Emission-Free EV / Sustainable Development Slider below the Services Ad Slider on HomeScreen.jsx highlighting zero-smoke electric buses, clean air, and water conservation, controllable by Admin in Home Sliders & Ads CMS.
- **Files Modified**: `src/screens/customer/HomeScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b339f656dc830fa65f1d797` - बहुत सारी चीज वर्क नहीं कर रही है जैसे कि जैसे मैं बस में को...
- **Timestamp**: 2026-12-29 13:18:43 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: बहुत सारी चीज वर्क नहीं कर रही है जैसे कि जैसे मैं बस में कोई अमाउंट सेट कर रहा हूं तो वह प्रॉपर तरीके से सेट नहीं हो रहा है मैं ₹10 तक टिकट जनरेट कर रहा हूं लेकिन वह हो ही नहीं रहा है तो वह भी नहीं हो रहा ₹50 नहीं हो रहा है ठीक है और दूसरा यह है वह सिलेक्टेड जो बटन है वह प्रॉपर तरीके से काम नहीं कर रही है इनको तरीके से इंप्रूवमेंट मिलाओ अमाउंट सेट कर रहे हैं वह प्रॉपर तरीके से सेट नहीं हो रहा है इसको इंप्रूवमेंट मिलाओ जल्दी चेक करो उसको क्या कैसा है
- **AI Resolution**: Removed minimum ₹50/₹100/₹200 fare clamps across BusLayoutPricePainter, LuxuryCoachSeatMap, SmartRouteBuilderScreen, and BusManagementScreen so owners can set ₹10, ₹50, or any amount >= ₹1; added Multi-Select Seat mode, Select All Deck, Apply to Selected, and ₹10/₹50/₹100 presets in BusLayoutPricePainter; persisted counter bookings and custom seatConfiguration prices across reloads; synced Trip Rates in OwnerCrewOperationsHub with fleetSyncStore and backend.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [HIGH] Ticket `6b33a01e6dc830fa65f219ce` - रूट इंजन में जो अमाउंट मैंने सेट किया है हर किसी में ₹50 वह ...
- **Timestamp**: 2026-12-29 13:18:44 UTC
- **Route & Screen**: `/owner/dashboard` (OwnerDashboardScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/OwnerDashboardScreen.jsx](src/screens/owner/OwnerDashboardScreen.jsx)
- **Reported Issue**: रूट इंजन में जो अमाउंट मैंने सेट किया है हर किसी में ₹50 वह प्रॉपर तरीके से कस्टमर को क्यों नहीं शो हो रहा है इसकी क्या वजह है वजह जानिए इसकी वजह तक जानिए ते के तहत के बाद मुझे यह बताइए किसकी वजह क्या है दूसरी चीज जो मैं अमाउंट उसमें 50-50 रुपए सेट कर रहा हूं तब मैं रूट में वह कस्टमर को तरीके से क्यों नहीं शो हो रहा है ठीक है इसको इंप्रूवमेंट में लाइए अगर मैं यहां से अगर अमाउंट में चेंज कर तो उसको डाटा को सिंह होना चाहिए रीलोड कर दो तो उसको शो होना चाहिए वह रिफ्लेक्ट करना चाहिए अमाउंट को वहां चेंज ही नहीं हो रहा कुछ
- **AI Resolution**: Root cause: (1) SmartRouteBuilderScreen clamped fares <50 and sent stops without coordinates/origin-destination stops to routeController.createRoute which ignored routeName/fromLocation/totalDistance; (2) backend calculateSegmentPrice added pricePerKm*50*segments on top of route.basePrice; (3) JourneyResultsScreen & SeatSelectionScreen never synced owner-configured routes/buses from localStorage across reloads and SeatSelectionScreen had a TDZ ReferenceError before selectedBus initialization. Fixed Route Engine, JourneyResultsScreen, SeatSelectionScreen, BusManagementScreen, and backend route/journey/busOwner controllers via fleetSyncStore so ₹50/₹10 route & bus price changes sync immediately to customer search & seat map and survive reloads.
- **Files Modified**: `src/screens/owner/OwnerDashboardScreen.jsx`
- **Status**: Verified & Erased from Live Database Queue
---

### [MEDIUM] Ticket `6b315972e892c1fa6ac91a52` (Reopened Follow-Up) - Seater/Sleeper Layout Controls & Optional Bus Crew Registration
- **Timestamp**: 2026-12-30 07:40:00 UTC
- **Route & Screen**: `/owner/buses` (`BusManagementScreen`) & `/owner/yatra` (`OwnerYatraScreen`)
- **Files Modified**: `nightbus-engine/controllers/busOwnerController.js` (`2804232`), `web/src/utils/coachLayoutBuilder.js`, `web/src/components/BusLayoutPricePainter.jsx`, `web/src/screens/owner/BusManagementScreen.jsx` (`c936a05`)
- **AI Resolution**: Removed backend compulsory Captain/Conductor rejection in `createBus` and whitelisted `crewRoster` in `updateBus`; added `👥 Assign / Edit Crew` modal on bus cards pulling verified fleet staff from `/bus-owner/staff-operations`; upgraded `BusLayoutPricePainter` with inline SVG Chair & Pillow Sleeper buttons, non-destructive seat-type painting (preserving ₹ fares), 1-tap `All Deck -> Seater/Sleeper` + `10L+10R (20) Seater + Sleeper` (`52` total: `20` seaters / `32` sleepers).
- **Verification**: `node -c`, `coachLayoutBuilder` 52-seat unit check, `oxlint` (`0` errors), `vite build`, and live `gh-pages` deploy (`https://ayushgupta1777.github.io/nightbus-dev/`).
- **Status**: Resolved via `PATCH /api/qa-feedback/6b315972e892c1fa6ac91a52` (`sendEmail: true`)
---

### [MEDIUM] Ticket `6b315972e892c1fa6ac91a52` (Reopened) - सेट की लेआउट जो है उसे थोड़ा ऐसा करो ना कि अगर उसे अपन क्लिक...
- **Timestamp**: 2026-12-30 07:42:00 UTC
- **Route & Screen**: `/owner/buses` (BusManagementScreen)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/BusManagementScreen.jsx](src/screens/owner/BusManagementScreen.jsx)
- **AI Resolution**: Updated `BusManagementScreen.jsx` (commit `c9af5b7`) so `Register New Coach` omits empty `crewRoster` objects, removes the extra descriptive note, and provides 1-tap quick-pick chips for existing registered staff alongside optional Captain/Conductor/Cleaner fields; verified existing Seater (chair) / Sleeper (pillow) layout buttons and `10L+10R` / `10 Front Seater + Sleeper` splits across Bus Fleet and Yatra (`BusLayoutPricePainter.jsx`, `LuxuryCoachSeatMap.jsx`, `coachLayoutBuilder.js`, `OwnerYatraScreen.jsx`, `YatraDetailsScreen.jsx`). Verified with `oxlint` (0 errors) and `vite build`, deployed to `gh-pages`, and resolved via `PATCH /api/qa-feedback/6b315972e892c1fa6ac91a52`.
- **Files Modified**: `src/screens/owner/BusManagementScreen.jsx`
- **Status**: Resolved & Deployed (`c9af5b7`)
---

### [HIGH] Ticket `6b35bffb366b6d5178ce859a` - अपन को अभी कैसा मेकैनिज्म बनाना है जिसमें कि हम अपने नाइट बस...
- **Timestamp**: 2026-12-31 10:08:00 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/components/AppWalkthroughGuide.jsx](src/components/AppWalkthroughGuide.jsx)
- **AI Resolution**: Created `AppWalkthroughGuide.jsx` (5-step guided tour introducing Bus Search, Tirth Yatra, Bus Rentals, Marketplace & Onboard Food, and Live GPS & Smart QR Pass with Back, Next, and Skip buttons triggered once per newly logged-in customer account without modifying HomeScreen UI), mounted it in `HomeScreen.jsx`, and added a "How to Use NightBus (App Guide)" replay trigger in `ProfileScreen.jsx`.
- **Files Modified**: `src/components/AppWalkthroughGuide.jsx`, `src/screens/customer/HomeScreen.jsx`, `src/screens/common/ProfileScreen.jsx`
- **Status**: Resolved & Deployed (`c90142c`)
---

### [HIGH] Ticket `6b35c312366b6d5178ce859e` - और उसके बैक बटन में थोड़ा वर्क करो इंप्रूवमेंट जो उसका बैक ब...
- **Timestamp**: 2026-12-31 10:08:00 UTC
- **Route & Screen**: `/` (HomeScreen)
- **User Role**: `customer` | **Mode**: `phone`
- **Target File**: [src/App.jsx](src/App.jsx)
- **AI Resolution**: Added per-route `location.key` scroll tracking and `POP`/`PUSH` scroll restoration on `.mobile-screen-scroll` in `App.jsx` so back navigation restores the top of `HomeScreen` instead of leaving the shared scroll container at the bottom. Standardized single-tap `navigate(-1)` (with `/` fallback) back buttons on `JourneyResultsScreen.jsx`, `SearchScreen.jsx`, `SeatSelectionScreen.jsx`, `PassengerDetailsScreen.jsx`, and `BookingConfirmationScreen.jsx`.
- **Files Modified**: `src/App.jsx`, `src/screens/customer/JourneyResultsScreen.jsx`, `src/screens/customer/SearchScreen.jsx`, `src/screens/customer/SeatSelectionScreen.jsx`, `src/screens/customer/PassengerDetailsScreen.jsx`, `src/screens/customer/BookingConfirmationScreen.jsx`
- **Status**: Resolved & Deployed (`c90142c`)
---

### [HIGH] Ticket `6b35c3db366b6d5178ced432` - बस के रूट इंजन में जहां पर बस बस होना चाह अपनी बस की रूट इंज...
- **Timestamp**: 2026-12-31 10:08:00 UTC
- **Route & Screen**: `/owner/buses` (BusManagementScreen / Route Engine)
- **User Role**: `owner` | **Mode**: `phone`
- **Target File**: [src/screens/owner/SmartRouteBuilderScreen.jsx](src/screens/owner/SmartRouteBuilderScreen.jsx)
- **AI Resolution**: Added an AC / Non-AC coach class toggle to `BusLayoutPricePainter.jsx` and embedded the full `BusLayoutPricePainter` directly inside `SmartRouteBuilderScreen.jsx` (supporting `2+1`, `1+1`, `2+2`, `2+3`, `Double Decker`, `Sleeper`/`Seater`, separate Upper/Lower deck rates, 1-tap apply-all, multi-select, and per-seat pricing) synced to `fleetSyncStore` and backend bus updates on save.
- **Files Modified**: `src/components/BusLayoutPricePainter.jsx`, `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Status**: Resolved & Deployed (`c90142c`)
---

### [REVERTED] Ticket `6b35c3db366b6d5178ced432` - Revert Route Engine Layout Painter from `c90142c`
- **Timestamp**: 2027-01-01 17:55:13 UTC
- **Route & Screen**: `/owner/routes` (`SmartRouteBuilderScreen`)
- **AI Action**: Cleanly reverted commit `c90142c` changes in `src/components/BusLayoutPricePainter.jsx` and `src/screens/owner/SmartRouteBuilderScreen.jsx` in commit `35ef62d` (keeping walkthrough and back-button fixes intact), verified `oxlint` & `vite build`, deployed to staging, and updated ticket to `reverted` via `PATCH /api/qa-feedback/6b35c3db366b6d5178ced432`.
- **Files Reverted**: `src/components/BusLayoutPricePainter.jsx`, `src/screens/owner/SmartRouteBuilderScreen.jsx`
- **Commit**: `35ef62d6b7a2351c3c171dc81c350ff7684bdb03`
---

### [HIGH] Batch QA Resolution (13 Tickets) — Customer Bookings/Search, Route Engine Lower-Deck Seater/Dynamic Pricing, Owner Oversight/Privacy/FASTag/Exports, and Staff Offline/Luggage/SeatShift/SOS/Wallet/Profile
- **Timestamp**: 2027-01-01 18:10:00 UTC
- **Resolved Tickets**:
  - `6b375e5a366b6d5178d13b99` (`/my-bookings`, Customer): Prominent Vehicle Number badge (`MP-04-NB-1122`) on booking cards & QR boarding pass modal + full cancellation refund audit breakdown (Processed By, Destination Wallet vs Razorpay Bank/UPI, Deduction Breakdown, Reason, Gateway Ref, Bank RRN/ARN) in [MyBookingsScreen.jsx](file:///e:/warrol/bus/web/src/screens/customer/MyBookingsScreen.jsx) and [RefundTrackerBadge.jsx](file:///e:/warrol/bus/web/src/components/RefundTrackerBadge.jsx).
  - `6b375d4c366b6d5178d13b7e` (`/` & `/results`, Customer): Upgraded live bus search results filter tabs (`All Buses`, `Direct Route`, `Connecting` with counts) & wrapping mobile card badges (`Direct Route`, `Instant Confirm`, `GPS Live`, seats left, Operator/Owner info, AC/Sleeper type, Vehicle Plate `MP-04-NB-1122`, `98% On-Time`) in [JourneyResultsScreen.jsx](file:///e:/warrol/bus/web/src/screens/customer/JourneyResultsScreen.jsx).
  - `6b375766366b6d5178d139fe` & `6b3758f7366b6d5178d13a07` (`/owner/dashboard` & `/owner/routes`, Owner): Explicit `Seater (Lower Deck Only)` vs `Sleeper / Double Decker` category toggle enforcing strict Lower-Deck-only rule (removing Upper Deck tab & Upper Deck base fare input for Seater buses), plus Dynamic Selective Zone/Weekend Pricing (`Front Lower +₹100`, `Rear Lower -₹50`, `Upper -₹100`, `+15% Weekend/Festival`, `Uniform Base`) and full Route Engine integration in [BusLayoutPricePainter.jsx](file:///e:/warrol/bus/web/src/components/BusLayoutPricePainter.jsx), [LuxuryCoachSeatMap.jsx](file:///e:/warrol/bus/web/src/components/LuxuryCoachSeatMap.jsx), and [SmartRouteBuilderScreen.jsx](file:///e:/warrol/bus/web/src/screens/owner/SmartRouteBuilderScreen.jsx).
  - `6b375c85366b6d5178d13b6d` (`/owner/dashboard`, Admin): Added `Complaints & QA` Admin Oversight tab loading support/feedback/QA tickets, monitoring shortcuts (`/qa-portal`, test push), and Role-Based Passenger Privacy Lock restricting Passenger Name, Phone, and OTP strictly to assigned Bus Owner & Conductor in [OwnerDashboardScreen.jsx](file:///e:/warrol/bus/web/src/screens/owner/OwnerDashboardScreen.jsx), [PassengerManifestScreen.jsx](file:///e:/warrol/bus/web/src/screens/staff/PassengerManifestScreen.jsx), and [operationsComplianceStore.js](file:///e:/warrol/bus/web/src/utils/operationsComplianceStore.js).
  - `6b37588e366b6d5178d13a02` (`/owner/dashboard`, Owner): Added Owner Live Visual Seat Map Radar (`Boarded`, `Pending`, `Dropped`, `Vacant` e.g. `4B` + quick call Conductor/Passenger) and 1-click Offline Excel/CSV & Printable PDF Manifest + Toll/Bhatta Audit export in [OwnerCrewOperationsHub.jsx](file:///e:/warrol/bus/web/src/components/OwnerCrewOperationsHub.jsx).
  - `6b3757da366b6d5178d13a00` (`/owner/dashboard` & `/owner/buses`, Owner): Added optional FASTag Number in Coach Registration ([BusManagementScreen.jsx](file:///e:/warrol/bus/web/src/screens/owner/BusManagementScreen.jsx)), FASTag Toll Expense & Net Profit Calculator, WhatsApp Toll/Tracking/Manifest Alerts, and Crew Salary/Bhatta/Commission Online Settlement in [OwnerDashboardScreen.jsx](file:///e:/warrol/bus/web/src/screens/owner/OwnerDashboardScreen.jsx).
  - `6b375bbd366b6d5178d13a9e`, `6b375b40366b6d5178d13a87`, `6b375ad6366b6d5178d13a72`, `6b375a5a366b6d5178d13a58`, `6b375a26366b6d5178d13a4a`, `6b3759a4366b6d5178d13a29` (`/staff/dashboard` & `/staff/manifest`, Staff): Built [StaffOperationsHubPanel.jsx](file:///e:/warrol/bus/web/src/components/StaffOperationsHubPanel.jsx) and upgraded [StaffDashboardScreen.jsx](file:///e:/warrol/bus/web/src/screens/staff/StaffDashboardScreen.jsx), [PassengerManifestScreen.jsx](file:///e:/warrol/bus/web/src/screens/staff/PassengerManifestScreen.jsx), and [HomeScreen.jsx](file:///e:/warrol/bus/web/src/screens/customer/HomeScreen.jsx) with Offline Manifest Snapshot/PDF + strict `Pending Sync` queue rule, Luggage & Bag Tagging per seat/PNR, Visual Seat Map & Alternate/Breakdown Bus Shift transfer, Real-Time Passenger SOS routing to Crew & Owner, Staff Wallet + Online Bhatta + Commission ledger, and Crew Performance Profile.
- **Verification**: `oxlint` (0 errors across 82 files), `vite build` succeeded, deployed to staging.
- **Status**: Resolved & Verified
---
