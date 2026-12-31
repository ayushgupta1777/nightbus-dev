// ==================== src/screens/owner/SmartRouteBuilderScreen.jsx (ROUTE CREATION, LISTING & DELETION ENGINE) ====================
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getOwnerRoutes, getOwnerBuses, createRoute, updateRoute, deleteRoute, updateRouteStatus } from '../../services/ownerService';
import { syncRouteFareToBusStore, upsertOwnerBusPricing } from '../../utils/fleetSyncStore';
import BusLayoutPricePainter from '../../components/BusLayoutPricePainter';
import {
  buildSeatConfigFromPreset,
  getLayoutPresetById,
  inferPresetIdFromBusType,
} from '../../utils/coachLayoutBuilder';
import api from '../../services/api';
import { 
  ArrowLeft, 
  MapPin, 
  Plus, 
  Trash2, 
  Clock, 
  IndianRupee, 
  Navigation, 
  Sparkles, 
  CheckCircle2,
  AlertCircle,
  Coffee,
  Compass,
  Bus,
  Milestone,
  Zap,
  ArrowRight,
  Search,
  Pause,
  Play,
  Edit3,
  AlertTriangle,
  ArrowLeftRight,
  Layers,
  X,
  Save,
  Calendar,
  ShieldCheck,
  SlidersHorizontal
} from 'lucide-react';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_FLEET_BUSES = [
  { _id: 'b1', busName: 'Night Bus Royal Star', chassisNumber: 'MP-04-NB-1122', busType: 'AC Sleeper 2+1' },
  { _id: 'b2', busName: 'Night Bus Gold Line', chassisNumber: 'MP-09-NB-5544', busType: 'Multi-Axle Volvo Sleeper' },
  { _id: 'b3', busName: 'Night Bus Express Cruiser', chassisNumber: 'MP-20-NB-7788', busType: 'Push-Back AC Sleeper' },
];

const INITIAL_CORRIDORS = [
  {
    _id: 'rt_demo_01',
    name: 'Bhopal - Indore Direct Overnight',
    source: { city: 'Bhopal', terminal: 'ISBT Terminal' },
    destination: { city: 'Indore', terminal: 'Vijay Nagar Bus Port' },
    departureTime: '21:30',
    arrivalTime: '06:00',
    baseFare: 899,
    distanceKm: 194,
    status: 'active',
    intermediateStops: [
      { stopName: 'Mandideep Toll Bypass', km: 22, haltMins: 5, fare: 150, type: 'pickup' },
      { stopName: 'Sihora Highway Food Plaza', km: 110, haltMins: 30, fare: 500, type: 'food' },
      { stopName: 'Dewas Bypass Junction', km: 165, haltMins: 10, fare: 750, type: 'drop' },
    ],
  },
  {
    _id: 'rt_demo_02',
    name: 'Jabalpur - Katni Express Sleeper',
    source: { city: 'Jabalpur', terminal: 'ISBT Damoh Naka' },
    destination: { city: 'Katni', terminal: 'New Bus Stand Katni' },
    departureTime: '20:00',
    arrivalTime: '23:30',
    baseFare: 450,
    distanceKm: 92,
    status: 'active',
    intermediateStops: [
      { stopName: 'Panagar Crossing', km: 18, haltMins: 5, fare: 100, type: 'pickup' },
      { stopName: 'Sihora Highway Food Plaza', km: 45, haltMins: 20, fare: 250, type: 'food' },
      { stopName: 'Sleemanabad Bypass', km: 68, haltMins: 5, fare: 350, type: 'drop' },
    ],
  },
  {
    _id: 'rt_demo_03',
    name: 'Rewa - Bhopal Super Fast Night Cruiser',
    source: { city: 'Rewa', terminal: 'New Bus Stand Rewa' },
    destination: { city: 'Bhopal', terminal: 'Nadra Bus Stand Bhopal' },
    departureTime: '19:30',
    arrivalTime: '07:00',
    baseFare: 1150,
    distanceKm: 485,
    status: 'paused',
    intermediateStops: [
      { stopName: 'Satna Bus Stand', km: 54, haltMins: 15, fare: 250, type: 'pickup' },
      { stopName: 'Maihar Bypass Dhaba', km: 92, haltMins: 30, fare: 450, type: 'food' },
      { stopName: 'Katni Bypass', km: 140, haltMins: 10, fare: 650, type: 'drop' },
      { stopName: 'Damoh ISBT', km: 250, haltMins: 15, fare: 850, type: 'drop' },
    ],
  },
];

const CORRIDOR_PRESETS = [
  {
    name: 'Bhopal - Indore Direct Overnight',
    sourceCity: 'Bhopal',
    sourceTerminal: 'ISBT Terminal',
    destinationCity: 'Indore',
    destinationTerminal: 'Vijay Nagar Bus Port',
    departureTime: '21:30',
    arrivalTime: '06:00',
    baseFare: 899,
    stops: [
      { stopName: 'Mandideep Toll Bypass', km: 22, haltMins: 5, fare: 150, type: 'pickup' },
      { stopName: 'Sihora Highway Food Plaza', km: 110, haltMins: 30, fare: 500, type: 'food' },
      { stopName: 'Dewas Bypass Junction', km: 165, haltMins: 10, fare: 750, type: 'drop' },
    ],
  },
  {
    name: 'Jabalpur - Katni Express Sleeper',
    sourceCity: 'Jabalpur',
    sourceTerminal: 'ISBT Damoh Naka',
    destinationCity: 'Katni',
    destinationTerminal: 'New Bus Stand Katni',
    departureTime: '20:00',
    arrivalTime: '23:30',
    baseFare: 450,
    stops: [
      { stopName: 'Panagar Crossing', km: 18, haltMins: 5, fare: 100, type: 'pickup' },
      { stopName: 'Sihora Highway Food Plaza', km: 45, haltMins: 20, fare: 250, type: 'food' },
      { stopName: 'Sleemanabad Bypass', km: 68, haltMins: 5, fare: 350, type: 'drop' },
    ],
  },
  {
    name: 'Rewa - Bhopal Super Fast Night Cruiser',
    sourceCity: 'Rewa',
    sourceTerminal: 'New Bus Stand Rewa',
    destinationCity: 'Bhopal',
    destinationTerminal: 'Nadra Bus Stand Bhopal',
    departureTime: '19:30',
    arrivalTime: '07:00',
    baseFare: 1150,
    stops: [
      { stopName: 'Satna Bus Stand', km: 54, haltMins: 15, fare: 250, type: 'pickup' },
      { stopName: 'Maihar Bypass Dhaba', km: 92, haltMins: 30, fare: 450, type: 'food' },
      { stopName: 'Katni Bypass', km: 140, haltMins: 10, fare: 650, type: 'drop' },
      { stopName: 'Damoh ISBT', km: 250, haltMins: 15, fare: 850, type: 'drop' },
    ],
  },
];

const LOCAL_STORAGE_KEY = 'nightbus_fleet_routes';
const BUSES_STORAGE_KEY = 'nightbus_owner_buses';

