const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea8a00',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>{trackingId}</h3>
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>
      </div>
      <p><strong>Destination:</strong> {destinationCity}</p>
      <p><strong>Weight:</strong> {weightKg} kg</p>
      <p>
        <strong>Service:</strong> {serviceType}{' '}
        {serviceType === 'express' && <span className="express">EXPRESS</span>}
      </p>
      <p><strong>Charge:</strong> ₹{charge}</p>
      {status === 'booked' && (
        <button className="danger" onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </div>
  );
}