import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PropertyCard = ({ property, onEdit, onDelete }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const {
    _id,
    title,
    description,
    price,
    city,
    country,
    propertyType,
    imageUrls,
    author
  } = property;

  // Determine if current logged in user is the author
  const authorId = author?._id || author;
  const isAuthor = user && authorId && (authorId === user.id);
  const primaryImage = imageUrls && imageUrls.length > 0 ? imageUrls[0] : '';

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('fr-CM', {
      style: 'currency',
      currency: 'XAF',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleCardClick = () => {
    navigate(`/properties/${_id}`);
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    if (onEdit) onEdit(property);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(_id);
  };

  return (
    <article 
      className="property-card animate-fade-in" 
      onClick={handleCardClick} 
      style={{ cursor: 'pointer' }}
    >
      <span className="property-badge">{propertyType}</span>
      
      <div className="property-card-img-container">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={title}
            className="property-card-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              const sibling = e.target.nextSibling;
              if (sibling) sibling.style.display = 'flex';
            }}
          />
        ) : null}
        
        <div 
          className="property-card-img-placeholder"
          style={{ display: primaryImage ? 'none' : 'flex' }}
        >
          <span style={{ fontSize: '2.5rem' }}>🏡</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Image Preview</span>
        </div>
      </div>

      <div className="property-card-body">
        <div className="property-card-price">{formatPrice(price)}</div>
        <h4 className="property-card-title">{title}</h4>
        
        <div className="property-card-location">
          <span>📍</span> {city}, {country}
        </div>
        
        <p className="property-card-desc">{description}</p>
        
        <div className="property-card-footer">
          <div className="property-card-author">
            <img
              src={author?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'}
              alt={author?.username || 'User'}
              className="property-card-author-avatar"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${author?.username || 'user'}`;
              }}
            />
            <div>
              <div className="property-card-author-name">
                {author?.name || author?.username || 'Host'}
              </div>
              <div className="property-card-author-role">Listed Owner</div>
            </div>
          </div>
          
          {isAuthor && onEdit && onDelete && (
            <div 
              style={{ display: 'flex', gap: '0.4rem', pointerEvents: 'auto' }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={handleEditClick} 
                className="btn btn-secondary btn-small"
                style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
              >
                Edit
              </button>
              <button 
                onClick={handleDeleteClick} 
                className="btn btn-danger btn-small"
                style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
