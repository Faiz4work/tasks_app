export default function WeatherPage() {
  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Weather</h2>
      </div>

      <div className="empty-state">
        <div className="empty-icon">⛅</div>
        <p className="empty-title">Weather is coming soon</p>
        <p className="muted">
          We'll wire up a live weather API on this page next.
        </p>
      </div>
    </div>
  );
}
