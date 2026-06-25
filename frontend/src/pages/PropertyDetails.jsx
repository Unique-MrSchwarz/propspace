import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const PropertyDetails = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get(`/api/properties/${id}`);
        setProperty(data);
      } catch (err) {
        console.error('Fetch property details failed:', err);
        setError(err.message || 'The property listing could not be found.');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [id]);

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('fr-CM', {
      style: 'currency',
      currency: 'XAF',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Loading property specifications...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="empty-state" style={{ maxWidth: '600px', margin: '3rem auto 0', borderColor: 'var(--error)' }}>
        <span className="empty-state-icon">❌</span>
        <h3 className="empty-state-title" style={{ color: 'var(--error)' }}>Listing Not Found</h3>
        <p className="empty-state-desc">{error || 'This listing may have been removed or does not exist.'}</p>
        <Link to="/" className="btn btn-primary">
          Back to Listings
        </Link>
      </div>
    );
  }

  const primaryImage = property.imageUrls && property.imageUrls.length > 0 ? property.imageUrls[0] : '';

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          ← Back to Browse Feed
        </Link>
      </div>

      <div className="details-layout">
        {/* Main Listing Panel */}
        <div>
          <div className="details-image-gallery">
            {primaryImage ? (
              <img
                src={primaryImage}
                alt={property.title}
                className="details-image"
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
              style={{ display: primaryImage ? 'none' : 'flex', height: '100%', fontSize: '1.2rem' }}
            >
              <span style={{ fontSize: '4rem' }}>🏡</span>
              <span>No image previews available</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <span className="btn btn-secondary btn-small" style={{ pointerEvents: 'none', marginBottom: '1rem', background: 'var(--ice-blue)' }}>
              {property.propertyType}
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              {property.title}
            </h1>
            <div className="property-card-location" style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>
              <span>📍</span> {property.city}, {property.country}
            </div>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--text-main)' }}>
                About this Property
              </h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', fontSize: '1rem', whiteSpace: 'pre-line' }}>
                {property.description}
              </p>
            </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <aside>
          <div className="details-sidebar-card glass-panel">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Asking price</span>
              <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>
                {formatPrice(property.price)}
              </span>
            </div>
            
            <div style={{ borderTop: '1px solid var(--border-light)', paddingHeading: '1.25rem', paddingTop: '1.25rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>
                Seller Contact Information
              </h4>
              
              <div className="details-author-card">
                <img
                  src={property.author?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'}
                  alt={property.author?.username || 'user'}
                  className="details-author-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${property.author?.username || 'user'}`;
                  }}
                />
                <div className="details-author-details">
                  <h4>{property.author?.name || property.author?.username || 'Private Seller'}</h4>
                  <p>Member since {new Date(property.author?.createdAt || Date.now()).getFullYear()}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email Address</span>
                  <a 
                    href={`mailto:${property.author?.email}`} 
                    style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 600, wordBreak: 'break-all' }}
                  >
                    {property.author?.email || 'N/A'}
                  </a>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Contact Phone</span>
                  <a 
                    href={property.author?.phone ? `tel:${property.author.phone}` : '#'} 
                    style={{ 
                      fontSize: '0.9rem', 
                      color: property.author?.phone ? 'var(--text-main)' : 'var(--text-muted)', 
                      fontWeight: 600,
                      cursor: property.author?.phone ? 'pointer' : 'default'
                    }}
                  >
                    {property.author?.phone || 'No phone number provided'}
                  </a>
                </div>
              </div>

              <a 
                href={`mailto:${property.author?.email}?subject=Inquiry regarding: ${encodeURIComponent(property.title)}`}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1.5rem', textDecoration: 'none' }}
              >
                📧 Email Inquiry
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PropertyDetails;
