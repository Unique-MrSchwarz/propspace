import React from 'react';
import InputField from './InputField';

const FilterSidebar = ({ filters, onChange, onApply, onReset }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onApply();
  };

  return (
    <aside className="filter-sidebar glass-panel animate-fade-in" style={{ padding: '1.5rem' }}>
      <h3 className="filter-title" style={{ fontSize: '1.15rem', fontWeight: '800' }}>
        Filter Properties
      </h3>
      <form onSubmit={handleSubmit}>
        <InputField
          label="Keyword"
          name="search"
          type="text"
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder="Search title, details..."
        />
        
        <InputField
          label="City"
          name="city"
          type="text"
          value={filters.city}
          onChange={(e) => onChange('city', e.target.value)}
          placeholder="e.g. Buea"
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <InputField
            label="Min Price (FCFA)"
            name="minPrice"
            type="number"
            value={filters.minPrice}
            onChange={(e) => onChange('minPrice', e.target.value)}
            placeholder="0"
          />
          <InputField
            label="Max Price (FCFA)"
            name="maxPrice"
            type="number"
            value={filters.maxPrice}
            onChange={(e) => onChange('maxPrice', e.target.value)}
            placeholder="Max"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Filter Results
          </button>
          <button 
            type="button" 
            onClick={onReset} 
            className="btn btn-secondary" 
            style={{ width: '100%', padding: '0.6rem 1rem' }}
          >
            Clear Filters
          </button>
        </div>
      </form>
    </aside>
  );
};

export default FilterSidebar;
