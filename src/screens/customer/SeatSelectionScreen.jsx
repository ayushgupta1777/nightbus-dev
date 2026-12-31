// ==================== src/screens/customer/SeatSelectionScreen.jsx (EXACT MOBILE REPLICA) ====================
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectSeats } from '../../store/slices/bookingSlice';
import { loadFlowDraft, saveFlowDraft } from '../../utils/draftFlowStore';
import { getBusDetails, getBookedSeats } from '../../services/journeyService';
import LuxuryCoachSeatMap, { buildCoachSeats } from '../../components/LuxuryCoachSeatMap';
import {
  findMatchingOwnerBus,
  loadCachedSelectedBus,
  loadFleetRoutes,
  cacheSelectedBus,
  getLocalBookedSeatsForBus,
} from '../../utils/fleetSyncStore';
import { 
  ArrowLeft, 
  Compass, 
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const SeatSelectionScreen = () => {
  const { busId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const from = searchParams.get('from') || 'Bhopal';
  const to = searchParams.get('to') || 'Indore';
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

  const reduxSelectedBus = useSelector((state) => state.journey.selectedBus);
  const [liveBusData, setLiveBusData] = useState(null);

  const selectedBus = React.useMemo(() => {
    const base = reduxSelectedBus || loadCachedSelectedBus(busId) || {
      _id: busId,
      operatorName: 'Night Bus Royal Star',
      busType: 'AC Sleeper 2+1',
      fare: 899,
    };
    const localMatch = findMatchingOwnerBus({ busId, ...base });
    const routeMatch = loadFleetRoutes().find(
      (r) => (base.routeId && String(r._id) === String(base.routeId)) || (busId && String(r._id) === String(busId))
    );
    const merged = { ...base, ...(liveBusData || {}), ...(localMatch || {}) };
    if (localMatch) {
      const localTs = Date.parse(localMatch.updatedAt || '') || 0;
      const routeTs = Date.parse(routeMatch?.updatedAt || '') || 0;
      if (routeMatch && routeTs > localTs && Number(routeMatch.baseFare) > 0) {
        const rf = Number(routeMatch.baseFare);
        merged.fare = rf;
        merged.lowerFare = rf;
        merged.upperFare = rf;
        if (Array.isArray(merged.seatConfiguration)) {
          merged.seatConfiguration = merged.seatConfiguration.map((s) => ({ ...s, price: rf }));
        }
      } else if (Number(localMatch.lowerFare ?? localMatch.fare) > 0) {
        merged.fare = Number(localMatch.lowerFare ?? localMatch.fare);
      }
    } else if (routeMatch && Number(routeMatch.baseFare) > 0) {
      const rf = Number(routeMatch.baseFare);
      merged.fare = rf;
      merged.lowerFare = rf;
      merged.upperFare = rf;
    }
    return merged;
  }, [busId, reduxSelectedBus, liveBusData]);

  useEffect(() => {
    if (!busId || !/^[0-9a-fA-F]{24}$/.test(String(busId))) return;
    getBusDetails(busId)
      .then((res) => {
        const remoteBus = res?.bus || res?.data?.bus;
        if (remoteBus) {
          setLiveBusData(remoteBus);
          cacheSelectedBus(busId, remoteBus);
        }
      })
      .catch(() => {});
  }, [busId]);

  const pickupPoint = searchParams.get('pickup') || selectedBus?.pickupPoint || '';
  const dropPoint = searchParams.get('drop') || selectedBus?.dropPoint || '';

  const seatDraftKey = `seats_${busId || 'default'}`;
  const savedSeatDraft = React.useMemo(() => loadFlowDraft(seatDraftKey, null), [seatDraftKey]);
  const [activeDeck, setActiveDeck] = useState(savedSeatDraft?.activeDeck || 'lower');
  const [selectedSeatList, setSelectedSeatList] = useState(
    Array.isArray(savedSeatDraft?.selectedSeatList) ? savedSeatDraft.selectedSeatList : []
  );

  useEffect(() => {
    saveFlowDraft(seatDraftKey, { activeDeck, selectedSeatList });
  }, [seatDraftKey, activeDeck, selectedSeatList]);
  const [remoteBookedSeats, setRemoteBookedSeats] = useState([]);
  const baseDemoBooked = [
    'L2', 'L5', 'L8', 'L11', 'L14', 'L17',
    'U1', 'U4', 'U7', 'U10', 'U15', 'U19',
  ];
  const localBookedSeats = getLocalBookedSeatsForBus(selectedBus, date).map((s) => s.number);
  const bookedSeatNumbers = Array.from(new Set([...baseDemoBooked, ...localBookedSeats, ...remoteBookedSeats]));

  useEffect(() => {
    const rId = selectedBus?.routeId;
    const bId = selectedBus?.busId || selectedBus?._id;
    if (!/^[0-9a-fA-F]{24}$/.test(String(rId || '')) || !/^[0-9a-fA-F]{24}$/.test(String(bId || ''))) return;
    getBookedSeats({ routeId: rId, busId: bId, travelDate: date })
      .then((res) => {
        const list = Array.isArray(res?.seatLabels) && res.seatLabels.length > 0
          ? res.seatLabels
          : (Array.isArray(res?.bookedSeats) ? res.bookedSeats : []);
        if (list.length > 0) {
          setRemoteBookedSeats(list.map(String));
        }
      })
      .catch(() => {});
  }, [selectedBus?.routeId, selectedBus?.busId, selectedBus?._id, date]);

  const builtCoach = buildCoachSeats({
    totalSeats: Number(selectedBus.totalSeats) || 40,
    baseFare: Number(selectedBus.fare) > 0 ? Number(selectedBus.fare) : 899,
    lowerFare: Number(selectedBus.lowerFare) > 0 ? Number(selectedBus.lowerFare) : null,
    upperFare: Number(selectedBus.upperFare) > 0 ? Number(selectedBus.upperFare) : null,
    busType: selectedBus.busType || 'Multi-Axle Volvo Sleeper 2+1',
    layoutPreset: selectedBus.layoutPreset || '',
    seatConfiguration: selectedBus.seatConfiguration || null,
    bookedSet: new Set(bookedSeatNumbers),
  });
  const lowerDeckSeats = builtCoach.lower;
  const upperDeckSeats = builtCoach.upper;

  const handleSeatClick = (seat) => {
    if (bookedSeatNumbers.includes(seat.number)) return;

    const isSelected = selectedSeatList.some((s) => s.number === seat.number);
    if (isSelected) {
      setSelectedSeatList(selectedSeatList.filter((s) => s.number !== seat.number));
    } else {
      if (selectedSeatList.length >= 6) {
        alert('Maximum 6 berths can be selected per booking.');
        return;
      }
      setSelectedSeatList([...selectedSeatList, seat]);
    }
  };

  const totalPrice = selectedSeatList.reduce((sum, s) => sum + s.price, 0);

  const handleProceed = () => {
    if (selectedSeatList.length === 0) {
      alert('Please select at least 1 berth to proceed.');
      return;
    }

    dispatch(selectSeats(selectedSeatList));
    navigate(`/passengers?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&seats=${selectedSeatList.map((s) => s.number).join(',')}&pickup=${encodeURIComponent(pickupPoint)}&drop=${encodeURIComponent(dropPoint)}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', background: '#f8fafc' }}>
      {/* ─── Top Native Header ────────────────────────────────────────────── */}
      <div style={{
        background: '#ffffff',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 80,
      }}>
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Go Back"
          style={{
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '10px',
            width: '38px',
            height: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={20} color="#0f172a" />
        </button>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', display: 'block' }}>
            Select Sleeper Berth
          </span>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            {selectedBus.operatorName || 'Night Bus'} • {from} ➔ {to}
          </span>
        </div>
        <div style={{ width: '22px' }} />
      </div>

      <div style={{ padding: '14px 16px 150px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Bus & Operator Transparency Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '14px',
          padding: '12px 14px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>{selectedBus.operatorName || 'Night Bus Royal Star'}</span>
              <span style={{ fontSize: '10px', background: '#ecfdf5', color: '#059669', padding: '1px 6px', borderRadius: '6px', fontWeight: 700 }}>
                ✓ Verified
              </span>
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              {selectedBus.busType || 'AC Sleeper (2+1)'} • Coach #{selectedBus.busNumber || 'MP-04-NB-1122'}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>Base Fare</span>
            <span style={{ fontSize: '16px', fontWeight: 800, color: '#10b981' }}>₹{selectedBus.fare || 899}</span>
          </div>
        </div>

        {/* Top-Class 40-Berth Coach Layout */}
        <LuxuryCoachSeatMap
          lowerSeats={lowerDeckSeats}
          upperSeats={upperDeckSeats}
          activeDeck={activeDeck}
          onDeckChange={setActiveDeck}
          selectedNumbers={selectedSeatList.map((s) => s.number)}
          onSeatTap={handleSeatClick}
          isSeaterOnly={builtCoach.isSeaterOnly}
          layoutPreset={builtCoach.layoutPreset}
          coachTitle={`${selectedBus.operatorName || 'Night Bus Royal Star'} • ${lowerDeckSeats.length + upperDeckSeats.length} ${builtCoach.isSeaterOnly ? 'Seats' : 'Berths/Seats'}`}
        />
      </div>

      {/* ─── Sticky Bottom Checkout Bar ──────────────────────────────────── */}
      {selectedSeatList.length > 0 && (
        <div style={{
          position: 'absolute',
          bottom: '64px',
          left: 0,
          right: 0,
          background: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '12px 16px',
          boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 95,
        }}>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
              Berths: <strong style={{ color: '#6366f1' }}>{selectedSeatList.map((s) => s.number).join(', ')}</strong> ({selectedSeatList.length})
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>
              ₹{totalPrice}
            </div>
          </div>

          <button
            onClick={handleProceed}
            style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
            }}
          >
            <span>Continue</span>
            <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

export default SeatSelectionScreen;
