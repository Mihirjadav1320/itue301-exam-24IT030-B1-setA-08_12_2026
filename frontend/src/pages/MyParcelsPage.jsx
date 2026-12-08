import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUSES = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    apiFetch('/parcels/my', { token })
      .then((res) => setParcels(res.data))
      .catch((err) => {
        if (err.status === 401) {
          logout();
          navigate('/');
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const res = await apiFetch(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? res.data : p)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
      } else {
        alert(err.message);
      }
    }
  };

  // Derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  return (
    <div className="page">
      <div className="toolbar">
        <h2>My Parcels</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading && <p>Loading your parcels…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && visible.length === 0 && <p className="muted">No parcels to show.</p>}
      <div className="grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}