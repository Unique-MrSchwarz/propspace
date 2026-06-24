import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, logoutUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <header className="navbar-header">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" style={{ fontWeight: 800 }}>
          <span style={{ fontSize: '1.4rem' }}>🏠</span> PropSpace
        </Link>
        
        <nav style={{ display: 'flex', alignItems: 'center' }}>
          <ul className="navbar-links">
            <li>
              <NavLink 
                to="/" 
                className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
                end
              >
                Browse Listings
              </NavLink>
            </li>
            {isAuthenticated && (
              <>
                <li>
                  <NavLink 
                    to="/dashboard" 
                    className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
                  >
                    My Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink 
                    to="/profile" 
                    className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
                  >
                    Account Settings
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <Link 
                to="/profile" 
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}
                title="Go to Profile"
              >
                <img
                  src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop'}
                  alt={user?.username || 'Avatar'}
                  className="property-card-author-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'user'}`;
                  }}
                />
                <span className="property-card-author-name" style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                  {user?.name || user?.username}
                </span>
              </Link>
              <button 
                onClick={handleLogout} 
                className="btn btn-secondary btn-small"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-text btn-small">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-small" style={{ padding: '0.5rem 1rem' }}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
