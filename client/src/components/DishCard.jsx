import { useState, useRef, useEffect } from 'react';
import './DishCard.css';

function DishCard({ dish, onToggle, flashId }) {
  const [loading, setLoading] = useState(false);
  const cardRef = useRef(null);

  // Flash highlight on external/internal updates
  useEffect(() => {
    if (flashId === dish.dishId && cardRef.current) {
      cardRef.current.classList.remove('flash-update');
      // Trigger reflow to restart animation
      void cardRef.current.offsetWidth;
      cardRef.current.classList.add('flash-update');

      const timer = setTimeout(() => {
        cardRef.current?.classList.remove('flash-update');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [flashId, dish.dishId]);

  const handleToggle = async (e) => {
    // Avoid double toggle or click propagation
    if (loading) return;
    setLoading(true);
    try {
      await onToggle(dish.dishId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <article
      className="dish-card"
      ref={cardRef}
      id={`dish-card-${dish.dishId}`}
    >
      <div className="dish-card-image-wrapper">
        <img
          className="dish-card-image"
          src={dish.imageUrl}
          alt={dish.dishName}
          loading="lazy"
        />
        <div
          className={`dish-status-pill ${dish.isPublished ? 'published' : 'unpublished'}`}
        >
          {dish.isPublished ? 'Published' : 'Draft'}
        </div>
      </div>

      <div className="dish-card-body">
        <div className="dish-info">
          <span className="dish-card-id">Dish #{dish.dishId}</span>
          <h2 className="dish-card-name">{dish.dishName}</h2>
        </div>

        <div className="dish-status-control">
          <span className={`status-label ${dish.isPublished ? 'active' : ''}`}>
            {loading ? 'Updating...' : dish.isPublished ? 'Published' : 'Draft'}
          </span>
          <label className="switch-container">
            <input
              type="checkbox"
              className="switch-input"
              checked={dish.isPublished}
              onChange={handleToggle}
              disabled={loading}
              id={`toggle-switch-${dish.dishId}`}
            />
            <span className="switch-slider">
              {loading && <span className="switch-spinner" />}
            </span>
          </label>
        </div>
      </div>
    </article>
  );
}

export default DishCard;
