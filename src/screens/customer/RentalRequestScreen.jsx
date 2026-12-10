// ==================== src/screens/customer/RentalRequestScreen.jsx ====================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  Bus, 
  MapPin, 
  Calendar, 
  Users, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Snowflake,
  Luggage,
  IndianRupee
} from 'lucide-react';

const COACH_OPTIONS_BY_AC = {
  AC: ['AC Sleeper (2+1)', 'AC Semi-Sleeper / Seater', 'AC Volvo Multi-Axle', 'AC Mini Luxury Coach'],
  'Non-AC': ['Non-AC Sleeper (2+1)', 'Non-AC Push-Back Seater', 'Non-AC Express Bus', 'Non-AC Mini Bus'],
};

const LUGGAGE_TYPE_OPTIONS = [
  'Suitcases & Trolley Bags (Belly Boot)',
  'Wedding Trunks & Heavy Boxes (Roof + Boot)',
  'Pilgrimage Bags & Ration Supplies',
  'Corporate / Event Equipment',
  'Light Handbags / Backpacks Only',
];

const RentalRequestScreen = () => {
  const navigate = useNavigate();

  const [purpose, setPurpose] = useState('Wedding / Family Function');
  const [source, setSource] = useState('Bhopal');
  const [destination, setDestination] = useState('Pachmarhi Hill Station');
  const [departureDate, setDepartureDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  );
  const [requiredSeats, setRequiredSeats] = useState(40);
  const [acPreference, setAcPreference] = useState('AC'); // 'AC' | 'Non-AC'
  const [busType, setBusType] = useState(COACH_OPTIONS_BY_AC.AC[0]);
  const [luggageNeed, setLuggageNeed] = useState('With Luggage'); // 'With Luggage' | 'No Extra Luggage'
  const [luggageType, setLuggageType] = useState(LUGGAGE_TYPE_OPTIONS[0]);
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [budgetError, setBudgetError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleAcSelect = (mode) => {
    setAcPreference(mode);
    setBusType(COACH_OPTIONS_BY_AC[mode][0]);
  };

  const handleLuggageNeedSelect = (mode) => {
    setLuggageNeed(mode);
    if (mode === 'No Extra Luggage') {
      setLuggageType('Light Handbags / Backpacks Only');
    } else if (luggageType === 'Light Handbags / Backpacks Only') {
      setLuggageType(LUGGAGE_TYPE_OPTIONS[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const minVal = minBudget.trim() ? Number(minBudget.replace(/[^\d.]/g, '')) : null;
    const maxVal = maxBudget.trim() ? Number(maxBudget.replace(/[^\d.]/g, '')) : null;
    if (minVal !== null && maxVal !== null && !Number.isNaN(minVal) && !Number.isNaN(maxVal) && minVal > maxVal) {
      setBudgetError('Minimum budget cannot exceed maximum budget.');
      return;
    }
    setBudgetError('');

    try {
      const existingRaw = localStorage.getItem('nightbus_customer_rental_requests');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const newReq = {
        id: `RENT-${Date.now().toString().slice(-6)}`,
        purpose,
        source: source.trim(),
        destination: destination.trim(),
        departureDate,
        returnDate,
        requiredSeats,
        acPreference,
        busType,
        luggageNeed,
        luggageType,
        minBudget: minBudget.trim(),
        maxBudget: maxBudget.trim(),
        createdAt: new Date().toISOString(),
      };
      const updated = Array.isArray(existing) ? [newReq, ...existing] : [newReq];
      localStorage.setItem('nightbus_customer_rental_requests', JSON.stringify(updated));
    } catch {}

    setSubmitted(true);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h1 style={{ fontSize: '1.45rem' }}>Full Bus Charter & Rental</h1>
          <span className="badge badge-indigo">Direct Bidding</span>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Rent entire buses directly from verified fleet owners for weddings, family tours, and corporate events.
        </p>
      </div>

      {submitted ? (
        <div className="glass-panel animate-fade-in" style={{ padding: '32px 24px', textAlign: 'center' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
          }}>
            <CheckCircle2 size={32} color="#10b981" />
          </div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Charter Request Broadcasted!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '18px' }}>
            Verified bus owners operating in the {source} - {destination} corridor have received your request and will submit their lowest quotes shortly.
          </p>

          <div style={{
            textAlign: 'left',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '14px 16px',
            marginBottom: '22px',
            fontSize: '0.85rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '10px',
          }}>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Coach Preference</div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>{acPreference} • {busType}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Luggage Requirement</div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>{luggageNeed} ({luggageType})</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>Target Budget Range</div>
              <div style={{ fontWeight: 800, color: '#059669' }}>
                {minBudget || maxBudget
                  ? `₹${minBudget || 'Any'} – ₹${maxBudget || 'Open'}`
                  : 'Open for Owner Quotes'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setSubmitted(false)} className="btn btn-outline">
              Edit / New Request
            </button>
            <button onClick={() => navigate('/')} className="btn btn-primary">
              Back to Home
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '24px' }}>
          {/* Trip Purpose */}
          <div className="form-group">
            <label className="form-label">Rental Event / Purpose</label>
            <select
              className="form-input"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            >
              <option value="Wedding / Family Function">Wedding / Family Function</option>
              <option value="Pilgrimage & Religious Tour">Pilgrimage & Religious Tour</option>
              <option value="Corporate Retreat / Event">Corporate Retreat / Event</option>
              <option value="College / School Educational Tour">College / School Educational Tour</option>
              <option value="Private Group Holiday">Private Group Holiday</option>
            </select>
          </div>

          {/* AC vs Non-AC Selective Option Box + Bus Coach Type */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '16px',
          }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Snowflake size={15} color="#4f46e5" />
              <span>Coach Cooling Type (Select AC or Non-AC)</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {[
                { key: 'AC', title: 'AC Coach Request', sub: 'Climate Controlled Comfort' },
                { key: 'Non-AC', title: 'Non-AC Coach Request', sub: 'Budget Friendly Ventilated' },
              ].map((opt) => {
                const active = acPreference === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleAcSelect(opt.key)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      border: active ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                      background: active ? '#eef2ff' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 800, color: active ? '#3730a3' : '#0f172a' }}>
                      {active ? '✓ ' : ''}{opt.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Select Bus Coach Category ({acPreference})</label>
              <select
                className="form-input"
                value={busType}
                onChange={(e) => setBusType(e.target.value)}
              >
                {COACH_OPTIONS_BY_AC[acPreference].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '16px',
          }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Pickup City</label>
              <input
                type="text"
                required
                className="form-input"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Destination City</label>
              <input
                type="text"
                required
                className="form-input"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '16px',
          }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Departure Date</label>
              <input
                type="date"
                required
                className="form-input"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Return Date</label>
              <input
                type="date"
                required
                className="form-input"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Passenger Capacity</label>
              <select
                className="form-input"
                value={requiredSeats}
                onChange={(e) => setRequiredSeats(Number(e.target.value))}
              >
                <option value={30}>30 Seater Mini Luxury</option>
                <option value={36}>36 Berth Sleeper (2+1)</option>
                <option value={40}>40 Berth Multi-Axle</option>
                <option value={50}>50 Seater Push-Back Coach</option>
              </select>
            </div>
          </div>

          {/* Luggage Selective Requirement & Type of Luggage */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '16px',
          }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Luggage size={15} color="#059669" />
              <span>Luggage & Type of Luggage (Selective Options)</span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              {[
                { key: 'With Luggage', sub: 'Dedicated Belly / Roof Carrier' },
                { key: 'No Extra Luggage', sub: 'Light Cabin Handbags Only' },
              ].map((opt) => {
                const active = luggageNeed === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleLuggageNeedSelect(opt.key)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      border: active ? '2px solid #059669' : '1px solid #cbd5e1',
                      background: active ? '#ecfdf5' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 800, color: active ? '#065f46' : '#0f172a' }}>
                      {active ? '✓ ' : ''}{opt.key}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Select Type of Luggage</label>
              <select
                className="form-input"
                value={luggageType}
                onChange={(e) => setLuggageType(e.target.value)}
              >
                {LUGGAGE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Blank Minimum Budget & Maximum Budget Manual Input Boxes */}
          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '16px',
          }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', color: '#92400e' }}>
              <IndianRupee size={15} color="#d97706" />
              <span>Your Budget Range (Enter Manually)</span>
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Minimum Budget (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  placeholder="Enter min budget (e.g. 25000)"
                  value={minBudget}
                  onChange={(e) => {
                    setMinBudget(e.target.value);
                    if (budgetError) setBudgetError('');
                  }}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Maximum Budget (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-input"
                  placeholder="Enter max budget (e.g. 45000)"
                  value={maxBudget}
                  onChange={(e) => {
                    setMaxBudget(e.target.value);
                    if (budgetError) setBudgetError('');
                  }}
                />
              </div>
            </div>
            {budgetError && (
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', marginTop: '8px' }}>
                {budgetError}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <Sparkles size={18} />
            <span>Request Owner Quotations</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default RentalRequestScreen;
