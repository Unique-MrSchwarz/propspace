import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import InputField from '../components/InputField';
import Toast from '../components/Toast';

const Dashboard = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState({ message: '', type: '' });

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    city: 'Buea',
    country: 'Cameroon',
    propertyType: 'Apartment',
    imageUrls: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchMyProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get('/api/properties/my-listings');
      setProperties(data);
    } catch (err) {
      console.error('Fetch dashboard properties failure:', err);
      setError(err.message || 'Could not fetch your listings.');
      setToast({ message: err.message || 'Failed to retrieve listings.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // State initialization: fetch user listings once on mount
  useEffect(() => {
    fetchMyProperties();
  }, []);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      price: '',
      city: 'Buea',
      country: 'Cameroon',
      propertyType: 'Apartment',
      imageUrls: ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (property) => {
    setModalMode('edit');
    setEditingId(property._id);
    setFormData({
      title: property.title,
      description: property.description,
      price: property.price.toString(),
      city: property.city,
      country: property.country,
      propertyType: property.propertyType,
      imageUrls: property.imageUrls ? property.imageUrls.join(', ') : ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = 'Title is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    
    if (formData.price === '') {
      errors.price = 'Price is required';
    } else if (Number(formData.price) < 0) {
      errors.price = 'Price cannot be negative';
    }

    if (!formData.city.trim()) errors.city = 'City is required';
    if (!formData.country.trim()) errors.country = 'Country is required';
    if (!['Apartment', 'House', 'Studio'].includes(formData.propertyType)) {
      errors.propertyType = 'Invalid property type selection';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitLoading(true);
    // Parse comma-separated image URLs into array
    const imageArray = formData.imageUrls
      ? formData.imageUrls.split(',').map((url) => url.trim()).filter((url) => url !== '')
      : [];

    const payload = {
      title: formData.title,
      description: formData.description,
      price: Number(formData.price),
      city: formData.city,
      country: formData.country,
      propertyType: formData.propertyType,
      imageUrls: imageArray
    };

    try {
      if (modalMode === 'create') {
        const newProperty = await api.post('/api/properties', payload);
        setProperties((prev) => [newProperty, ...prev]);
        setToast({ message: 'Property listing created successfully!', type: 'success' });
      } else {
        const updatedProperty = await api.put(`/api/properties/${editingId}`, payload);
        setProperties((prev) =>
          prev.map((prop) => (prop._id === editingId ? updatedProperty : prop))
        );
        setToast({ message: 'Property listing updated successfully!', type: 'success' });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Submit listing action failed:', err);
      setToast({ message: err.message || 'Operation failed. Try again.', type: 'error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this listing?')) return;

    try {
      await api.delete(`/api/properties/${id}`);
      setProperties((prev) => prev.filter((prop) => prop._id !== id));
      setToast({ message: 'Listing deleted successfully.', type: 'success' });
    } catch (err) {
      console.error('Delete action failed:', err);
      setToast({ message: err.message || 'Failed to delete listing.', type: 'error' });
    }
  };

  return (
    <div className="animate-fade-in">
      <Toast 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast({ message: '', type: '' })} 
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>My Property Listings</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage your real estate portfolio, edit lists or post new properties.</p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary">
          <span>➕</span> Post Property
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Retrieving your property listings...</p>
        </div>
      ) : error ? (
        <div className="empty-state" style={{ borderColor: 'var(--error)' }}>
          <span className="empty-state-icon">⚠️</span>
          <h3 className="empty-state-title" style={{ color: 'var(--error)' }}>Failed to load</h3>
          <p className="empty-state-desc">{error}</p>
          <button className="btn btn-primary" onClick={fetchMyProperties}>
            Retry Fetching
          </button>
        </div>
      ) : properties.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🏢</span>
          <h3 className="empty-state-title">No Listings Yet</h3>
          <p className="empty-state-desc">You haven't posted any properties on PropSpace yet. Click the button below to add your first property listing.</p>
          <button className="btn btn-primary" onClick={openCreateModal}>
            List a Property
          </button>
        </div>
      ) : (
        <div className="properties-grid">
          {properties.map((prop) => (
            <PropertyCard
              key={prop._id}
              property={prop}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Property Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {modalMode === 'create' ? 'List New Property' : 'Modify Property Details'}
              </h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)} aria-label="Close modal">
                &times;
              </button>
            </div>
            
            <form onSubmit={handleSubmit} noValidate>
              <div className="modal-body">
                <InputField
                  label="Listing Title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="e.g. Premium 3-Bedroom Penthouse with Skyline View"
                  error={formErrors.title}
                  required
                />

                <InputField
                  label="Description"
                  name="description"
                  type="textarea"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Provide details about the listing (rooms, amenities, distance from transit, etc.)."
                  error={formErrors.description}
                  required
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <InputField
                    label="Price (FCFA)"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleFormChange}
                    placeholder="e.g. 500000"
                    error={formErrors.price}
                    required
                  />

                  <InputField
                    label="Property Type"
                    name="propertyType"
                    type="select"
                    value={formData.propertyType}
                    onChange={handleFormChange}
                    options={[
                      { value: 'Apartment', label: 'Apartment' },
                      { value: 'House', label: 'House' },
                      { value: 'Studio', label: 'Studio' }
                    ]}
                    error={formErrors.propertyType}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <InputField
                    label="City"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleFormChange}
                    placeholder="e.g. Buea"
                    error={formErrors.city}
                    required
                  />

                  <InputField
                    label="Country"
                    name="country"
                    type="text"
                    value={formData.country}
                    onChange={handleFormChange}
                    placeholder="e.g. Cameroon"
                    error={formErrors.country}
                    required
                  />
                </div>

                <InputField
                  label="Image URLs (Comma separated links)"
                  name="imageUrls"
                  type="text"
                  value={formData.imageUrls}
                  onChange={handleFormChange}
                  placeholder="e.g. https://domain.com/img1.jpg, https://domain.com/img2.jpg"
                  error={formErrors.imageUrls}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={submitLoading} className="btn btn-primary">
                  {submitLoading ? 'Saving changes...' : modalMode === 'create' ? 'Create Listing' : 'Save Modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
