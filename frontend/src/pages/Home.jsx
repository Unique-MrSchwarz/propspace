import React, { useState, useEffect } from 'react';
import api from '../services/api';
import FilterSidebar from '../components/FilterSidebar';
import PropertyCard from '../components/PropertyCard';
import Toast from '../components/Toast';

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering States
  const [filters, setFilters] = useState({
    search: '',
    city: '',
    minPrice: '',
    maxPrice: ''
  });
  
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    city: '',
    minPrice: '',
    maxPrice: ''
  });

  const [toast, setToast] = useState({ message: '', type: '' });

  // Fetch properties from database
  const fetchProperties = async (filterParams) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterParams.search) params.append('search', filterParams.search);
      if (filterParams.city) params.append('city', filterParams.city);
      if (filterParams.minPrice) params.append('minPrice', filterParams.minPrice);
      if (filterParams.maxPrice) params.append('maxPrice', filterParams.maxPrice);

      const data = await api.get(`/api/properties?${params.toString()}`);
      setProperties(data);
    } catch (err) {
      console.error('Fetch properties failure:', err);
      setError(err.message || 'Could not load properties. Please verify backend connection.');
      setToast({
        message: err.message || 'Failed to retrieve property listings.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // State initialization: run network request exactly once during mount
  useEffect(() => {
    fetchProperties(appliedFilters);
  }, [appliedFilters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    setAppliedFilters(filters);
  };

  const handleResetFilters = () => {
    const defaultFilters = { search: '', city: '', minPrice: '', maxPrice: '' };
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  };

  return (
    <div className="home-layout">
      {/* Toast popup */}
      <Toast 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast({ message: '', type: '' })} 
      />

      <FilterSidebar
        filters={filters}
        onChange={handleFilterChange}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <main style={{ width: '100%' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Explore Available Properties
        </h2>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Fetching real estate listings...</p>
          </div>
        ) : error ? (
          <div className="empty-state" style={{ borderColor: 'var(--error)' }}>
            <span className="empty-state-icon">⚠️</span>
            <h3 className="empty-state-title" style={{ color: 'var(--error)' }}>Network Error</h3>
            <p className="empty-state-desc">{error}</p>
            <button className="btn btn-primary" onClick={() => fetchProperties(appliedFilters)}>
              Try Again
            </button>
          </div>
        ) : properties.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">🔍</span>
            <h3 className="empty-state-title">No Properties Found</h3>
            <p className="empty-state-desc">
              We couldn't find any listings matching your search constraints. Try resetting or adjusting your search options.
            </p>
            <button className="btn btn-secondary" onClick={handleResetFilters}>
              Reset Search Parameters
            </button>
          </div>
        ) : (
          <div className="properties-grid">
            {properties.map((prop) => (
              <PropertyCard key={prop._id} property={prop} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