const loadStoredFleetBuses = () => {
  try {
    const saved = localStorage.getItem(BUSES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_FLEET_BUSES;
};

const SmartRouteBuilderScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'list' (All Corridors & Deletion) vs 'create' (Smart Route Builder)
  const [activeTab, setActiveTab] = useState(() => {
    return location.pathname.includes('/builder') ? 'create' : 'list';
  });

  useEffect(() => {
    setActiveTab(location.pathname.includes('/builder') ? 'create' : 'list');
  }, [location.pathname]);

  // Routes dataset with local storage persistence
  const [routes, setRoutes] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_CORRIDORS;
  });

  // Filter & Search state in list view
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'paused'

  // Fleet Buses for Coach Assignment
  const [fleetBuses, setFleetBuses] = useState(() => loadStoredFleetBuses());

  // Route Form State (Builder & Full Route Settings)
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState(() => loadStoredFleetBuses()[0]?._id || 'b1');
  const [routeName, setRouteName] = useState('Bhopal - Indore Direct Overnight');
  const [sourceCity, setSourceCity] = useState('Bhopal');
  const [sourceTerminal, setSourceTerminal] = useState('ISBT Terminal');
  const [destinationCity, setDestinationCity] = useState('Indore');
  const [destinationTerminal, setDestinationTerminal] = useState('Vijay Nagar Bus Port');
  const [departureTime, setDepartureTime] = useState('21:30');
  const [arrivalTime, setArrivalTime] = useState('06:00');
  const [distanceKm, setDistanceKm] = useState(194);
  const [baseFare, setBaseFare] = useState(899);
  const [pricePerKm, setPricePerKm] = useState(4.5);
  const [scheduleType, setScheduleType] = useState('daily'); // 'daily' | 'specific-days' | 'on-demand'
  const [operatingDays, setOperatingDays] = useState([...DAYS_OF_WEEK]);
  const [rounds, setRounds] = useState([{ startTime: '21:30', roundLabel: 'Night Express' }]);
  const [requiresManualApproval, setRequiresManualApproval] = useState(false);
  const [autoGenerateReturn, setAutoGenerateReturn] = useState(false);

  const buildRouteLayoutDraft = (busObj, fallbackFare = 899) => {
    const presetId = inferPresetIdFromBusType(busObj?.busType, busObj?.layoutPreset);
    const meta = getLayoutPresetById(presetId);
    const lFare = Number(busObj?.lowerFare ?? busObj?.fare ?? fallbackFare) || meta.lowerFareDefault;
    const uFare = Number(busObj?.upperFare) > 0
      ? Number(busObj.upperFare)
      : Math.max(1, lFare > 150 ? lFare - 100 : lFare);
    const seats =
      Array.isArray(busObj?.seatConfiguration) && busObj.seatConfiguration.length > 0
        ? busObj.seatConfiguration
        : buildSeatConfigFromPreset({
            layoutPreset: presetId,
            totalSeats: busObj?.totalSeats || meta.defaultSeats,
            lowerFare: lFare,
            upperFare: uFare,
          });
    const isNonAc = String(busObj?.acType || busObj?.busType || '').toLowerCase().includes('non-ac');
    return {
      acType: busObj?.acType || (isNonAc ? 'Non-AC' : 'AC'),
      layoutPreset: presetId,
      busType: meta.busType,
      totalSeats: seats.length,
      lowerFare: lFare,
      upperFare: uFare,
      seatConfiguration: seats,
    };
  };

  const [routeCoachLayout, setRouteCoachLayout] = useState(() => {
    const initialBus = loadStoredFleetBuses()[0] || {};
    return buildRouteLayoutDraft(initialBus, 899);
  });

  const handleSelectRouteCoach = (nextBusId) => {
    setSelectedBusId(nextBusId);
    const picked = fleetBuses.find((b) => String(b._id) === String(nextBusId));
    if (picked) {
      setRouteCoachLayout(buildRouteLayoutDraft(picked, baseFare));
    }
  };

  const [intermediateStops, setIntermediateStops] = useState([
    { stopName: 'Mandideep Toll Bypass', km: 22, haltMins: 5, fare: 150, type: 'pickup' },
    { stopName: 'Sihora Highway Food Plaza', km: 110, haltMins: 30, fare: 500, type: 'food' },
    { stopName: 'Dewas Bypass Junction', km: 165, haltMins: 10, fare: 750, type: 'drop' },
  ]);

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Delete Confirmation Modal State
  const [routeToDelete, setRouteToDelete] = useState(null);

  // Sync to local storage whenever routes change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(routes));
    } catch {}
  }, [routes]);

  // Load online routes & buses if available
  useEffect(() => {
    const fetchData = async () => {
      try {
        const bRes = await getOwnerBuses();
        const remoteBuses = bRes?.data?.buses || bRes?.buses || [];
        if (Array.isArray(remoteBuses) && remoteBuses.length > 0) {
          setFleetBuses(remoteBuses);
          setSelectedBusId((prev) =>
            remoteBuses.some((b) => b._id === prev) ? prev : remoteBuses[0]._id
          );
        }
      } catch {
        // Keep seeded fleet buses
      }

      try {
        const res = await getOwnerRoutes();
        const remoteRoutes = res?.routes || res?.data?.routes || [];
        if (res?.success && Array.isArray(remoteRoutes) && remoteRoutes.length > 0) {
          const normalized = remoteRoutes.map(r => ({
            _id: r._id,
            name: r.name || r.routeName || `${r.fromStop?.name || 'Origin'} - ${r.toStop?.name || 'Destination'}`,
            busId: r.busId?._id || r.busId || 'b1',
            busName: r.busId?.busName || r.busName || 'Night Bus Royal Star',
            busNumber: r.busId?.chassisNumber || r.busNumber || 'MP-04-NB-1122',
            source: { city: r.fromStop?.city || r.fromLocation?.name || r.source?.city || 'Bhopal', terminal: r.fromStop?.name || r.source?.terminal || 'ISBT' },
            destination: { city: r.toStop?.city || r.toLocation?.name || r.destination?.city || 'Indore', terminal: r.toStop?.name || r.destination?.terminal || 'Stand' },
            departureTime: r.schedule?.[0]?.departureTime || r.departureTime || '21:30',
            arrivalTime: r.schedule?.[0]?.arrivalTime || r.arrivalTime || '06:00',
            baseFare: r.basePrice !== undefined && r.basePrice !== null ? Number(r.basePrice) : (r.baseFare ?? 899),
            pricePerKm: r.pricePerKm !== undefined && r.pricePerKm !== null ? Number(r.pricePerKm) : 4.5,
            distanceKm: r.totalDistance || r.distance || 194,
            days: Array.isArray(r.days) && r.days.length > 0 ? r.days : [...DAYS_OF_WEEK],
            scheduleType: r.scheduleType || 'daily',
            rounds: Array.isArray(r.rounds) && r.rounds.length > 0 ? r.rounds : [{ startTime: r.departureTime || '21:30', roundLabel: 'Primary Trip' }],
            requiresManualApproval: Boolean(r.requiresManualApproval),
            status: r.status || (r.isActive ? 'active' : 'paused'),
            updatedAt: r.updatedAt || null,
            intermediateStops: Array.isArray(r.stops)
              ? r.stops
                  .filter((s, sIdx, arr) => {
                    if (arr.length >= 2 && (sIdx === 0 || sIdx === arr.length - 1)) {
                      const sName = String(s.name || s.stopName || '').toLowerCase();
                      const orig = String(r.fromLocation?.name || r.source?.city || '').toLowerCase();
                      const dest = String(r.toLocation?.name || r.destination?.city || '').toLowerCase();
                      if (sIdx === 0 && orig && sName === orig) return false;
                      if (sIdx === arr.length - 1 && dest && sName === dest) return false;
                    }
                    return true;
                  })
                  .map(s => ({
                    stopName: s.stopName || s.name || '',
                    km: s.km ?? s.cumDistance ?? '',
                    haltMins: s.haltMins ?? s.stopDuration ?? 10,
                    fare: s.fare ?? '',
                    type: s.type || (s.stopType === 'major' ? 'food' : 'pickup'),
                  }))
              : [],
          }));
          setRoutes(prev => {
            const remoteById = new Map(normalized.map(n => [n._id, n]));
            const mergedExisting = prev.map(p => {
              const rem = remoteById.get(p._id);
              if (!rem) return p;
              const localTs = Date.parse(p.updatedAt || '') || 0;
              const remTs = Date.parse(rem.updatedAt || '') || 0;
              return remTs > localTs ? rem : p;
            });
            const existingIds = new Set(prev.map(p => p._id));
            const newOnes = normalized.filter(n => !existingIds.has(n._id));
            return [...mergedExisting, ...newOnes];
          });
        }
      } catch {
        // Fallback to local storage state
      }
    };
    fetchData();
  }, []);

  const showToast = (msg) => {
    setErrorMsg('');
    setNotification(msg);
    setTimeout(() => setNotification(''), 3500);
  };

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const applyPreset = (preset) => {
    setEditingRouteId(null);
    setRouteName(preset.name);
    setSourceCity(preset.sourceCity);
    setSourceTerminal(preset.sourceTerminal);
    setDestinationCity(preset.destinationCity);
    setDestinationTerminal(preset.destinationTerminal);
    setDepartureTime(preset.departureTime);
    setArrivalTime(preset.arrivalTime);
    setBaseFare(preset.baseFare);
    const lastStopKm = preset.stops?.[preset.stops.length - 1]?.km;
    setDistanceKm(lastStopKm ? Math.round(Number(lastStopKm) + 30) : 194);
    setRounds([{ startTime: preset.departureTime, roundLabel: 'Night Express' }]);
    setIntermediateStops(preset.stops.map(s => ({ ...s })));
  };

  const startNewRoute = () => {
    setEditingRouteId(null);
    setAutoGenerateReturn(false);
    setActiveTab('create');
  };

  const handleEditRoute = (route) => {
    setEditingRouteId(route._id);
    const targetBusId = route.busId || fleetBuses[0]?._id || 'b1';
    setSelectedBusId(targetBusId);
    setRouteName(route.name || `${route.source?.city || ''} - ${route.destination?.city || ''}`);
    setSourceCity(route.source?.city || '');
    setSourceTerminal(route.source?.terminal || '');
    setDestinationCity(route.destination?.city || '');
    setDestinationTerminal(route.destination?.terminal || '');
    setDepartureTime(route.departureTime || '21:30');
    setArrivalTime(route.arrivalTime || '06:00');
    setDistanceKm(Number(route.distanceKm) || 194);
    const rFare = Number(route.baseFare) || 899;
    setBaseFare(rFare);
    const matchedBus = fleetBuses.find((b) => String(b._id) === String(targetBusId));
    if (Array.isArray(route.seatConfiguration) && route.seatConfiguration.length > 0) {
      setRouteCoachLayout({
        acType: route.acType || 'AC',
        layoutPreset: route.layoutPreset || inferPresetIdFromBusType(route.busType),
        busType: route.busType || '1+2 Sleeper',
        totalSeats: route.seatConfiguration.length,
        lowerFare: Number(route.lowerFare) || rFare,
        upperFare: Number(route.upperFare) || rFare,
        seatConfiguration: route.seatConfiguration,
      });
    } else {
      setRouteCoachLayout(buildRouteLayoutDraft(matchedBus, rFare));
    }
    setPricePerKm(Number(route.pricePerKm) || 4.5);
    setScheduleType(route.scheduleType || 'daily');
    setOperatingDays(Array.isArray(route.days) && route.days.length > 0 ? [...route.days] : [...DAYS_OF_WEEK]);
    setRounds(
      Array.isArray(route.rounds) && route.rounds.length > 0
        ? route.rounds.map(r => ({ ...r }))
        : [{ startTime: route.departureTime || '21:30', roundLabel: 'Primary Trip' }]
    );
    setRequiresManualApproval(Boolean(route.requiresManualApproval));
    setIntermediateStops(
      Array.isArray(route.intermediateStops)
        ? route.intermediateStops.map(s => ({
            stopName: s.stopName || s.name || '',
            km: s.km ?? s.cumDistance ?? '',
            haltMins: s.haltMins ?? s.stopDuration ?? 10,
            fare: s.fare ?? '',
            type: s.type || 'pickup',
          }))
        : []
    );
    setAutoGenerateReturn(false);
    setErrorMsg('');
    setActiveTab('create');
  };

  const toggleDay = (day) => {
    setScheduleType('specific-days');
    setOperatingDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const applyDaysPreset = (presetType) => {
    setScheduleType(presetType === 'daily' ? 'daily' : 'specific-days');
    if (presetType === 'daily') setOperatingDays([...DAYS_OF_WEEK]);
    else if (presetType === 'weekdays') setOperatingDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    else if (presetType === 'weekends') setOperatingDays(['Sat', 'Sun']);
  };

  const handleAddRound = () => {
    setRounds(prev => [...prev, { startTime: '08:00', roundLabel: `Trip #${prev.length + 1}` }]);
  };

  const handleUpdateRound = (idx, field, val) => {
    setRounds(prev => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  };

  const handleRemoveRound = (idx) => {
    if (rounds.length <= 1) return;
    setRounds(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAddFoodPlazaStop = () => {
    const lastKm = intermediateStops.reduce((max, s) => Math.max(max, Number(s.km) || 0), 0);
    setIntermediateStops((prev) => [
      ...prev,
      {
        stopName: `${destinationCity || 'Highway'} Grand Food Plaza & Dhaba`,
        km: lastKm > 0 ? lastKm + 35 : Math.round((Number(distanceKm) || 194) / 2),
        haltMins: 30,
        fare: Math.round((Number(baseFare) || 899) * 0.55),
        type: 'food',
        foodFacility: 'Pure Veg & Restrooms',
      },
    ]);
  };

  const handleAddStop = () => {
    setIntermediateStops(prev => [
      ...prev,
      { stopName: '', km: '', haltMins: 10, fare: '', type: 'pickup' },
    ]);
  };

  const handleRemoveStop = (index) => {
    setIntermediateStops(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleStopChange = (index, field, value) => {
    setIntermediateStops(prev =>
      prev.map((stop, idx) => (idx === index ? { ...stop, [field]: value } : stop))
    );
  };

  const handleSortStopsByKm = () => {
    setIntermediateStops(prev =>
      [...prev].sort((a, b) => (Number(a.km) || 0) - (Number(b.km) || 0))
    );
  };

  const calculateDurationMins = () => {
    try {
      const [depH, depM] = departureTime.split(':').map(Number);
      const [arrH, arrM] = arrivalTime.split(':').map(Number);
      let diffMins = (arrH * 60 + arrM) - (depH * 60 + depM);
      if (diffMins < 0) diffMins += 24 * 60;
      return diffMins || 510;
    } catch {
      return 510;
    }
  };

  const calculateDuration = () => {
    const diffMins = calculateDurationMins();
    const h = Math.floor(diffMins / 60);
    const m = diffMins % 60;
    return `${h}h ${m > 0 ? `${m}m` : ''} duration`;
  };

  // Create or Save Updated Route
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (!routeName.trim() || !sourceCity.trim() || !destinationCity.trim()) {
      showError('Please fill in Route Name, Source City, and Destination City.');
      return;
    }
    if (operatingDays.length === 0 && scheduleType !== 'on-demand') {
      showError('Please select at least one operating day.');
      return;
    }
    const cleanedStops = intermediateStops
      .filter(s => (s.stopName || '').trim().length > 0)
      .map(s => ({
        ...s,
        stopName: s.stopName.trim(),
        km: Number(s.km) || 0,
        haltMins: Number(s.haltMins) || 5,
        fare: Number(s.fare) || 0,
      }));

    setLoading(true);

    const assignedBus = fleetBuses.find(b => b._id === selectedBusId) || fleetBuses[0] || {};
    const targetId = editingRouteId || ('rt_' + Date.now());
    const parsedDistance = Math.max(1, Number(distanceKm) || 194);
    const parsedBaseFare = Math.max(1, Number(baseFare) > 0 ? Number(baseFare) : 50);
    const parsedPricePerKm = Math.max(0, Number(pricePerKm) >= 0 && String(pricePerKm).trim() !== '' ? Number(pricePerKm) : 0);
    const nowIso = new Date().toISOString();

    const resolvedBusType = routeCoachLayout.busType || '1+2 Sleeper';

    const routeObj = {
      _id: targetId,
      name: routeName.trim(),
      busId: assignedBus._id || selectedBusId || 'b1',
      busName: assignedBus.busName || 'Night Bus Royal Star',
      busNumber: assignedBus.chassisNumber || assignedBus.registrationNumber || 'MP-04-NB-1122',
      acType: routeCoachLayout.acType || 'AC',
      busType: resolvedBusType,
      layoutPreset: routeCoachLayout.layoutPreset,
      totalSeats: routeCoachLayout.seatConfiguration?.length || routeCoachLayout.totalSeats || 36,
      lowerFare: Number(routeCoachLayout.lowerFare) > 0 ? Number(routeCoachLayout.lowerFare) : parsedBaseFare,
      upperFare: Number(routeCoachLayout.upperFare) > 0 ? Number(routeCoachLayout.upperFare) : parsedBaseFare,
      seatConfiguration: routeCoachLayout.seatConfiguration || [],
      source: { city: sourceCity.trim(), terminal: sourceTerminal.trim() || `${sourceCity.trim()} Stand` },
      destination: { city: destinationCity.trim(), terminal: destinationTerminal.trim() || `${destinationCity.trim()} Stand` },
      departureTime,
      arrivalTime,
      baseFare: parsedBaseFare,
      pricePerKm: parsedPricePerKm,
      distanceKm: parsedDistance,
      days: [...operatingDays],
      scheduleType,
      rounds: rounds.filter(r => r.startTime).map(r => ({ ...r, isActive: true })),
      requiresManualApproval,
      status: editingRouteId ? (routes.find(r => r._id === editingRouteId)?.status || 'active') : 'active',
      intermediateStops: cleanedStops,
      updatedAt: nowIso,
    };

    const fullStopsPayload = [
      {
        name: routeObj.source.city,
        district: routeObj.source.terminal,
        sequence: 1,
        cumDistance: 0,
        stopDuration: 0,
        departureTime,
        arrivalTime: departureTime,
        stopType: 'major',
        isPrimaryStop: true,
        coordinates: { latitude: 23.2599, longitude: 77.4126 },
      },
      ...cleanedStops.map((s, idx) => ({
        name: s.stopName,
        sequence: idx + 2,
        cumDistance: s.km,
        stopDuration: s.haltMins,
        departureTime,
        arrivalTime,
        fare: s.fare,
        stopType: s.type === 'food' ? 'major' : 'minor',
        coordinates: { latitude: 23.2599 + (idx + 1) * 0.15, longitude: 77.4126 + (idx + 1) * 0.15 },
      })),
      {
        name: routeObj.destination.city,
        district: routeObj.destination.terminal,
        sequence: cleanedStops.length + 2,
        cumDistance: parsedDistance,
        stopDuration: 0,
        departureTime: arrivalTime,
        arrivalTime,
        fare: parsedBaseFare,
        stopType: 'major',
        isPrimaryStop: true,
        coordinates: { latitude: 22.7196, longitude: 75.8577 },
      },
    ];

    const customPricingPayload = [
      { fromStop: routeObj.source.city, toStop: routeObj.destination.city, price: parsedBaseFare },
      ...cleanedStops
        .filter((s) => Number(s.fare) > 0)
        .map((s) => ({ fromStop: routeObj.source.city, toStop: s.stopName, price: Number(s.fare) })),
    ];

    const isMongoId = (val) => /^[0-9a-fA-F]{24}$/.test(String(val || ''));
    const validMongoBus = isMongoId(routeObj.busId)
      ? routeObj.busId
      : (fleetBuses.find((b) => isMongoId(b._id))?._id || undefined);

    const apiPayload = {
      routeName: routeObj.name,
      ...(validMongoBus ? { busId: validMongoBus } : {}),
      fromLocation: { name: routeObj.source.city, district: routeObj.source.terminal },
      toLocation: { name: routeObj.destination.city, district: routeObj.destination.terminal },
      fromStop: { name: routeObj.source.city, district: routeObj.source.terminal },
      toStop: { name: routeObj.destination.city, district: routeObj.destination.terminal },
      totalDistance: parsedDistance,
      distance: parsedDistance,
      estimatedDuration: calculateDurationMins(),
      basePrice: parsedBaseFare,
      pricePerKm: parsedPricePerKm,
      customPricing: customPricingPayload,
      days: routeObj.days,
      scheduleType: routeObj.scheduleType,
      departureTime,
      rounds: routeObj.rounds,
      requiresManualApproval,
      stops: fullStopsPayload,
    };

    if (editingRouteId) {
      if (isMongoId(editingRouteId)) {
        try {
          await updateRoute(editingRouteId, apiPayload);
        } catch {}
      } else if (validMongoBus) {
        try {
          const createdRes = await createRoute(apiPayload);
          const createdServerRoute = createdRes?.route || createdRes?.data?.route;
          if (createdServerRoute?._id) {
            routeObj._id = createdServerRoute._id;
          }
        } catch {}
      }
      setRoutes(prev => prev.map(r => (r._id === editingRouteId ? routeObj : r)));
      upsertOwnerBusPricing(assignedBus, {
        acType: routeObj.acType,
        busType: routeObj.busType,
        layoutPreset: routeObj.layoutPreset,
        totalSeats: routeObj.totalSeats,
        fare: routeObj.lowerFare,
        lowerFare: routeObj.lowerFare,
        upperFare: routeObj.upperFare,
        seatConfiguration: routeObj.seatConfiguration,
      });
      if (isMongoId(routeObj.busId)) {
        api.put(`/bus-owner/buses/${routeObj.busId}`, {
          busType: routeObj.busType,
          layoutPreset: routeObj.layoutPreset,
          totalSeats: routeObj.totalSeats,
          fare: routeObj.lowerFare,
          lowerFare: routeObj.lowerFare,
          upperFare: routeObj.upperFare,
          seatConfiguration: routeObj.seatConfiguration,
        }).catch(() => {});
      }
      syncRouteFareToBusStore(routeObj);
      showToast(`✅ Route settings & ₹${parsedBaseFare} layout synced for "${routeObj.name}"!`);
      setEditingRouteId(null);
    } else {
      if (validMongoBus) {
        try {
          const createdRes = await createRoute(apiPayload);
          const createdServerRoute = createdRes?.route || createdRes?.data?.route;
          if (createdServerRoute?._id) {
            routeObj._id = createdServerRoute._id;
          }
        } catch {}
      }

      const newItems = [routeObj];
      if (autoGenerateReturn) {
        newItems.push({
          ...routeObj,
          _id: 'rt_ret_' + (Date.now() + 1),
          name: `${routeObj.destination.city} - ${routeObj.source.city} Return Express`,
          source: { ...routeObj.destination },
          destination: { ...routeObj.source },
          intermediateStops: [...cleanedStops].reverse(),
        });
      }
      setRoutes(prev => [...newItems, ...prev]);
      upsertOwnerBusPricing(assignedBus, {
        acType: routeObj.acType,
        busType: routeObj.busType,
        layoutPreset: routeObj.layoutPreset,
        totalSeats: routeObj.totalSeats,
        fare: routeObj.lowerFare,
        lowerFare: routeObj.lowerFare,
        upperFare: routeObj.upperFare,
        seatConfiguration: routeObj.seatConfiguration,
      });
      if (isMongoId(routeObj.busId)) {
        api.put(`/bus-owner/buses/${routeObj.busId}`, {
          busType: routeObj.busType,
          layoutPreset: routeObj.layoutPreset,
          totalSeats: routeObj.totalSeats,
          fare: routeObj.lowerFare,
          lowerFare: routeObj.lowerFare,
          upperFare: routeObj.upperFare,
          seatConfiguration: routeObj.seatConfiguration,
        }).catch(() => {});
      }
      syncRouteFareToBusStore(routeObj);
      showToast(
        autoGenerateReturn
          ? `🎉 Outbound & Return corridors saved at ₹${parsedBaseFare}!`
          : `🎉 Route "${routeObj.name}" saved & synced at ₹${parsedBaseFare}!`
      );
    }

    setLoading(false);
    setActiveTab('list');
  };

  // Toggle Route Active / Paused Status
  const handleToggleStatus = async (routeId) => {
    const target = routes.find(r => r._id === routeId);
    if (!target) return;
    const newStatus = target.status === 'active' ? 'paused' : 'active';

    try {
      await updateRouteStatus(routeId, { isActive: newStatus === 'active', status: newStatus });
    } catch {}

    setRoutes(prev => prev.map(r => r._id === routeId ? { ...r, status: newStatus } : r));
    showToast(`Route "${target.name}" is now ${newStatus.toUpperCase()}`);
  };

  // Confirm and Execute Deletion of Route
  const handleConfirmDelete = async () => {
    if (!routeToDelete) return;
    const id = routeToDelete._id;
    const deletedName = routeToDelete.name;

    try {
      await deleteRoute(id);
    } catch {}

    setRoutes(prev => prev.filter(r => r._id !== id));
    setRouteToDelete(null);
    showToast(`🗑️ Route "${deletedName}" permanently deleted!`);
  };

  // Quick 1-click Return Route Generator
  const handleCreateReturnRoute = (sourceRoute) => {
    const returnName = `${sourceRoute.destination.city} - ${sourceRoute.source.city} Return Express`;
    const newReturnObj = {
      _id: 'rt_ret_' + Date.now(),
      name: returnName,
      source: { ...sourceRoute.destination },
      destination: { ...sourceRoute.source },
      departureTime: '22:00',
      arrivalTime: '06:30',
      baseFare: sourceRoute.baseFare,
      distanceKm: sourceRoute.distanceKm,
      status: 'active',
      intermediateStops: [...sourceRoute.intermediateStops].reverse(),
    };

    setRoutes(prev => [newReturnObj, ...prev]);
    showToast(`↩ Return corridor "${returnName}" generated successfully!`);
  };

  // Filtered routes list
  const filteredRoutes = routes.filter(r => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery = !searchQuery || 
      r.name?.toLowerCase().includes(q) ||
      r.source?.city?.toLowerCase().includes(q) ||
      r.destination?.city?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div style={{
      width: '100%',
      maxWidth: '100%',
      overflowX: 'hidden',
      boxSizing: 'border-box',
      padding: '12px 12px 150px',
      background: '#f8fafc',
      minHeight: '100%',
    }}>
      {/* ─── Top Header Banner (Sticky at Top so Save button is always reachable) ─── */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        marginBottom: '14px',
        background: '#ffffff',
        padding: '12px 14px',
        borderRadius: '16px',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
        border: '1px solid #e2e8f0',
      }}>
        <button 
          onClick={() => navigate('/owner/dashboard')} 
          style={{
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            width: '38px',
            height: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#1e293b',
            flexShrink: 0,
            transition: 'all 0.2s',
          }}
          title="Back to Dashboard"
        >
          <ArrowLeft size={18} />
        </button>

        <div style={{ flex: 1, minWidth: '170px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Route & Corridor Engine
            </h1>
            <span style={{
              background: '#fef3c7',
              border: '1px solid #fde68a',
              color: '#b45309',
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '6px',
              textTransform: 'uppercase',
            }}>
              Fleet Ops
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', marginBottom: 0 }}>
            Configure coach assignment, schedule days, stops, pricing & save corridors.
          </p>
        </div>

        {(activeTab === 'create' || activeTab === 'halts') && (
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              flexShrink: 0,
              boxShadow: '0 3px 10px rgba(245, 158, 11, 0.3)',
            }}
          >
            <Save size={14} />
            <span>{loading ? 'Saving...' : editingRouteId ? 'Save' : 'Save Route'}</span>
          </button>
        )}
      </div>

      {/* ─── Error Toast Banner ─── */}
      {errorMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#fef2f2',
          border: '1.5px solid #fecaca',
          borderRadius: '14px',
          padding: '12px 16px',
          marginBottom: '14px',
          color: '#b91c1c',
          fontSize: '0.85rem',
          fontWeight: 700,
        }}>
          <AlertCircle size={18} color="#dc2626" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ─── Notification Toast Banner ─── */}
      {notification && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#ecfdf5',
          border: '1.5px solid #a7f3d0',
          borderRadius: '14px',
          padding: '12px 16px',
          marginBottom: '16px',
          color: '#065f46',
          fontSize: '0.88rem',
          fontWeight: 600,
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.1)',
        }}>
          <CheckCircle2 size={18} color="#10b981" />
          <span>{notification}</span>
        </div>
      )}

      {/* ─── Primary Navigation Mode Tabs (All Routes vs Create New Route) ─── */}
      <div style={{
        display: 'flex',
        background: '#e2e8f0',
        borderRadius: '14px',
        padding: '4px',
        marginBottom: '16px',
      }}>
        <button
          type="button"
          onClick={() => setActiveTab('list')}
          style={{
            flex: 1,
            background: activeTab === 'list' ? '#ffffff' : 'transparent',
            color: activeTab === 'list' ? '#0f172a' : '#64748b',
            border: 'none',
            borderRadius: '10px',
            padding: '9px 12px',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            boxShadow: activeTab === 'list' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <Layers size={15} color={activeTab === 'list' ? '#f59e0b' : '#64748b'} />
          <span>All Corridors ({routes.length})</span>
        </button>

        <button
          type="button"
          onClick={startNewRoute}
          style={{
            flex: 1,
            background: activeTab === 'create' ? '#ffffff' : 'transparent',
            color: activeTab === 'create' ? '#0f172a' : '#64748b',
            border: 'none',
            borderRadius: '10px',
            padding: '9px 10px',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            boxShadow: activeTab === 'create' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          {editingRouteId ? <Edit3 size={14} color="#4f46e5" /> : <Plus size={14} color={activeTab === 'create' ? '#10b981' : '#64748b'} />}
          <span>{editingRouteId ? 'Edit Route' : 'Route Setup'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('halts')}
          style={{
            flex: 1,
            background: activeTab === 'halts' ? '#ffffff' : 'transparent',
            color: activeTab === 'halts' ? '#0f172a' : '#64748b',
            border: 'none',
            borderRadius: '10px',
            padding: '9px 10px',
            fontSize: '12px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            boxShadow: activeTab === 'halts' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <Coffee size={14} color={activeTab === 'halts' ? '#ea580c' : '#64748b'} />
          <span>Halts ({intermediateStops.length})</span>
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* MODE 1: ALL CORRIDORS & ROUTES LIST (WITH DELETION & ACTIONS)      */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {activeTab === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Search & Filter Bar */}
          <div style={{
            background: '#ffffff',
            borderRadius: '14px',
            padding: '10px 14px',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              padding: '6px 10px',
              flex: 1,
              minWidth: '180px',
            }}>
              <Search size={15} color="#64748b" />
              <input
                type="text"
                placeholder="Search corridors or cities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  fontSize: '12px',
                  color: '#0f172a',
                }}
              />
            </div>

            {/* Status Filter Chips */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'all', label: `All (${routes.length})` },
                { id: 'active', label: `Active (${routes.filter(r => r.status === 'active').length})` },
                { id: 'paused', label: `Paused (${routes.filter(r => r.status === 'paused').length})` },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setStatusFilter(chip.id)}
                  style={{
                    background: statusFilter === chip.id ? '#1e293b' : '#f1f5f9',
                    color: statusFilter === chip.id ? '#ffffff' : '#475569',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Empty State */}
          {filteredRoutes.length === 0 && (
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '30px 20px',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
            }}>
              <Compass size={36} color="#94a3b8" style={{ margin: '0 auto 10px' }} />
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1e293b', margin: 0 }}>
                No Corridors Found
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 16px' }}>
                You have no routes matching your filter. Create a new route corridor in seconds.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                style={{
                  background: '#f59e0b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 16px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Plus size={16} />
                <span>Create New Route</span>
              </button>
            </div>
          )}

          {/* Route Cards */}
          {filteredRoutes.map((route) => {
            const isActive = route.status === 'active';

            return (
              <div
                key={route._id}
                style={{
                  background: '#ffffff',
                  borderRadius: '18px',
                  padding: '16px',
                  border: isActive ? '1px solid #e2e8f0' : '1.5px dashed #cbd5e1',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  opacity: isActive ? 1 : 0.85,
                }}
              >
                {/* Header: Name, Status Badge, Route ID */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                        {route.name}
                      </span>
                      <span style={{
                        background: isActive ? '#ecfdf5' : '#fffbeb',
                        border: `1px solid ${isActive ? '#a7f3d0' : '#fde68a'}`,
                        color: isActive ? '#059669' : '#b45309',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                      }}>
                        {isActive ? '● Active' : '⏸ Paused'}
                      </span>
                    </div>

                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      {route.busName ? `${route.busName} (${route.busNumber || ''}) • ` : ''}
                      {route.distanceKm || 194} km • {(route.days && route.days.length < 7) ? route.days.join(', ') : 'Daily'}
                    </div>
                  </div>

                  <span style={{
                    fontSize: '13px',
                    fontWeight: 800,
                    color: '#059669',
                    background: '#f0fdf4',
                    padding: '3px 8px',
                    borderRadius: '8px',
                    border: '1px solid #bbf7d0',
                  }}>
                    ₹{route.baseFare} Base
                  </span>
                </div>

                {/* Corridor Path: Origin ➔ Destination */}
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #f1f5f9',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} color="#10b981" />
                      <span>{route.source?.city} ({route.source?.terminal})</span>
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#64748b', paddingLeft: '17px' }}>
                      Departs: <strong style={{ color: '#0f172a' }}>{route.departureTime}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8' }}>
                    <div style={{ width: '18px', height: '1.5px', background: '#cbd5e1' }} />
                    <ArrowRight size={14} color="#64748b" />
                    <div style={{ width: '18px', height: '1.5px', background: '#cbd5e1' }} />
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                      <span>{route.destination?.city} ({route.destination?.terminal})</span>
                      <MapPin size={13} color="#ef4444" />
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#64748b', paddingRight: '17px' }}>
                      Arrives: <strong style={{ color: '#0f172a' }}>{route.arrivalTime}</strong>
                    </div>
                  </div>
                </div>

                {/* Intermediate Stops pill */}
                {Array.isArray(route.intermediateStops) && route.intermediateStops.length > 0 && (
                  <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Coffee size={13} color="#ea580c" />
                    <span>
                      <strong>{route.intermediateStops.length} Intermediate Halts:</strong> {route.intermediateStops.map(s => s.stopName || s.name).slice(0, 3).join(', ')}
                      {route.intermediateStops.length > 3 ? ` +${route.intermediateStops.length - 3} more` : ''}
                    </span>
                  </div>
                )}

                {/* ─── ACTION BUTTONS (DELETE, PAUSE, RETURN ROUTE) ─── */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  paddingTop: '6px',
                  borderTop: '1px solid #f1f5f9',
                  flexWrap: 'wrap',
                }}>
                  {/* Pause / Resume */}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(route._id)}
                    style={{
                      background: isActive ? '#fffbeb' : '#ecfdf5',
                      border: `1px solid ${isActive ? '#fde68a' : '#a7f3d0'}`,
                      color: isActive ? '#b45309' : '#059669',
                      borderRadius: '8px',
                      padding: '6px 11px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {isActive ? <Pause size={13} /> : <Play size={13} />}
                    <span>{isActive ? 'Pause' : 'Resume'}</span>
                  </button>

                  {/* Edit Full Route Settings */}
                  <button
                    type="button"
                    onClick={() => handleEditRoute(route)}
                    style={{
                      background: '#eef2ff',
                      border: '1px solid #c7d2fe',
                      color: '#4338ca',
                      borderRadius: '8px',
                      padding: '6px 11px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Edit3 size={13} />
                    <span>Edit & Save</span>
                  </button>

                  {/* 1-Click Generate Return Route */}
                  <button
                    type="button"
                    onClick={() => handleCreateReturnRoute(route)}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#334155',
                      borderRadius: '8px',
                      padding: '6px 11px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                    title="Generate opposite return route"
                  >
                    <ArrowLeftRight size={13} />
                    <span>+ Return Route</span>
                  </button>

                  {/* Red Delete Button */}
                  <button
                    type="button"
                    onClick={() => setRouteToDelete(route)}
                    style={{
                      marginLeft: 'auto',
                      background: '#fef2f2',
                      border: '1px solid #fca5a5',
                      color: '#dc2626',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'background 0.15s ease',
                    }}
                    title="Permanently delete route"
                  >
                    <Trash2 size={13} color="#dc2626" />
                    <span>Delete Route</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* MODE 3: INTERMEDIATE HALTS FULL PAGE                                */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {activeTab === 'halts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
            color: '#ffffff',
            borderRadius: '18px',
            padding: '16px',
            boxShadow: '0 6px 20px rgba(15, 23, 42, 0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#fbbf24', fontWeight: 800, textTransform: 'uppercase' }}>
                  Intermediate Halts & Pickup/Drop Points
                </div>
                <div style={{ fontSize: '16px', fontWeight: 900, marginTop: '2px' }}>
                  {sourceCity || 'Origin'} ➔ {destinationCity || 'Destination'}
                </div>
                <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginTop: '2px' }}>
                  {intermediateStops.length} Halts • {distanceKm} km Total • Base ₹{baseFare}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {intermediateStops.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSortStopsByKm}
                    style={{
                      background: 'rgba(255,255,255,0.14)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      color: '#ffffff',
                      borderRadius: '10px',
                      padding: '8px 10px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Sort KM
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAddFoodPlazaStop}
                  style={{
                    background: '#ea580c',
                    border: 'none',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '8px 11px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Coffee size={13} />
                  <span>+ Food Plaza</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddStop}
                  style={{
                    background: '#f59e0b',
                    border: 'none',
                    color: '#ffffff',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Plus size={14} />
                  <span>Add Halt</span>
                </button>
              </div>
            </div>
          </div>

          {intermediateStops.length === 0 ? (
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '32px 20px',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
            }}>
              <Coffee size={34} color="#cbd5e1" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>No Intermediate Halts Added</div>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 14px' }}>
                Add pickup points, drop points, toll bypasses, or highway food rest stops for this route.
              </p>
              <button
                type="button"
                onClick={handleAddStop}
                style={{
                  background: '#f59e0b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 16px',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                + Add First Halt
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {intermediateStops.map((stop, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '14px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        background: '#eef2ff',
                        color: '#4338ca',
                        fontSize: '11px',
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: '8px',
                      }}>
                        Halt #{idx + 1}
                      </span>
                      <select
                        value={stop.type || 'pickup'}
                        onChange={(e) => handleStopChange(idx, 'type', e.target.value)}
                        style={{
                          background: stop.type === 'food' ? '#ffedd5' : stop.type === 'drop' ? '#fef2f2' : '#ecfdf5',
                          color: stop.type === 'food' ? '#c2410c' : stop.type === 'drop' ? '#b91c1c' : '#047857',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          padding: '4px 8px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <option value="pickup">🟢 Pickup Point</option>
                        <option value="drop">🔴 Drop Point</option>
                        <option value="food">☕ Food Rest Stop</option>
                        <option value="toll">🛣️ Toll Bypass</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveStop(idx)}
                      style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#dc2626', cursor: 'pointer', padding: '5px 8px', fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Trash2 size={13} />
                      <span>Remove</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Halt / Pickup / Drop Point Name"
                    value={stop.stopName}
                    onChange={(e) => handleStopChange(idx, 'stopName', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#0f172a',
                      boxSizing: 'border-box',
                      marginBottom: '10px',
                    }}
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: '#64748b', fontWeight: 700, marginBottom: '3px' }}>
                        KM FROM ORIGIN
                      </label>
                      <input
                        type="number"
                        value={stop.km}
                        onChange={(e) => handleStopChange(idx, 'km', e.target.value)}
                        style={{ width: '100%', padding: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12.5px', fontWeight: 700, boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: '#64748b', fontWeight: 700, marginBottom: '3px' }}>
                        HALT (MINS)
                      </label>
                      <input
                        type="number"
                        value={stop.haltMins}
                        onChange={(e) => handleStopChange(idx, 'haltMins', e.target.value)}
                        style={{ width: '100%', padding: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12.5px', fontWeight: 700, boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: '#059669', fontWeight: 700, marginBottom: '3px' }}>
                        STAGE FARE (₹)
                      </label>
                      <input
                        type="number"
                        value={stop.fare}
                        onChange={(e) => handleStopChange(idx, 'fare', e.target.value)}
                        style={{ width: '100%', padding: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12.5px', fontWeight: 800, color: '#047857', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setActiveTab('create')}
              style={{
                flex: 1,
                background: '#ffffff',
                border: '1.5px solid #cbd5e1',
                color: '#334155',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Back to Route Setup
            </button>
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={loading}
              style={{
                flex: 1,
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                border: 'none',
                color: '#ffffff',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Save size={15} />
              <span>{loading ? 'Saving...' : 'Save Route & Halts'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* MODE 2: SMART ROUTE BUILDER & CREATOR FORM                          */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {activeTab === 'create' && (
        <>
          {/* Quick Preset Corridors */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#475569',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
            }}>
              <Zap size={14} color="#f59e0b" fill="#f59e0b" />
              <span>1-Tap Corridor Presets</span>
            </div>

            <div style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '4px',
              scrollbarWidth: 'none',
            }}>
              {CORRIDOR_PRESETS.map((p, idx) => {
                const isMatch = routeName === p.name;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPreset(p)}
                    style={{
                      background: isMatch ? '#fffbeb' : '#ffffff',
                      border: isMatch ? '1.5px solid #f59e0b' : '1px solid #e2e8f0',
                      color: isMatch ? '#92400e' : '#334155',
                      padding: '7px 12px',
                      borderRadius: '12px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span>{p.sourceCity} ⇄ {p.destinationCity}</span>
                    <span style={{
                      background: isMatch ? '#fde68a' : '#f1f5f9',
                      color: isMatch ? '#78350f' : '#64748b',
                      padding: '1px 6px',
                      borderRadius: '6px',
                      fontSize: '10px',
                      fontWeight: 700,
                    }}>
                      ₹{p.baseFare}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Route Preview Flow Banner */}
          <div style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
            color: '#ffffff',
            borderRadius: '18px',
            padding: '16px',
            marginBottom: '16px',
            boxShadow: '0 8px 24px -4px rgba(15, 23, 42, 0.25)',
            border: '1px solid #334155',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                color: '#a5b4fc',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}>
                <Milestone size={14} color="#818cf8" />
                <span>Active Corridor Preview</span>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                padding: '3px 9px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#fef08a',
              }}>
                ₹{baseFare} Base Sleeper
              </div>
            </div>

            {/* Nodes */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#10b981',
                    boxShadow: '0 0 8px #10b981',
                    flexShrink: 0,
                  }} />
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {sourceCity || 'Origin'}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', paddingLeft: '15px' }}>
                  {sourceTerminal || 'Terminal'} • <strong style={{ color: '#34d399' }}>{departureTime}</strong>
                </div>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 8px',
                flexShrink: 0,
              }}>
                <div style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#cbd5e1',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  marginBottom: '4px',
                  whiteSpace: 'nowrap',
                }}>
                  {calculateDuration()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#818cf8' }}>
                  <div style={{ width: '22px', height: '2px', background: 'rgba(255, 255, 255, 0.2)' }} />
                  <Bus size={14} color="#818cf8" />
                  <div style={{ width: '22px', height: '2px', background: 'rgba(255, 255, 255, 0.2)' }} />
                </div>
                <div style={{ fontSize: '9.5px', color: '#94a3b8', marginTop: '3px' }}>
                  {intermediateStops.length} Waypoints
                </div>
              </div>

              <div style={{ minWidth: 0, flex: 1, textAlign: 'right' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {destinationCity || 'Destination'}
                  </span>
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#ef4444',
                    boxShadow: '0 0 8px #ef4444',
                    flexShrink: 0,
                  }} />
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', paddingRight: '15px' }}>
                  {destinationTerminal || 'Stand'} • <strong style={{ color: '#f87171' }}>{arrivalTime}</strong>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Card 1: Corridor Definition */}
            <div style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '18px',
              marginBottom: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
                borderBottom: '1px solid #f1f5f9',
                paddingBottom: '10px',
              }}>
                <Compass size={18} color="#f59e0b" />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  Corridor Definition
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Route Display Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bhopal - Indore Direct Overnight"
                      value={routeName}
                      onChange={(e) => setRouteName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#0f172a',
                        boxSizing: 'border-box',
                      }}
                    />
                    <Navigation size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#4338ca', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Assigned Coach / Bus
                  </label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={selectedBusId}
                      onChange={(e) => handleSelectRouteCoach(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#0f172a',
                        boxSizing: 'border-box',
                        cursor: 'pointer',
                      }}
                    >
                      {fleetBuses.map((bus) => (
                        <option key={bus._id} value={bus._id}>
                          {bus.busName} ({bus.chassisNumber || bus.registrationNumber || 'Fleet Coach'})
                        </option>
                      ))}
                    </select>
                    <Bus size={16} color="#4f46e5" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  </div>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '12px',
              }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#059669', textTransform: 'uppercase', marginBottom: '6px' }}>
                    🟢 Source City
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      required
                      placeholder="Source City"
                      value={sourceCity}
                      onChange={(e) => setSourceCity(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#0f172a',
                        boxSizing: 'border-box',
                      }}
                    />
                    <MapPin size={16} color="#10b981" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#059669', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Origin Terminal / Stand
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ISBT Terminal"
                    value={sourceTerminal}
                    onChange={(e) => setSourceTerminal(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0f172a',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', marginBottom: '6px' }}>
                    🔴 Destination City
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      required
                      placeholder="Destination City"
                      value={destinationCity}
                      onChange={(e) => setDestinationCity(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#0f172a',
                        boxSizing: 'border-box',
                      }}
                    />
                    <MapPin size={16} color="#ef4444" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Destination Terminal / Stand
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vijay Nagar Bus Port"
                    value={destinationTerminal}
                    onChange={(e) => setDestinationTerminal(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0f172a',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Schedule & Fare */}
            <div style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '18px',
              marginBottom: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
                borderBottom: '1px solid #f1f5f9',
                paddingBottom: '10px',
              }}>
                <Clock size={18} color="#0284c7" />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  Schedule & Base Sleeper Fare
                </h3>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '12px',
              }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Departure Time
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="time"
                      required
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#0f172a',
                        fontFamily: 'monospace',
                        boxSizing: 'border-box',
                      }}
                    />
                    <Clock size={16} color="#0284c7" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Estimated Arrival
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="time"
                      required
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#0f172a',
                        fontFamily: 'monospace',
                        boxSizing: 'border-box',
                      }}
                    />
                    <Clock size={16} color="#8b5cf6" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Base Sleeper / Seat Fare (₹)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={baseFare}
                      onChange={(e) => setBaseFare(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: '#047857',
                        boxSizing: 'border-box',
                      }}
                    />
                    <IndianRupee size={16} color="#10b981" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '6px' }}>
                    {[10, 50, 100, 300, 500].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setBaseFare(amt)}
                        style={{
                          padding: '3px 7px',
                          borderRadius: '99px',
                          border: Number(baseFare) === amt ? '1.5px solid #059669' : '1px solid #cbd5e1',
                          backgroundColor: Number(baseFare) === amt ? '#059669' : '#ffffff',
                          color: Number(baseFare) === amt ? '#ffffff' : '#334155',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        ₹{amt}
                      </button>
                    ))}
                    {intermediateStops.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const amt = Math.max(1, Number(baseFare) || 50);
                          setIntermediateStops((prev) => prev.map((s) => ({ ...s, fare: amt })));
                          showToast(`Applied ₹${amt} to all ${intermediateStops.length} halts!`);
                        }}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '99px',
                          border: '1px solid #f59e0b',
                          backgroundColor: '#fffbeb',
                          color: '#92400e',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Apply ₹{baseFare || 50} to All Halts
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Total Distance (km)
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#0f172a',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Rate / KM (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={pricePerKm}
                    onChange={(e) => setPricePerKm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#0f172a',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Card 2B: Full Route Schedule, Operating Days & Approval Settings */}
            <div style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '18px',
              marginBottom: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
                borderBottom: '1px solid #f1f5f9',
                paddingBottom: '10px',
                gap: '8px',
                flexWrap: 'wrap',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <SlidersHorizontal size={18} color="#4f46e5" />
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                    Operating Days, Rounds & Booking Rules
                  </h3>
                </div>
                <select
                  value={scheduleType}
                  onChange={(e) => setScheduleType(e.target.value)}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '4px 8px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#334155',
                  }}
                >
                  <option value="daily">Daily Service</option>
                  <option value="specific-days">Specific Days</option>
                  <option value="on-demand">On-Demand Charter</option>
                </select>
              </div>

              {/* Operating Days */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Calendar size={13} color="#4f46e5" />
                    <span>Active Days</span>
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[
                      { id: 'daily', label: 'Daily' },
                      { id: 'weekdays', label: 'Weekdays' },
                      { id: 'weekends', label: 'Weekends' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyDaysPreset(p.id)}
                        style={{
                          background: '#f1f5f9',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          padding: '2px 8px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
                  {DAYS_OF_WEEK.map((day) => {
                    const active = operatingDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        style={{
                          padding: '8px 2px',
                          borderRadius: '10px',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          border: active ? '1.5px solid #4f46e5' : '1px solid #cbd5e1',
                          background: active ? '#4f46e5' : '#f8fafc',
                          color: active ? '#ffffff' : '#64748b',
                          cursor: 'pointer',
                        }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Round Departures */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                    Daily Trip Rounds ({rounds.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddRound}
                    style={{
                      background: '#eef2ff',
                      border: '1px solid #c7d2fe',
                      color: '#4338ca',
                      borderRadius: '8px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Plus size={12} />
                    <span>Add Round</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {rounds.map((r, rIdx) => (
                    <div key={rIdx} style={{ display: 'grid', gridTemplateColumns: '1fr 120px auto', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Trip label (e.g. Night Express)"
                        value={r.roundLabel}
                        onChange={(e) => handleUpdateRound(rIdx, 'roundLabel', e.target.value)}
                        style={{
                          padding: '8px 10px',
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          color: '#0f172a',
                        }}
                      />
                      <input
                        type="time"
                        value={r.startTime}
                        onChange={(e) => handleUpdateRound(rIdx, 'startTime', e.target.value)}
                        style={{
                          padding: '8px 8px',
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          fontFamily: 'monospace',
                          color: '#0f172a',
                        }}
                      />
                      {rounds.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRound(rIdx)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Approval & Auto-Return Toggles */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  cursor: 'pointer',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={16} color={requiresManualApproval ? '#d97706' : '#10b981'} />
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0f172a' }}>
                        {requiresManualApproval ? 'Manual Owner Approval Required' : 'Instant Auto-Confirm Bookings'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        {requiresManualApproval ? 'Approve passenger seat requests manually' : 'Seats confirm immediately on checkout'}
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={requiresManualApproval}
                    onChange={(e) => setRequiresManualApproval(e.target.checked)}
                    style={{ width: '16px', height: '16px', accentColor: '#4f46e5' }}
                  />
                </label>

                {!editingRouteId && (
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    cursor: 'pointer',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ArrowLeftRight size={16} color="#d97706" />
                      <div>
                        <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#92400e' }}>
                          Auto-Create Return Corridor
                        </div>
                        <div style={{ fontSize: '11px', color: '#b45309' }}>
                          Also save {destinationCity || 'Destination'} ➔ {sourceCity || 'Origin'}
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoGenerateReturn}
                      onChange={(e) => setAutoGenerateReturn(e.target.checked)}
                      style={{ width: '16px', height: '16px', accentColor: '#d97706' }}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Card 2C: Coach Layout, AC/Non-AC & Selective Seat/Berth Pricing (2+1, 1+1, 2+2, 2+3, Sleeper) */}
            <div style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '14px',
              marginBottom: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
            }}>
              <div style={{ marginBottom: '10px' }}>
                <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a' }}>
                  Coach Seat Layout & Selective Fare Chart
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                  Set AC / Non-AC, 2+1 / 1+1 / 2+2 / 2+3 / Sleeper, separate Upper & Lower rates, or tap any seat to set its price.
                </div>
              </div>
              <BusLayoutPricePainter
                layoutPreset={routeCoachLayout.layoutPreset}
                totalSeats={routeCoachLayout.totalSeats}
                lowerFare={routeCoachLayout.lowerFare}
                upperFare={routeCoachLayout.upperFare}
                seatConfiguration={routeCoachLayout.seatConfiguration}
                acType={routeCoachLayout.acType}
                busName={(fleetBuses.find((b) => String(b._id) === String(selectedBusId)) || {}).busName || routeName || 'Route Coach'}
                onChange={(patch) => {
                  setRouteCoachLayout((prev) => ({ ...prev, ...patch }));
                  if (patch.lowerFare !== undefined && Number(patch.lowerFare) >= 1) {
                    setBaseFare(Number(patch.lowerFare));
                  }
                }}
              />
            </div>

            {/* Card 3: Intermediate Waypoints & Food Plazas */}
            <div style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '14px',
              marginBottom: '20px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
              boxSizing: 'border-box',
              width: '100%',
              overflow: 'hidden',
            }}>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginBottom: '14px',
                borderBottom: '1px solid #f1f5f9',
                paddingBottom: '12px',
              }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <Coffee size={18} color="#ea580c" />
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      Intermediate Halts & Food Plazas
                    </h3>
                    <span style={{
                      background: '#fff7ed',
                      color: '#c2410c',
                      border: '1px solid #fed7aa',
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '1px 8px',
                      borderRadius: '10px',
                    }}>
                      {intermediateStops.length} Stops
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '3px', marginBottom: 0 }}>
                    Configure highway food plazas, pickup points, and halt timings — zero horizontal cut-off.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setActiveTab('halts')}
                    style={{
                      background: '#eef2ff',
                      border: '1px solid #c7d2fe',
                      color: '#4338ca',
                      borderRadius: '10px',
                      padding: '7px 10px',
                      fontSize: '11px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Expand Halts View
                  </button>
                  {intermediateStops.length > 1 && (
                    <button
                      type="button"
                      onClick={handleSortStopsByKm}
                      style={{
                        background: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        color: '#334155',
                        borderRadius: '10px',
                        padding: '7px 10px',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Sort KM
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleAddFoodPlazaStop}
                    style={{
                      background: '#ffedd5',
                      border: '1px solid #fdba74',
                      color: '#c2410c',
                      borderRadius: '10px',
                      padding: '7px 10px',
                      fontSize: '11px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Coffee size={13} />
                    <span>+ Food Plaza</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddStop}
                    style={{
                      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.14) 0%, rgba(217, 119, 6, 0.22) 100%)',
                      border: '1px solid rgba(245, 158, 11, 0.5)',
                      color: '#92400e',
                      borderRadius: '10px',
                      padding: '7px 11px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Plus size={14} />
                    <span>Add Stop</span>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {intermediateStops.map((stop, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '12px',
                      transition: 'border-color 0.2s',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '6px',
                      marginBottom: '8px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', minWidth: 0, flex: 1 }}>
                        <span style={{
                          background: '#e0e7ff',
                          color: '#4338ca',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: '6px',
                        }}>
                          Stage #{idx + 1}
                        </span>

                        <select
                          value={stop.type || 'pickup'}
                          onChange={(e) => handleStopChange(idx, 'type', e.target.value)}
                          style={{
                            background: stop.type === 'food' ? '#ffedd5' : '#f1f5f9',
                            color: stop.type === 'food' ? '#c2410c' : '#475569',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            padding: '2px 6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <option value="pickup">Passenger Pickup</option>
                          <option value="drop">Passenger Drop</option>
                          <option value="food">☕ Highway Food Rest Stop</option>
                          <option value="toll">Toll Bypass</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveStop(idx)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                        title="Delete stop"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div style={{ marginBottom: '8px' }}>
                      <input
                        type="text"
                        placeholder="Stop Name (e.g. Mandideep Toll Bypass, Sihora Dhaba)"
                        value={stop.stopName}
                        onChange={(e) => handleStopChange(idx, 'stopName', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          background: '#ffffff',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 600,
                          color: '#0f172a',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '8px',
                    }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '10px', color: '#64748b', fontWeight: 600, marginBottom: '2px' }}>
                          KM FROM ORIGIN
                        </label>
                        <input
                          type="number"
                          placeholder="e.g. 25"
                          value={stop.km}
                          onChange={(e) => handleStopChange(idx, 'km', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px 8px',
                            background: '#ffffff',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#334155',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '10px', color: '#64748b', fontWeight: 600, marginBottom: '2px' }}>
                          HALT DURATION
                        </label>
                        <input
                          type="number"
                          placeholder="Mins (e.g. 10)"
                          value={stop.haltMins}
                          onChange={(e) => handleStopChange(idx, 'haltMins', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px 8px',
                            background: '#ffffff',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#334155',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '10px', color: '#059669', fontWeight: 700, marginBottom: '2px' }}>
                          STAGE FARE (₹)
                        </label>
                        <input
                          type="number"
                          placeholder="₹"
                          value={stop.fare}
                          onChange={(e) => handleStopChange(idx, 'fare', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px 8px',
                            background: '#ffffff',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#047857',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    </div>
                    {stop.type === 'food' && (
                      <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #fed7aa', display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' }}>
                        <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#c2410c' }}>Plaza Tag:</span>
                        {['Pure Veg & Restrooms', 'Jain Food & Tea', '24x7 Highway Dhaba'].map((tag) => {
                          const active = (stop.foodFacility || 'Pure Veg & Restrooms') === tag;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleStopChange(idx, 'foodFacility', tag)}
                              style={{
                                borderRadius: '6px',
                                padding: '3px 7px',
                                fontSize: '10px',
                                fontWeight: 700,
                                border: active ? '1px solid #ea580c' : '1px solid #cbd5e1',
                                backgroundColor: active ? '#ffedd5' : '#ffffff',
                                color: active ? '#9a3412' : '#475569',
                                cursor: 'pointer',
                              }}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Save Action Bar */}
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '14px 16px',
              marginBottom: '12px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
              border: '1.5px solid #cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12.5px',
                color: '#475569',
                flexWrap: 'wrap',
                gap: '4px',
              }}>
                <span>Ready: <strong>{sourceCity || 'Origin'} → {destinationCity || 'Destination'}</strong></span>
                <span style={{ fontWeight: 700, color: '#047857' }}>
                  ₹{baseFare} • {distanceKm} km • {intermediateStops.length} Stages
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {editingRouteId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRouteId(null);
                      setActiveTab('list');
                    }}
                    style={{
                      background: '#f1f5f9',
                      color: '#334155',
                      border: '1px solid #cbd5e1',
                      padding: '13px 16px',
                      borderRadius: '12px',
                      fontWeight: 700,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '13px 20px',
                    borderRadius: '12px',
                    fontWeight: 800,
                    fontSize: '14px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  <Save size={17} />
                  <span>
                    {loading
                      ? 'Saving Route Settings...'
                      : editingRouteId
                        ? 'Save Route Settings'
                        : 'Save & Publish Smart Route'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* DELETE ROUTE CONFIRMATION MODAL                                    */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {routeToDelete && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '16px',
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '420px',
            padding: '22px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
            border: '1px solid #fee2e2',
            textAlign: 'center',
          }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}>
              <AlertTriangle size={28} color="#dc2626" />
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
              Delete Fleet Corridor?
            </h3>

            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.45, margin: '0 0 18px 0' }}>
              Are you sure you want to permanently delete <strong>"{routeToDelete.name}"</strong>? This corridor will be removed from fleet schedules and booking search engines.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setRouteToDelete(null)}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  color: '#334155',
                  borderRadius: '12px',
                  padding: '11px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '12px',
                  padding: '11px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.35)',
                }}
              >
                <Trash2 size={15} />
                <span>Yes, Delete Route</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartRouteBuilderScreen;
