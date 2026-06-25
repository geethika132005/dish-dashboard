import './Header.css';

function Header({ dishes, isConnected, lastSyncedTime, isSyncing }) {
  const total = dishes.length;
  const published = dishes.filter((d) => d.isPublished).length;
  const unpublished = total - published;

  // Formatter for synced time
  const formatTime = (time) => {
    if (!time) return 'Never';
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <header className="header" id="dashboard-header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo-wrapper">
            <svg
              className="header-logo-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2v20" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="header-title-container">
            <h1 className="header-title">Dish Dashboard</h1>
            <p className="header-subtitle">Real-time menu control panel</p>
          </div>
        </div>

        <div className="header-right">
          <div className="header-stats">
            <div className="stat-card">
              <span className="stat-card-label">Total</span>
              <span className="stat-card-val">{total}</span>
            </div>
            <div className="stat-card published">
              <span className="stat-card-label">Published</span>
              <span className="stat-card-val">{published}</span>
            </div>
            <div className="stat-card unpublished">
              <span className="stat-card-label">Drafts</span>
              <span className="stat-card-val">{unpublished}</span>
            </div>
          </div>

          <div
            className={`connection-pill ${isConnected ? 'connected' : 'disconnected'}`}
            id="connection-indicator"
          >
            <span className="connection-pill-dot"></span>
            <span>{isConnected ? 'Connected' : 'Offline'}</span>
          </div>

          <div className="sync-time-indicator">
            <svg
              className={`sync-icon-svg ${isSyncing ? 'syncing' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21.5 2v6h-6" />
              <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
            <span>Synced: {formatTime(lastSyncedTime)}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
