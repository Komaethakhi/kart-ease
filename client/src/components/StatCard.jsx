export default function StatCard({ label, value, hint, tone }) {
  return (
    <div className={`stat-card${tone ? ` stat-${tone}` : ""}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {hint && <p className="muted">{hint}</p>}
    </div>
  );
}