// ==================== src/screens/customer/FoodHomeScreen.jsx ====================
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLanguage } from '../../context/LanguageContext';
import { 
  UtensilsCrossed, 
  Plus, 
  Minus, 
  ShoppingBag, 
  CheckCircle2, 
  MapPin, 
  Clock, 
  Star,
  Bus,
  ShieldCheck,
  Phone,
  ArrowLeft,
  Navigation,
  ChevronRight,
  Info,
  Sparkles,
  Coffee,
  Image,
  X
} from 'lucide-react';

const SEEDED_DEFAULT_BOOKINGS = [
  {
    _id: 'bk_demo_01',
    pnr: 'NB88492019',
    busName: 'Night Bus Royal Star',
    busNumber: 'MP-04-NB-1122',
    from: 'Katni',
    to: 'Jabalpur',
    travelDate: '26 Oct 2026',
    departureTime: '21:30',
    seats: ['L6'],
    passengers: [{ name: 'Rajesh Verma', age: '28', gender: 'male', seatNumber: 'L6' }],
    amount: 944,
    status: 'confirmed',
    haltPoint: {
      name: 'Sihora Highway Food Plaza',
      highway: 'NH-30 Katni - Jabalpur Corridor',
      time: '22:45',
      duration: '25 min halt',
      status: 'Halt in ~15 mins',
      rating: '4.9',
      fssai: 'FSSAI Lic: 104230008912',
    }
  },
  {
    _id: 'bk_demo_02',
    pnr: 'NB55129031',
    busName: 'Night Bus Gold Line',
    busNumber: 'MP-09-NB-5544',
    from: 'Bhopal',
    to: 'Indore',
    travelDate: '22 Oct 2026',
    departureTime: '22:00',
    seats: ['L1'],
    passengers: [{ name: 'Rajesh Verma', age: '28', gender: 'male', seatNumber: 'L1' }],
    amount: 1888,
    status: 'confirmed',
    haltPoint: {
      name: 'Ashta Highway Food Mall',
      highway: 'SH-18 Bhopal - Indore Corridor',
      time: '23:45',
      duration: '20 min halt',
      status: 'Halt in ~45 mins',
      rating: '4.8',
      fssai: 'FSSAI Lic: 104210007421',
    }
  },
];

const MENU_CATEGORIES = ['All Items', 'Thalis & Combos', 'Biryani & Rice', 'Hot Chai & Snacks', 'Desserts'];

const FOOD_JUNCTION_SLIDES = {
  en: [
    {
      badge: 'MP SPECIAL • INDORE / BHOPAL',
      title: 'Hot Indori Poha, Jalebi & Masala Chai',
      desc: 'Freshly steamed morning poha topped with crunchy sev, crisp jalebi & ginger kulhad chai at highway halts.',
      gradient: 'linear-gradient(135deg, #9a3412 0%, #ea580c 55%, #f59e0b 100%)',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&auto=format&fit=crop&q=80',
      cartoon: '🫖',
    },
    {
      badge: 'KASHI & NORTH EXPRESS',
      title: 'Banarasi Kulhad Chai, Samosa & Satvik Thali',
      desc: 'Authentic Indian spices prepared fresh in certified dhaba kitchens with zero artificial preservatives.',
      gradient: 'linear-gradient(135deg, #7c2d12 0%, #b45309 55%, #d97706 100%)',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700&auto=format&fit=crop&q=80',
      cartoon: '🍛',
    },
    {
      badge: 'SOUTH CORRIDOR FLAVOR',
      title: 'Filter Coffee, Crispy Dosa & Idli Sambar',
      desc: 'Aromatic South Indian filter kaapi & light tiffin meals ideal for peaceful overnight sleeper travel.',
      gradient: 'linear-gradient(135deg, #065f46 0%, #059669 55%, #10b981 100%)',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700&auto=format&fit=crop&q=80',
      cartoon: '☕',
    },
    {
      badge: 'WEST EXPRESSWAY DELIGHT',
      title: 'Mumbai Vada Pav & Rajasthani Dal Baati',
      desc: 'Traditional regional platters sealed hot in food-grade packs and hand-delivered right to your sleeper berth.',
      gradient: 'linear-gradient(135deg, #881337 0%, #be123c 55%, #e11d48 100%)',
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=700&auto=format&fit=crop&q=80',
      cartoon: '🍱',
    },
  ],
  hi: [
    {
      badge: 'एमपी स्पेशल • इंदौर / भोपाल',
      title: 'गरमागरम इंदौरी पोहा, जलेबी और अदरक चाय',
      desc: 'ताज़ा भाप से बना पोहा, क्रिस्पी सेव, जलेबी और कुल्हड़ मसाला चाय सीधे आपकी सीट पर।',
      gradient: 'linear-gradient(135deg, #9a3412 0%, #ea580c 55%, #f59e0b 100%)',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&auto=format&fit=crop&q=80',
      cartoon: '🫖',
    },
    {
      badge: 'काशी व नॉर्थ फूड जंक्शन',
      title: 'बनारसी कुल्हड़ चाय, समोसा और शुद्ध सात्विक थाली',
      desc: 'भारत के हर क्षेत्र का असली पारंपरिक स्वाद — प्रमाणित हाईवे रसोई से ताज़ा और शुद्ध भोजन।',
      gradient: 'linear-gradient(135deg, #7c2d12 0%, #b45309 55%, #d97706 100%)',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700&auto=format&fit=crop&q=80',
      cartoon: '🍛',
    },
    {
      badge: 'साउथ कॉरिडोर स्पेशल',
      title: 'फ़िल्टर कॉफ़ी, मसाला डोसा और इडली सांभर',
      desc: 'हल्का, सुपाच्य और ताज़ा दक्षिण भारतीय स्वाद जो रात्रि सफ़र को आरामदायक बनाता है।',
      gradient: 'linear-gradient(135deg, #065f46 0%, #059669 55%, #10b981 100%)',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700&auto=format&fit=crop&q=80',
      cartoon: '☕',
    },
    {
      badge: 'देसी परंपरा विशेष',
      title: 'गरमागरम वड़ा पाव और क्षेत्रीय ढाबा व्यंजन',
      desc: 'हाईवे फ़ूड जंक्शन से सील्ड पैकेट में सीधे आपके बर्थ तक।',
      gradient: 'linear-gradient(135deg, #881337 0%, #be123c 55%, #e11d48 100%)',
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=700&auto=format&fit=crop&q=80',
      cartoon: '🍱',
    },
  ],
  bho: [
    {
      badge: 'फ़ूड जंक्शन स्पेशल',
      title: 'कुल्हड़ अदरक चाय, समोसा आ गरमागरम थाली',
      desc: 'देसी स्वाद के असली आनंद — साफ़ हाईवे रसोई से ताज़ा खाना सीधे राउर बर्थ पर।',
      gradient: 'linear-gradient(135deg, #9a3412 0%, #ea580c 55%, #f59e0b 100%)',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700&auto=format&fit=crop&q=80',
      cartoon: '🍛',
    },
    {
      badge: 'सुबह के ताज़ा नाश्ता',
      title: 'पोहा, जलेबी आ फ़िल्टर कॉफ़ी',
      desc: 'हल्का आ बढ़िया नाश्ता जेकरा से सफर मजेदार हो जाला।',
      gradient: 'linear-gradient(135deg, #7c2d12 0%, #b45309 55%, #d97706 100%)',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&auto=format&fit=crop&q=80',
      cartoon: '🫖',
    },
  ],
};

