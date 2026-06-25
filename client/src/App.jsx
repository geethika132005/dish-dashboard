import { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import Header from './components/Header';
import DishCard from './components/DishCard';
import './App.css';

const API_BASE = 'http://localhost:5000';
const socket = io(API_BASE);

function App() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'published' | 'unpublished'
  const [searchQuery, setSearchQuery] = useState('');
  const [flashId, setFlashId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [lastSyncedTime, setLastSyncedTime] = useState(new Date());
  const [isSyncing, setIsSyncing] = useState(false);

  const toastId = useRef(0);

  // ── Toast helper ──────────────────────────────────────────
  const addToast = useCallback((message, type = 'info') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // ── Fetch dishes ──────────────────────────────────────────
  const fetchDishes = useCallback(async () => {
    setIsSyncing(true);
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/api/dishes`);
      if (!res.ok) throw new Error('Failed to fetch dishes from API');
      const data = await res.json();
      setDishes(data);
      setLastSyncedTime(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      // Brief timeout to show visual sync rotation
      setTimeout(() => setIsSyncing(false), 600);
    }
  }, []);

  // ── Toggle handler ────────────────────────────────────────
  const handleToggle = useCallback(async (dishId) => {
    try {
      const res = await fetch(`${API_BASE}/api/dishes/${dishId}/toggle`, {
        method: 'PATCH',
      });
      if (!res.ok) throw new Error('Could not update dish status');
      // Socket event handler 'dish:updated' will trigger state update
    } catch (err) {
      addToast(`Error: ${err.message}`, 'error');
    }
  }, [addToast]);

  // ── Socket.io connection & events ─────────────────────────
  useEffect(() => {
    fetchDishes();

    socket.on('connect', () => {
      setIsConnected(true);
      addToast('Connected to live update gateway', 'success');
      setLastSyncedTime(new Date());
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      addToast('Disconnected from socket service', 'error');
    });

    // Single dish updated (via API toggle)
    socket.on('dish:updated', (updatedDish) => {
      setDishes((prev) =>
        prev.map((d) => (d.dishId === updatedDish.dishId ? updatedDish : d))
      );
      setFlashId(updatedDish.dishId);
      setLastSyncedTime(new Date());
      addToast(
        `Dish "${updatedDish.dishName}" is now ${updatedDish.isPublished ? 'Published' : 'Draft'}`,
        updatedDish.isPublished ? 'success' : 'info'
      );
    });

    // Full refresh (direct-DB change detected)
    socket.on('dishes:refresh', (updatedDishes) => {
      setIsSyncing(true);
      setDishes(updatedDishes);
      setLastSyncedTime(new Date());
      addToast('Database changed externally — auto-refreshing', 'info');
      setTimeout(() => setIsSyncing(false), 800);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('dish:updated');
      socket.off('dishes:refresh');
    };
  }, [fetchDishes, addToast]);

  // ── Filtered & Searched dishes ────────────────────────────
  const filteredDishes = dishes.filter((d) => {
    // 1. Category Filter
    if (filter === 'published' && !d.isPublished) return false;
    if (filter === 'unpublished' && d.isPublished) return false;
    
    // 2. Search Text Filter
    if (searchQuery.trim() !== '') {
      return d.dishName.toLowerCase().includes(searchQuery.toLowerCase());
    }

    return true;
  });

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="app">
      <Header
        dishes={dishes}
        isConnected={isConnected}
        lastSyncedTime={lastSyncedTime}
        isSyncing={isSyncing}
      />

      <main className="app-main">
        {/* Search & Filter Bar */}
        <div className="control-bar" id="control-bar">
          <div className="search-wrapper">
            <input
              type="text"
              className="search-input"
              placeholder="Search dishes by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="search-input"
            />
            <svg
              className="search-icon-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>

          <div className="filter-segmented" id="filter-segmented">
            {['all', 'published', 'unpublished'].map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
                id={`filter-btn-${f}`}
              >
                {f === 'all' ? 'All' : f === 'published' ? 'Published' : 'Drafts'}
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="loading-container">
            <div className="loader-spinner" />
            <p className="loading-text">Synchronising database...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <h2 className="error-title">Connection Error</h2>
            <p className="error-text">{error}</p>
            <button className="retry-btn" onClick={fetchDishes}>
              Retry Connection
            </button>
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="empty-state">
            <svg
              className="empty-icon-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M8 15h8" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
            <h3 className="empty-title">No Dishes Found</h3>
            <p className="empty-desc">Try tweaking your search or filter configuration.</p>
          </div>
        ) : (
          <div className="dishes-grid" id="dishes-grid">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.dishId}
                dish={dish}
                onToggle={handleToggle}
                flashId={flashId}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modern Toast System */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast" id={`toast-${toast.id}`}>
            {toast.type === 'success' && (
              <svg
                className="toast-icon-svg success"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            )}
            {toast.type === 'error' && (
              <svg
                className="toast-icon-svg error"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
            {toast.type === 'info' && (
              <svg
                className="toast-icon-svg info"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
