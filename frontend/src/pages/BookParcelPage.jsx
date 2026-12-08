import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    apiFetch('/hubs')
      .then((r) => setHubs(r.data.filter((h) => h.isOperational)))
      .catch(() => setError('Unable to load hubs.'))
      .finally(() => setHubsLoading(false));
  }, []);

  // Derived during render (NOT stored in state)
  const w = parseFloat(weightKg);
  const estimate = Number.isFinite(w) && w > 0
    ? Math.round((50 + 20 * w) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: Number(weightKg), serviceType },
      });
      setTrackingId(res.data.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.errors ? err.errors.join(', ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page narrow">
      <h2>Book a Parcel</h2>
      {hubsLoading ? (
        <p>Loading hubs…</p>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            <option value="">Select origin hub</option>
            {hubs.map((h) => (
              <option key={h._id} value={h._id}>{h.name} ({h.city})</option>
            ))}
          </select>
          <input placeholder="Destination city" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
          <input type="number" step="0.1" min="0.1" max="30" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
          <p className="estimate">Estimated charge: ₹{estimate ?? '___'}</p>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={submitting}>{submitting ? 'Booking…' : 'Book Parcel'}</button>
        </form>
      )}
      {trackingId && <p className="success">Parcel booked! Tracking ID: <strong>{trackingId}</strong></p>}
    </div>
  );
}