const BUS_CLEANLINESS_SLIDES = {
  en: [
    { badge: 'PASSENGER RESPONSIBILITY • ZERO LITTER', title: 'Keep Our Buses Clean — Use Coach Dustbins', desc: 'Enjoy your meal on board, then kindly place every empty wrapper, cup, and tray into the bus dustbin—never throw waste on the floor or out the window.', accent: '#dc2626', bg: '#fef2f2' },
    { badge: 'RESPECT FELLOW TRAVELERS', title: 'Do Not Dirt Your Own & Next Pilgrim’s Berth', desc: 'Littering in a shared sleeper bus spoils everyone’s journey. Cleanliness is basic dignity—let us take responsibility instead of waiting to be reminded!', accent: '#b45309', bg: '#fffbeb' },
    { badge: 'LIQUID & CURRY CARE', title: 'Seal Liquids Carefully While Bus Is Moving', desc: 'Close chai cups and curry lids properly so seats and curtains stay spotless for families and children.', accent: '#059669', bg: '#ecfdf5' },
    { badge: 'CLEAN BHARAT • CLEAN BUSES', title: 'Leave Your Seat Cleaner Than You Found It', desc: 'Real travelers carry civic pride—keep wrappers bagged until the next dustbin halt.', accent: '#4338ca', bg: '#eef2ff' },
  ],
  hi: [
    { badge: 'यात्री कर्तव्य • स्वच्छ बस मिशन', title: 'चलती बस में गंदगी बिल्कुल न फैलाएं', desc: 'सीट पर खाना ज़रूर खाएं, लेकिन खाली प्लेट, कप और रैपर ज़िम्मेदारी से बस के डस्टबिन में डालें—सीट के नीचे या बाहर न फेंकें।', accent: '#dc2626', bg: '#fef2f2' },
    { badge: 'अपनी ज़िम्मेदारी समझें', title: 'बस को गंदा करने पर शर्म महसूस होनी चाहिए!', desc: 'यह बस सबकी है—अगले यात्री और परिवारों के लिए बर्थ को साफ़ रखना हमारी बुनियादी ज़िम्मेदारी और संस्कार है।', accent: '#b45309', bg: '#fffbeb' },
    { badge: 'चाय व ग्रेवी सावधानी', title: 'कप और डिब्बों को ढक्कन लगाकर सुरक्षित रखें', desc: 'ताकि चादरें, पर्दे और बर्थ दाग-धब्बों से बचे रहें और पूरा सफ़र सुखद रहे।', accent: '#059669', bg: '#ecfdf5' },
    { badge: 'स्वच्छ भारत • स्वच्छ नाइटबस', title: 'कूड़ा डस्टबिन में डालें, सफ़र को सम्मानजनक बनाएं', desc: 'सभ्य यात्री की पहचान है स्वच्छता—चंद सेकंड की सावधानी पूरी बस को साफ़ रखती है।', accent: '#4338ca', bg: '#eef2ff' },
  ],
  bho: [
    { badge: 'सफ़ाई आ ज़िम्मेदारी संदेश', title: 'बस के अंदर कचरा बिल्कुल मत फेंकीं', desc: 'खाना खाए के बाद प्लेट, कप आ कागज सीधे बस के डस्टबिन में डालीं। बस गंदा कइल शर्म के बात बा—सफ़ाई से सफ़र करीं!', accent: '#dc2626', bg: '#fef2f2' },
    { badge: 'सब यात्री के सम्मान', title: 'सीट आ परदा साफ़ रखीं', desc: 'चाय-सब्जी संभाल के राखीं ताकि आगे वाला यात्री भी साफ़ सीट पा सके।', accent: '#059669', bg: '#ecfdf5' },
  ],
};

const VENDOR_HYGIENE_SLIDES = {
  en: [
    { badge: 'KITCHEN HYGIENE PRIDE', title: 'Wash Vegetables Thoroughly & Cook Fresh', desc: 'Travelers choose you because they trust your kitchen. Fresh, properly washed ingredients create lifelong repeat customers.', gradient: 'linear-gradient(135deg, #c2410c 0%, #f97316 100%)' },
    { badge: 'SPOTLESS WORKSPACE', title: 'Keep Cooking Counters, Kettles & Utensils Clean', desc: 'Whether brewing hot chai, filter coffee, or thalis—a neat, clean kitchen guarantees passenger satisfaction and zero complaints.', gradient: 'linear-gradient(135deg, #b45309 0%, #eab308 100%)' },
    { badge: 'SAFE PACKAGING = TRUST', title: 'Pack Hot Meals in Clean Food-Grade Boxes', desc: 'Leak-proof trays, tissues, and neat sealing assure travelers that their food came from a hygienic, top-class restaurant.', gradient: 'linear-gradient(135deg, #be123c 0%, #f43f5e 100%)' },
    { badge: '5-STAR SERVICE HONESTY', title: 'Clean Kitchen, Warm Smile, Higher Revenue', desc: 'Honest food quality earns top ratings across NightBus corridors and multiplies your daily berth orders.', gradient: 'linear-gradient(135deg, #047857 0%, #10b981 100%)' },
  ],
  hi: [
    { badge: 'रसोई स्वच्छता सम्मान', title: 'ताज़ी व धुली हुई सब्ज़ियों से ही भोजन बनाएं', desc: 'यात्री आपके भरोसे खाना मंगाते हैं—साफ़ व ताज़ी सामग्री से ग्राहक संतुष्ट रहते हैं और बार-बार ऑर्डर करते हैं।', gradient: 'linear-gradient(135deg, #c2410c 0%, #f97316 100%)' },
    { badge: 'नीट-एंड-क्लीन किचन', title: 'चाय-कॉफ़ी के बर्तन और रसोई को चमकाकर रखें', desc: 'साफ़-सुथरी रसोई देखकर ग्राहक निश्चिंत रहता है कि उसका भोजन सबसे अच्छी और शुद्ध जगह से आ रहा है।', gradient: 'linear-gradient(135deg, #b45309 0%, #eab308 100%)' },
    { badge: 'सुरक्षित व साफ़ पैकिंग', title: 'गरम भोजन को लीक-प्रूफ़ स्वच्छ बॉक्स में भेजें', desc: 'सलीकेदार पैकिंग और चम्मच-नैपकिन आपके ढाबे/रेस्टोरेंट की प्रोफेशनल पहचान बनाती है।', gradient: 'linear-gradient(135deg, #be123c 0%, #f43f5e 100%)' },
    { badge: 'बढ़िया सेवा • ज़्यादा कमाई', title: 'अच्छा स्वाद और स्वच्छता ही असली पूंजी है', desc: 'यात्रियों को श्रेष्ठ सेवा दें—आपकी रेटिंग और दैनिक ऑर्डर अपने आप बढ़ेंगे।', gradient: 'linear-gradient(135deg, #047857 0%, #10b981 100%)' },
  ],
};

const HIGHWAY_MENU = [
  { 
    id: 'f1', 
    name: 'Deluxe Paneer Thali', 
    category: 'Thalis & Combos', 
    price: 180, 
    rating: 4.8, 
    reviews: 142, 
    isVeg: true, 
    tag: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop&q=80',
    desc: 'Paneer butter masala, dal fry, 4 butter tawa rotis, jeera rice, gulab jamun, salad & pickle.' 
  },
  { 
    id: 'f2', 
    name: 'Dhaba Dal Makhani & Jeera Rice Combo', 
    category: 'Thalis & Combos', 
    price: 140, 
    rating: 4.7, 
    reviews: 98, 
    isVeg: true, 
    tag: 'Popular',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&auto=format&fit=crop&q=80',
    desc: 'Slow cooked black lentils with white butter, served with fragrant cumin basmati rice and roasted papad.' 
  },
  { 
    id: 'f3', 
    name: 'Hyderabadi Veg Dum Biryani Handi', 
    category: 'Biryani & Rice', 
    price: 160, 
    rating: 4.9, 
    reviews: 188, 
    isVeg: true, 
    tag: 'Chef Special',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop&q=80',
    desc: 'Layered saffron basmati rice with marinated vegetables, served with cucumber raita and spicy salan.' 
  },
  { 
    id: 'f4', 
    name: 'Amritsari Chole & Fluffy Bhature (2 Pcs)', 
    category: 'Thalis & Combos', 
    price: 130, 
    rating: 4.6, 
    reviews: 76, 
    isVeg: true, 
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&auto=format&fit=crop&q=80',
    desc: 'Spiced Pindi chickpeas simmered with aromatic spices, served with two fresh balloon bhaturas and pickled onions.' 
  },
  { 
    id: 'f5', 
    name: 'Fresh Paneer Pakoda Plate (6 Pcs)', 
    category: 'Hot Chai & Snacks', 
    price: 90, 
    rating: 4.7, 
    reviews: 110, 
    isVeg: true, 
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&auto=format&fit=crop&q=80',
    desc: 'Crispy gram flour battered fresh cottage cheese fritters dusted with chaat masala & mint-coriander chutney.' 
  },
  { 
    id: 'f6', 
    name: 'Kulhad Masala Adrak Chai (2 Cups)', 
    category: 'Hot Chai & Snacks', 
    price: 50, 
    rating: 4.9, 
    reviews: 260, 
    isVeg: true, 
    tag: 'Night Bus Must-Have',
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400&auto=format&fit=crop&q=80',
    desc: 'Fresh crushed ginger, green cardamom and whole spices brewed in milk, served boiling hot in clay earthen kulhads.' 
  },
  { 
    id: 'f7', 
    name: 'Hot Gulab Jamun (2 Pieces)', 
    category: 'Desserts', 
    price: 50, 
    rating: 4.8, 
    reviews: 64, 
    isVeg: true, 
    image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=400&auto=format&fit=crop&q=80',
    desc: 'Warm khoya dumplings soaked in rose and green cardamom scented sugar syrup.' 
  },
];

const DEFAULT_FOOD_IMG = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop&q=80';
const VENDOR_MENU_STORAGE_KEY = 'nightbus_vendor_food_menu_v1';
const VENDOR_ORDERS_STORAGE_KEY = 'nightbus_vendor_food_orders_v1';

const SEEDED_VENDOR_ORDERS = [
  {
    id: 'NB-FD-904211',
    passengerName: 'Rajesh Verma',
    berth: 'L6',
    busNumber: 'MP-04-NB-1122',
    pnr: 'NB88492019',
    status: 'preparing',
    total: 230,
    items: [
      { id: 'f1', name: 'Deluxe Paneer Thali', qty: 1, price: 180, image: HIGHWAY_MENU[0].image },
      { id: 'f6', name: 'Kulhad Masala Adrak Chai (2 Cups)', qty: 1, price: 50, image: HIGHWAY_MENU[5].image },
    ],
  },
  {
    id: 'NB-FD-904188',
    passengerName: 'Sunita Sharma',
    berth: 'U2',
    busNumber: 'MP-04-NB-1122',
    pnr: 'NB88492044',
    status: 'pending_check',
    total: 160,
    items: [
      { id: 'f3', name: 'Hyderabadi Veg Dum Biryani Handi', qty: 1, price: 160, image: HIGHWAY_MENU[2].image },
    ],
  },
];

const FoodHomeScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeRole } = useSelector((state) => state.auth);
  const { t, language } = useLanguage();
  const [junctionSlideIdx, setJunctionSlideIdx] = useState(0);
  const [cleanSlideIdx, setCleanSlideIdx] = useState(0);
  const [vendorSlideIdx, setVendorSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setJunctionSlideIdx((i) => i + 1);
      setCleanSlideIdx((i) => i + 1);
      setVendorSlideIdx((i) => i + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);
  const isVendorDefault = activeRole === 'vendor';
  const [vendorView, setVendorView] = useState(isVendorDefault);

  useEffect(() => {
    setVendorView(activeRole === 'vendor');
  }, [activeRole]);

  const [menuItems, setMenuItems] = useState(() => {
    try {
      const raw = localStorage.getItem(VENDOR_MENU_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : HIGHWAY_MENU;
    } catch {
      return HIGHWAY_MENU;
    }
  });

  const [vendorOrders, setVendorOrders] = useState(() => {
    try {
      const raw = localStorage.getItem(VENDOR_ORDERS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEEDED_VENDOR_ORDERS;
    } catch {
      return SEEDED_VENDOR_ORDERS;
    }
  });

  const [showAddDishModal, setShowAddDishModal] = useState(false);
  const [newDish, setNewDish] = useState({
    name: '',
    category: 'Hot Chai & Snacks',
    price: 60,
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400&auto=format&fit=crop&q=80',
    desc: '',
  });

  // Active Ticket & Passenger State
  const [activeBooking, setActiveBooking] = useState(SEEDED_DEFAULT_BOOKINGS[0]);
  const [showSwitchTicketModal, setShowSwitchTicketModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Items');

  // Cart & Ordering State
  const [cart, setCart] = useState({});
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('berth_cash');
  const [cookingInstructions, setCookingInstructions] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('+91 98261 44521');
  const [ordered, setOrdered] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  // 1. Resolve Active Booking Context
  useEffect(() => {
    let resolved = location.state?.booking;

    if (!resolved) {
      try {
        const stored = localStorage.getItem('user_bookings');
        if (stored) {
          const list = JSON.parse(stored);
          if (Array.isArray(list) && list.length > 0) {
            resolved = list[0];
          }
        }
      } catch {
        // fallback
      }
    }

    if (!resolved) {
      resolved = SEEDED_DEFAULT_BOOKINGS[0];
    }

    // Attach verified halt point if missing
    if (!resolved.haltPoint) {
      const match = SEEDED_DEFAULT_BOOKINGS.find(
        (b) => b.from?.toLowerCase() === resolved.from?.toLowerCase()
      );
      resolved.haltPoint = match ? match.haltPoint : SEEDED_DEFAULT_BOOKINGS[0].haltPoint;
    }

    setActiveBooking(resolved);
  }, [location.state]);

  const addToCart = (id) => {
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const copy = { ...prev };
      if (copy[id] > 1) {
        copy[id] -= 1;
      } else {
        delete copy[id];
      }
      return copy;
    });
  };

  const cartItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = Object.entries(cart).reduce((acc, [id, qty]) => {
    const item = menuItems.find((m) => m.id === id);
    return acc + (item?.price || 0) * qty;
  }, 0);

  const handleConfirmOrder = () => {
    const orderId = 'NB-FD-' + Math.floor(100000 + Math.random() * 900000);
    const itemsOrdered = Object.entries(cart)
      .map(([id, qty]) => {
        const m = menuItems.find((x) => x.id === id);
        return m ? { id: m.id, name: m.name, qty, price: m.price, image: m.image || DEFAULT_FOOD_IMG } : null;
      })
      .filter(Boolean);
    const nextOrders = [
      {
        id: orderId,
        passengerName,
        berth: primarySeat,
        busNumber: activeBooking?.busNumber || 'MP-04-NB-1122',
        pnr: activeBooking?.pnr || 'NB88492019',
        status: 'pending_check',
        total: cartTotal,
        items: itemsOrdered,
      },
      ...vendorOrders,
    ];
    setVendorOrders(nextOrders);
    try { localStorage.setItem(VENDOR_ORDERS_STORAGE_KEY, JSON.stringify(nextOrders)); } catch {}
    setPlacedOrderId(orderId);
    setShowCheckoutModal(false);
    setOrdered(true);
  };

  const handleAddVendorDish = (e) => {
    e.preventDefault();
    if (!newDish.name.trim()) return;
    const item = {
      id: 'f_' + Date.now(),
      name: newDish.name.trim(),
      category: newDish.category,
      price: Math.max(10, Number(newDish.price) || 60),
      rating: 4.8,
      reviews: 1,
      isVeg: true,
      tag: 'Vendor Fresh',
      image: newDish.image.trim() || DEFAULT_FOOD_IMG,
      desc: newDish.desc.trim() || 'Prepared fresh at verified highway kitchen with sealed hygienic packaging.',
    };
    const next = [item, ...menuItems];
    setMenuItems(next);
    try { localStorage.setItem(VENDOR_MENU_STORAGE_KEY, JSON.stringify(next)); } catch {}
    setShowAddDishModal(false);
    setNewDish({ name: '', category: 'Hot Chai & Snacks', price: 60, image: DEFAULT_FOOD_IMG, desc: '' });
  };

  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    const next = vendorOrders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
    setVendorOrders(next);
    try { localStorage.setItem(VENDOR_ORDERS_STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const filteredMenu = selectedCategory === 'All Items'
    ? menuItems
    : menuItems.filter((m) => m.category === selectedCategory);

  const primarySeat = activeBooking?.seats?.[0] || 'L6';
  const passengerName = activeBooking?.passengers?.[0]?.name || 'Rajesh Verma';
  const halt = activeBooking?.haltPoint || SEEDED_DEFAULT_BOOKINGS[0].haltPoint;

  return (
    <div style={{ backgroundColor: '#fffbeb', minHeight: '100%', paddingBottom: cartItemsCount > 0 ? '180px' : '120px' }}>
      
      {/* ── Vibrant Yellow-Orange-LightRed Header Bar ─────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 52%, #ef4444 100%)',
        color: '#ffffff',
        padding: '16px 16px 20px',
        borderBottomLeftRadius: '24px',
        borderBottomRightRadius: '24px',
        boxShadow: '0 8px 22px rgba(239, 68, 68, 0.25)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                borderRadius: '10px',
                color: '#ffffff',
                width: '34px',
                height: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 900, letterSpacing: '0.2px' }}>
                {vendorView ? t('food.vendorTitle', 'Food Vendor Kitchen & Orders') : t('food.title', 'Highway Berth Food Delivery')}
              </div>
              <div style={{ fontSize: '11px', color: '#fef3c7' }}>
                {vendorView ? t('food.vendorSub', 'Manage fresh dishes with photos & verify live passenger berth orders') : t('food.sub', 'Hot Dhaba Meals Hand-Delivered To Your Sleeper Berth')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVendorView((v) => !v)}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.22)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.45)',
              borderRadius: '20px',
              fontSize: '10.5px',
              fontWeight: 900,
              padding: '5px 10px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {vendorView ? '🍽️ Customer Menu' : '👨‍🍳 Vendor Panel'}
          </button>
        </div>

        {/* ── ACTIVE TICKET & BERTH CONTEXT CARD (Exclusive for booked route) ── */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          padding: '12px 14px',
          backdropFilter: 'blur(10px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 8px #10b981',
              }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#a7f3d0', textTransform: 'uppercase' }}>
                Active Route Ticket Verified
              </span>
            </div>

            <button
              onClick={() => setShowSwitchTicketModal(true)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                color: '#ffffff',
                borderRadius: '8px',
                padding: '3px 8px',
                fontSize: '10px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Switch Ticket / Berth
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 900, color: '#ffffff' }}>
                {activeBooking?.from} → {activeBooking?.to}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1' }}>
                {activeBooking?.busName} • {activeBooking?.busNumber}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '10px', color: '#cbd5e1', fontWeight: 700 }}>DELIVERY BERTH</div>
              <div style={{
                fontSize: '15px',
                fontWeight: 900,
                color: '#34d399',
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                padding: '2px 8px',
                borderRadius: '6px',
                display: 'inline-block',
              }}>
                Berth {primarySeat}
              </div>
              <div style={{ fontSize: '10px', color: '#94a3b8' }}>{passengerName}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT AREA ────────────────────────────────────────────────── */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* ── VENDOR KITCHEN INSPECTOR & MENU PHOTO MANAGER ── */}
        {vendorView && (
          <div style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 100%)',
            border: '1.5px solid #fdba74',
            borderRadius: '18px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            boxShadow: '0 4px 14px rgba(249, 115, 22, 0.12)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#9a3412' }}>
                  👨‍🍳 {t('food.liveOrdersTitle', 'Live Passenger Orders')} ({vendorOrders.length})
                </div>
                <div style={{ fontSize: '11px', color: '#c2410c' }}>
                  Verify dish photos, quantities & passenger berth before kitchen dispatch
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDishModal(true)}
                style={{
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  fontSize: '11.5px',
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                {t('food.addFoodBtn', '+ Add Dish With Photo')}
              </button>
            </div>

            {vendorOrders.map((ord) => (
              <div
                key={ord.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: ord.status === 'pending_check' ? '1.5px solid #fca5a5' : '1px solid #fed7aa',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '10px', fontWeight: 900, color: '#c2410c', background: '#ffedd5', padding: '2px 7px', borderRadius: '6px' }}>
                      {ord.id} • Berth {ord.berth}
                    </span>
                    <div style={{ fontSize: '13px', fontWeight: 900, color: '#0f172a', marginTop: '3px' }}>
                      {ord.passengerName} ({ord.busNumber})
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '14px', fontWeight: 900, color: '#ea580c' }}>₹{ord.total}</div>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: ord.status === 'dispatched' ? '#059669' : '#d97706', textTransform: 'uppercase' }}>
                      {ord.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Ordered items with real photos so vendor avoids wrong-item mistakes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: '#fffbeb', padding: '8px', borderRadius: '10px' }}>
                  {ord.items.map((it, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img
                        src={it.image || DEFAULT_FOOD_IMG}
                        alt={it.name}
                        onError={(e) => { e.currentTarget.src = DEFAULT_FOOD_IMG; }}
                        style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #fed7aa' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>
                          {it.qty}x {it.name}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#64748b' }}>Rate: ₹{it.price}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => handleUpdateOrderStatus(ord.id, 'preparing')}
                    style={{ flex: 1, padding: '7px', borderRadius: '9px', border: 'none', background: '#fef3c7', color: '#92400e', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    ✓ Items Verified & Cooking
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateOrderStatus(ord.id, 'dispatched')}
                    style={{ flex: 1, padding: '7px', borderRadius: '9px', border: 'none', background: '#10b981', color: '#ffffff', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    🚀 Dispatched to Berth
                  </button>
                </div>
              </div>
            ))}

            {/* Vendor Kitchen Hygiene & Customer Trust Motivation Slider */}
            {(() => {
              const vSlides = VENDOR_HYGIENE_SLIDES[language] || VENDOR_HYGIENE_SLIDES[language === 'bho' || language === 'mr' ? 'hi' : 'en'] || VENDOR_HYGIENE_SLIDES.en;
              const activeV = vSlides[vendorSlideIdx % vSlides.length];
              return (
                <div style={{
                  background: activeV.gradient,
                  borderRadius: '16px',
                  padding: '16px',
                  color: '#ffffff',
                  marginTop: '4px',
                  boxShadow: '0 8px 20px rgba(234, 88, 12, 0.22)',
                }}>
                  <span style={{ fontSize: '9.5px', fontWeight: 900, background: 'rgba(255,255,255,0.22)', padding: '3px 9px', borderRadius: '99px' }}>
                    {activeV.badge}
                  </span>
                  <div style={{ fontSize: '15px', fontWeight: 900, margin: '8px 0 4px' }}>{activeV.title}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.92)', lineHeight: 1.45 }}>{activeV.desc}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      {vSlides.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setVendorSlideIdx(idx)}
                          style={{
                            width: idx === vendorSlideIdx % vSlides.length ? '18px' : '7px',
                            height: '7px',
                            borderRadius: '99px',
                            border: 'none',
                            background: idx === vendorSlideIdx % vSlides.length ? '#ffffff' : 'rgba(255,255,255,0.45)',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setVendorSlideIdx((i) => i + 1)}
                      style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#ffffff', borderRadius: '8px', padding: '4px 10px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ── SLIDER 1 & 2 ABOVE DELIVERY & MENU (Indian Food Junction + Clean Bus Pride) ── */}
        {(() => {
          const jSlides = FOOD_JUNCTION_SLIDES[language] || FOOD_JUNCTION_SLIDES[language === 'mr' ? 'hi' : 'en'] || FOOD_JUNCTION_SLIDES.en;
          const activeJ = jSlides[junctionSlideIdx % jSlides.length];
          const cSlides = BUS_CLEANLINESS_SLIDES[language] || BUS_CLEANLINESS_SLIDES[language === 'mr' ? 'hi' : 'en'] || BUS_CLEANLINESS_SLIDES.en;
          const activeC = cSlides[cleanSlideIdx % cSlides.length];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* Traditional Indian Regional Food Junction Slider with Photo & Visual Symbol */}
              <div style={{
                background: activeJ.gradient,
                borderRadius: '20px',
                overflow: 'hidden',
                color: '#ffffff',
                boxShadow: '0 10px 24px rgba(154, 52, 18, 0.25)',
                border: '1.5px solid rgba(253, 224, 71, 0.45)',
              }}>
                {activeJ.image && (
                  <div style={{ position: 'relative', height: '122px', overflow: 'hidden' }}>
                    <img
                      src={activeJ.image}
                      alt={activeJ.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(124,45,18,0.88) 100%)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      padding: '10px 12px',
                    }}>
                      <span style={{ fontSize: '9.5px', fontWeight: 900, background: 'rgba(15,23,42,0.72)', padding: '3px 9px', borderRadius: '99px', color: '#fde68a' }}>
                        {activeJ.cartoon || '🍛'} {activeJ.badge}
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '3px 8px', borderRadius: '99px' }}>
                        🇮🇳 Swadeshi Food Junction • 5s Slide
                      </span>
                    </div>
                  </div>
                )}
                <div style={{ padding: '12px 15px 14px' }}>
                  <div style={{ fontSize: '16px', fontWeight: 900, margin: '0 0 4px' }}>{activeJ.title}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.94)', lineHeight: 1.45 }}>{activeJ.desc}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      {jSlides.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setJunctionSlideIdx(idx)}
                          style={{
                            width: idx === junctionSlideIdx % jSlides.length ? '18px' : '7px',
                            height: '7px',
                            borderRadius: '99px',
                            border: 'none',
                            background: idx === junctionSlideIdx % jSlides.length ? '#ffffff' : 'rgba(255,255,255,0.4)',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setJunctionSlideIdx((i) => i + 1)}
                      style={{ background: 'rgba(255,255,255,0.22)', border: 'none', color: '#ffffff', borderRadius: '8px', padding: '4px 10px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      Next Flavor →
                    </button>
                  </div>
                </div>
              </div>

              {/* Clean Bus / Zero-Littering Visual Instruction Card */}
              <div style={{
                background: `linear-gradient(135deg, ${activeC.bg} 0%, #ffffff 100%)`,
                border: `1.5px solid ${activeC.accent}`,
                borderRadius: '18px',
                padding: '13px 15px',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '9.5px', fontWeight: 900, color: '#ffffff', backgroundColor: activeC.accent, padding: '3px 9px', borderRadius: '99px' }}>
                    🗑️ {activeC.badge}
                  </span>
                  <span style={{ fontSize: '18px' }}>🚌 ✨ 🚮</span>
                </div>
                <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0f172a', margin: '7px 0 3px' }}>{activeC.title}</div>
                <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.45, fontWeight: 600 }}>{activeC.desc}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    {cSlides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCleanSlideIdx(idx)}
                        style={{
                          width: idx === cleanSlideIdx % cSlides.length ? '18px' : '7px',
                          height: '7px',
                          borderRadius: '99px',
                          border: 'none',
                          background: idx === cleanSlideIdx % cSlides.length ? activeC.accent : '#cbd5e1',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCleanSlideIdx((i) => i + 1)}
                    style={{ background: '#ffffff', border: `1px solid ${activeC.accent}`, color: activeC.accent, borderRadius: '8px', padding: '3px 9px', fontSize: '10.5px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Next Guide →
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── HIGHWAY HALT REST STOP BANNER (Clean High-Contrast) ────────────── */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '14px 16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <UtensilsCrossed size={22} />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#d97706', textTransform: 'uppercase' }}>
                    SCHEDULED DELIVERY REST STOP
                  </span>
                  <span style={{
                    backgroundColor: '#ecfdf5',
                    color: '#059669',
                    fontSize: '9px',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: '6px',
                  }}>
                    {halt.status}
                  </span>
                </div>

                {/* High Contrast Visible Name */}
                <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a', margin: '2px 0' }}>
                  {halt.name}
                </div>
                <div style={{ fontSize: '11px', color: '#475569' }}>
                  {halt.highway} • Halt time: <strong style={{ color: '#0f172a' }}>{halt.time}</strong> ({halt.duration})
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '6px 8px',
              textAlign: 'center',
              flexShrink: 0,
            }}>
              <div style={{ fontSize: '11px', fontWeight: 900, color: '#059669', display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'center' }}>
                <Star size={11} fill="#059669" /> {halt.rating}
              </div>
              <div style={{ fontSize: '9px', color: '#64748b', fontWeight: 700 }}>Halt Rating</div>
            </div>
          </div>

          <div style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px dashed #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: '#64748b',
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Clock size={13} color="#4f46e5" /> Orders close 10m before bus halts
            </span>
            <span style={{ fontWeight: 700, color: '#0f172a' }}>
              Handover directly inside bus at Berth {primarySeat}
            </span>
          </div>
        </div>

        {/* ── ORDER SUCCESS SCREEN ───────────────────────────────────────────── */}
        {ordered ? (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            border: '1px solid #e2e8f0',
            padding: '24px 20px',
            textAlign: 'center',
            boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#ecfdf5',
              color: '#059669',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
            }}>
              <CheckCircle2 size={36} />
            </div>

            <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>
              ORDER DISPATCHED TO HIGHWAY KITCHEN
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#0f172a', margin: '6px 0 10px' }}>
              Meal Confirmed for Berth {primarySeat}!
            </h2>
            <div style={{
              display: 'inline-block',
              backgroundColor: '#f1f5f9',
              padding: '4px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 800,
              color: '#334155',
              marginBottom: '16px',
            }}>
              Order ID: {placedOrderId}
            </div>

            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, maxWidth: '400px', margin: '0 auto 20px' }}>
              Fresh preparation has begun at <strong>{halt.name}</strong>. The rest stop delivery runner will coordinate with Captain Mahesh Yadav and deliver directly to <strong>Berth {primarySeat}</strong> when your bus arrives at {halt.time}.
            </p>

            {/* Live Kitchen Status Steps */}
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '14px',
              border: '1px solid #e2e8f0',
              padding: '16px',
              textAlign: 'left',
              marginBottom: '20px',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a', marginBottom: '12px' }}>
                Live Delivery Stages
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={16} color="#059669" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>Order Transmitted to Dhaba</div>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>Acknowledged by kitchen manager</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: '#4f46e5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: 900,
                  }}>•</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>Fresh Highway Preparation</div>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>Hot rotis & sealed hygienic packaging</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.6 }}>
                  <span style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    border: '1px solid #94a3b8',
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Runner Waiting at Bus Bay</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>Meets conductor upon bus entry</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.6 }}>
                  <span style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    border: '1px solid #94a3b8',
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Handover to Berth {primarySeat}</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>Payment collected via {paymentMethod === 'berth_cash' ? 'Cash/UPI QR at berth' : 'Prepaid Online'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={() => navigate(`/live-tracking/${activeBooking._id}`)}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 18px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Navigation size={15} />
                <span>Track Bus Arrival ({halt.time})</span>
              </button>

              <button
                onClick={() => { setOrdered(false); setCart({}); }}
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Add More Items
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ── CATEGORY FILTER PILLS ───────────────────────────────────────── */}
            <div style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '4px',
              scrollbarWidth: 'none',
            }}>
              {MENU_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      whiteSpace: 'nowrap',
                      padding: '8px 14px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 800,
                      border: isSelected ? '1px solid #ea580c' : '1px solid #fed7aa',
                      backgroundColor: isSelected ? '#ea580c' : '#ffffff',
                      color: isSelected ? '#ffffff' : '#9a3412',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 2px 8px rgba(234, 88, 12, 0.28)' : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* ── HIGHWAY MENU CARDS (Vibrant Yellow/Orange/Red Theme + Real Food Photos) ──────────────────── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredMenu.map((item) => {
                const qty = cart[item.id] || 0;

                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      border: '1.5px solid #fed7aa',
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      boxShadow: '0 4px 12px rgba(249, 115, 22, 0.08)',
                    }}
                  >
                    {/* Dish Thumbnail + Add Control */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <img
                        src={item.image || DEFAULT_FOOD_IMG}
                        alt={item.name}
                        onError={(e) => { e.currentTarget.src = DEFAULT_FOOD_IMG; }}
                        style={{
                          width: '86px',
                          height: '86px',
                          borderRadius: '14px',
                          objectFit: 'cover',
                          border: '1.5px solid #fde68a',
                        }}
                      />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Veg Indicator & Tag */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span style={{
                          width: '13px',
                          height: '13px',
                          border: '2px solid #10b981',
                          borderRadius: '3px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                        </span>

                        {item.tag && (
                          <span style={{
                            backgroundColor: '#fef3c7',
                            color: '#b45309',
                            fontSize: '9px',
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: '4px',
                          }}>
                            {item.tag}
                          </span>
                        )}

                        <span style={{
                          backgroundColor: '#fff1f2',
                          color: '#e11d48',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '1px 6px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}>
                          <Star size={10} fill="#e11d48" /> {item.rating}
                        </span>
                      </div>

                      {/* Item Name */}
                      <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#0f172a', marginBottom: '3px' }}>
                        {item.name}
                      </div>

                      {/* Price */}
                      <div style={{ fontSize: '15px', fontWeight: 900, color: '#ea580c', marginBottom: '4px' }}>
                        ₹{item.price}
                      </div>

                      {/* Description */}
                      <p style={{ fontSize: '11.5px', color: '#64748b', lineHeight: 1.35, margin: 0 }}>
                        {item.desc}
                      </p>
                    </div>

                    {/* Quantity Add / Counter Button */}
                    <div style={{ flexShrink: 0 }}>
                      {qty === 0 ? (
                        <button
                          onClick={() => addToCart(item.id)}
                          style={{
                            background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '7px 14px',
                            fontSize: '11.5px',
                            fontWeight: 900,
                            cursor: 'pointer',
                            boxShadow: '0 3px 8px rgba(239, 68, 68, 0.25)',
                          }}
                        >
                          {t('food.add', '+ ADD')}
                        </button>
                      ) : (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          backgroundColor: '#ea580c',
                          borderRadius: '10px',
                          padding: '4px 8px',
                          boxShadow: '0 2px 6px rgba(234, 88, 12, 0.3)',
                        }}>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '2px',
                            }}
                          >
                            <Minus size={14} />
                          </button>

                          <span style={{
                            color: '#ffffff',
                            fontSize: '13px',
                            fontWeight: 900,
                            minWidth: '18px',
                            textAlign: 'center',
                          }}>
                            {qty}
                          </span>

                          <button
                            onClick={() => addToCart(item.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '2px',
                            }}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Bottom Traditional Indian Taste & Made in India Pride Banner (Right below menu selection) ── */}
            <footer
              style={{
                marginTop: '14px',
                borderRadius: '22px',
                overflow: 'hidden',
                background: 'linear-gradient(135deg, #fff7ed 0%, #fefce8 35%, #fef3c7 70%, #ecfdf5 100%)',
                border: '1.5px solid #fdba74',
                boxShadow: '0 8px 22px rgba(234, 88, 12, 0.14)',
              }}
            >
              <div style={{ height: '5px', background: 'linear-gradient(90deg, #f97316 0%, #ffffff 50%, #10b981 100%)' }} />
              <div style={{ padding: '18px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <span style={{
                    background: 'linear-gradient(135deg, #b45309 0%, #ea580c 100%)',
                    color: '#ffffff',
                    fontSize: '10.5px',
                    fontWeight: 900,
                    padding: '4px 10px',
                    borderRadius: '99px',
                  }}>
                    🇮🇳 {language === 'hi' || language === 'bho' ? 'मेड इन इंडिया • भारत का पारंपरिक स्वाद' : 'Made in India • Local Indian Traditional Taste'}
                  </span>
                  <span style={{ fontSize: '18px' }}>🍛 🫖 🪔</span>
                </div>
                <div style={{ fontSize: '21px', fontWeight: 900, color: '#7c2d12', letterSpacing: '-0.4px', lineHeight: 1.2 }}>
                  {language === 'hi' || language === 'bho'
                    ? 'शुद्ध देसी स्वाद, माँ की रसोई सा भरोसा।'
                    : 'Authentic Local Taste, Crafted Across Bharat.'}
                </div>
                <p style={{ fontSize: '12px', color: '#475569', marginTop: '6px', marginBottom: '10px', lineHeight: 1.5, fontWeight: 600 }}>
                  {language === 'hi' || language === 'bho'
                    ? 'देश के स्थानीय ढाबों, पारंपरिक मसालों और स्वच्छ रसोई से सीधे आपकी स्लीपर बर्थ तक — स्वच्छ सफ़र और स्वादिष्ट भारतीय भोजन का संगम।'
                    : 'Prepared by verified local Indian highway dhabas with traditional regional recipes, kulhad chai, and hygienic packaging — delivered warm straight to your sleeper berth.'}
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '10.5px', fontWeight: 800, color: '#065f46' }}>
                  <span style={{ background: '#ffffff', border: '1px solid #fed7aa', padding: '4px 9px', borderRadius: '99px' }}>🍲 100% Pure Indian Kitchens</span>
                  <span style={{ background: '#ffffff', border: '1px solid #fed7aa', padding: '4px 9px', borderRadius: '99px' }}>♻️ Clean Coach • Use Dustbin</span>
                  <span style={{ background: '#ffffff', border: '1px solid #fed7aa', padding: '4px 9px', borderRadius: '99px' }}>🇮🇳 Proudly Local Bharat Food</span>
                </div>
              </div>
            </footer>
          </>
        )}
      </div>

      {/* ── FLOATING BOTTOM CART BAR ─────────────────────────────────────────── */}
      {cartItemsCount > 0 && !ordered && (
        <div style={{
          position: 'sticky',
          bottom: '72px',
          margin: '0 12px 12px',
          borderRadius: '16px',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '12px 16px',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 85,
          border: '1px solid rgba(255, 255, 255, 0.14)',
        }}>
          <div>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
              {cartItemsCount} {cartItemsCount === 1 ? 'Item' : 'Items'} • Hand-Delivered
            </div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#34d399' }}>
              ₹{cartTotal}
            </div>
          </div>

          <button
            onClick={() => setShowCheckoutModal(true)}
            style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 18px',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 10px rgba(16, 185, 129, 0.4)',
            }}
          >
            <ShoppingBag size={16} />
            <span>Deliver to Berth {primarySeat}</span>
          </button>
        </div>
      )}

      {/* ── CHECKOUT MODAL DRAWER ────────────────────────────────────────────── */}
      {showCheckoutModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            maxWidth: '520px',
            width: '100%',
            padding: '20px 20px 90px',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                  Confirm Highway Berth Delivery
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Halt Stop: {halt.name} ({halt.time})
                </span>
              </div>
              <button
                onClick={() => setShowCheckoutModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} color="#64748b" />
              </button>
            </div>

            {/* Target Berth Card */}
            <div style={{
              backgroundColor: '#ecfdf5',
              border: '1px solid #a7f3d0',
              borderRadius: '14px',
              padding: '12px 14px',
              marginBottom: '14px',
            }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#059669', textTransform: 'uppercase' }}>
                TARGET PASSENGER & BERTH
              </div>
              <div style={{ fontSize: '15px', fontWeight: 900, color: '#065f46', marginTop: '2px' }}>
                {passengerName} • Berth {primarySeat}
              </div>
              <div style={{ fontSize: '12px', color: '#047857' }}>
                Bus: {activeBooking?.busNumber} ({activeBooking?.busName})
              </div>
            </div>

            {/* Selected Items Summary */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '8px' }}>
                Order Summary
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {Object.entries(cart).map(([id, qty]) => {
                  const item = menuItems.find((m) => m.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span style={{ color: '#0f172a' }}>{qty}x {item.name}</span>
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>₹{item.price * qty}</span>
                    </div>
                  );
                })}
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '15px', color: '#0f172a' }}>
                  <span>Total Payable:</span>
                  <span style={{ color: '#059669' }}>₹{cartTotal}</span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#334155', marginBottom: '8px' }}>
                Payment Method
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('berth_cash')}
                  style={{
                    padding: '10px',
                    borderRadius: '10px',
                    border: paymentMethod === 'berth_cash' ? '2px solid #059669' : '1px solid #cbd5e1',
                    backgroundColor: paymentMethod === 'berth_cash' ? '#ecfdf5' : '#ffffff',
                    color: paymentMethod === 'berth_cash' ? '#065f46' : '#475569',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  Pay at Berth (Cash / UPI)
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('prepaid')}
                  style={{
                    padding: '10px',
                    borderRadius: '10px',
                    border: paymentMethod === 'prepaid' ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                    backgroundColor: paymentMethod === 'prepaid' ? '#eef2ff' : '#ffffff',
                    color: paymentMethod === 'prepaid' ? '#3730a3' : '#475569',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  Pay Online (Instant)
                </button>
              </div>
            </div>

            {/* Passenger Phone for Delivery Coordination */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '4px' }}>
                Mobile Number for Berth Runner Coordination:
              </label>
              <input
                type="text"
                value={passengerPhone}
                onChange={(e) => setPassengerPhone(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  color: '#0f172a',
                  outline: 'none',
                }}
              />
            </div>

            {/* Submit Order */}
            <button
              onClick={handleConfirmOrder}
              style={{
                width: '100%',
                backgroundColor: '#10b981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '14px',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
              }}
            >
              <CheckCircle2 size={18} />
              <span>Confirm Order • Dispatch to {halt.name}</span>
            </button>
          </div>
        </div>
      )}

      {/* Explicit bottom flex/scroll clearance spacer above floating cart & BottomNav */}
      <div style={{ height: cartItemsCount > 0 ? '140px' : '90px', flexShrink: 0 }} />

      {/* ── SWITCH TICKET / BERTH MODAL ──────────────────────────────────────── */}
      {showSwitchTicketModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '420px',
            width: '100%',
            padding: '20px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                Select Booked Route & Berth
              </h3>
              <button
                onClick={() => setShowSwitchTicketModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} color="#64748b" />
              </button>
            </div>

            <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '14px' }}>
              Highway food delivery is only permitted for passengers on active Night Bus routes. Choose your booked journey:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {SEEDED_DEFAULT_BOOKINGS.map((b) => {
                const isSelected = activeBooking?.pnr === b.pnr;
                return (
                  <div
                    key={b.pnr}
                    onClick={() => {
                      setActiveBooking(b);
                      setShowSwitchTicketModal(false);
                    }}
                    style={{
                      border: isSelected ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                      backgroundColor: isSelected ? '#f5f3ff' : '#ffffff',
                      borderRadius: '12px',
                      padding: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, fontSize: '14px', color: '#0f172a' }}>
                        {b.from} → {b.to}
                      </span>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        backgroundColor: '#ecfdf5',
                        color: '#059669',
                        padding: '2px 6px',
                        borderRadius: '6px',
                      }}>
                        Berth {b.seats[0]}
                      </span>
                    </div>

                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                      {b.busName} • PNR: {b.pnr}
                    </div>
                    <div style={{ fontSize: '10px', color: '#4f46e5', fontWeight: 700, marginTop: '2px' }}>
                      Halt: {b.haltPoint.name} ({b.haltPoint.time})
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── ADD VENDOR FOOD DISH MODAL (WITH PHOTO) ── */}
      {showAddDishModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.68)',
          zIndex: 1005,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            maxWidth: '420px',
            width: '100%',
            padding: '18px',
            border: '1.5px solid #fed7aa',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900, color: '#9a3412' }}>
                Add Food Item With Photo
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDishModal(false)}
                style={{ background: '#fff7ed', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} color="#ea580c" />
              </button>
            </div>
            <form onSubmit={handleAddVendorDish} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Dish name (e.g. Special Masala Chai, Veg Thali)"
                value={newDish.name}
                onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                required
                style={{ padding: '10px', borderRadius: '10px', border: '1px solid #fed7aa', fontSize: '13px' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: '8px' }}>
                <select
                  value={newDish.category}
                  onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                  style={{ padding: '10px', borderRadius: '10px', border: '1px solid #fed7aa', fontSize: '12.5px' }}
                >
                  {MENU_CATEGORIES.filter((c) => c !== 'All Items').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="10"
                  placeholder="Price ₹"
                  value={newDish.price}
                  onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                  style={{ padding: '10px', borderRadius: '10px', border: '1px solid #fed7aa', fontSize: '13px', fontWeight: 800 }}
                />
              </div>
              <input
                type="url"
                placeholder="Food photo URL (https://...)"
                value={newDish.image}
                onChange={(e) => setNewDish({ ...newDish, image: e.target.value })}
                style={{ padding: '10px', borderRadius: '10px', border: '1px solid #fed7aa', fontSize: '12px' }}
              />
              {newDish.image && (
                <img
                  src={newDish.image}
                  alt="Preview"
                  onError={(e) => { e.currentTarget.src = DEFAULT_FOOD_IMG; }}
                  style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #fde68a' }}
                />
              )}
              <textarea
                rows={2}
                placeholder="Ingredients & serving details..."
                value={newDish.desc}
                onChange={(e) => setNewDish({ ...newDish, desc: e.target.value })}
                style={{ padding: '9px', borderRadius: '10px', border: '1px solid #fed7aa', fontSize: '12px', fontFamily: 'inherit' }}
              />
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontSize: '13.5px',
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                Save Dish & Publish Photo
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default FoodHomeScreen;

