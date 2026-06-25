import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import InputField from '../components/InputField';
import Toast from '../components/Toast';

const Profile = () => {
  const { user, updateUserProfile } = useAuth();
  
  // Profile settings state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatarUrl: user?.avatarUrl || ''
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileLoading, setProfileLoading] = useState(false);

  // Security password state
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Toast status notification
  const [toast, setToast] = useState({ message: '', type: '' });

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
    if (profileErrors[name]) {
      setProfileErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateProfileForm = () => {
    const errors = {};
    if (profileData.phone && !/^\+?[0-9\s-]{6,20}$/.test(profileData.phone)) {
      errors.phone = 'Please provide a valid contact phone number';
    }
    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePasswordForm = () => {
    const errors = {};
    if (!passwordData.oldPassword) {
      errors.oldPassword = 'Current password is required';
    }
    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters';
    }
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      errors.confirmNewPassword = 'Passwords do not match';
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!validateProfileForm()) return;

    setProfileLoading(true);
    try {
      const response = await api.put('/api/users/profile', profileData);
      updateUserProfile(response.user);
      setToast({ message: 'Profile details saved successfully.', type: 'success' });
    } catch (err) {
      console.error('Update profile failure:', err);
      setToast({ message: err.message || 'Failed to update profile settings.', type: 'error' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setPasswordLoading(true);
    try {
      await api.put('/api/users/profile/password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      setToast({ message: 'Security password changed successfully.', type: 'success' });
      setPasswordData({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      console.error('Update password failure:', err);
      setToast({ message: err.message || 'Password update failed. Verify old password.', type: 'error' });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <Toast 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast({ message: '', type: '' })} 
      />

      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>Account Management</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configure personal properties, details, and authentication passwords.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
        {/* Profile Settings Panel */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
            👤 Profile Configurations
          </h3>
          
          <form onSubmit={handleUpdateProfile} noValidate>
            <InputField
              label="Username (Read-Only)"
              name="username"
              type="text"
              value={user?.username || ''}
              onChange={() => {}}
              placeholder="username"
              error=""
              required
            />
            
            <InputField
              label="Email Address (Read-Only)"
              name="email"
              type="text"
              value={user?.email || ''}
              onChange={() => {}}
              placeholder="email@domain.com"
              error=""
              required
            />

            <InputField
              label="Full Name"
              name="name"
              type="text"
              value={profileData.name}
              onChange={handleProfileChange}
              placeholder="e.g. John Doe"
              error={profileErrors.name}
            />

            <InputField
              label="Contact Phone"
              name="phone"
              type="text"
              value={profileData.phone}
              onChange={handleProfileChange}
              placeholder="e.g. +237 6XX XXX XXX"
              error={profileErrors.phone}
            />

            <InputField
              label="Avatar Link (URL)"
              name="avatarUrl"
              type="text"
              value={profileData.avatarUrl}
              onChange={handleProfileChange}
              placeholder="e.g. https://domain.com/photo.jpg"
              error={profileErrors.avatarUrl}
            />

            <button
              type="submit"
              disabled={profileLoading}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.5rem' }}
            >
              {profileLoading ? 'Saving changes...' : 'Save Settings'}
            </button>
          </form>
        </section>

        {/* Password Adjustment Panel */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
            🔒 Security Adjustments
          </h3>
          
          <form onSubmit={handleUpdatePassword} noValidate>
            <InputField
              label="Current Account Password"
              name="oldPassword"
              type="password"
              value={passwordData.oldPassword}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              error={passwordErrors.oldPassword}
              required
            />

            <InputField
              label="New Secure Password"
              name="newPassword"
              type="password"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              error={passwordErrors.newPassword}
              required
            />

            <InputField
              label="Confirm New Password"
              name="confirmNewPassword"
              type="password"
              value={passwordData.confirmNewPassword}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              error={passwordErrors.confirmNewPassword}
              required
            />

            <button
              type="submit"
              disabled={passwordLoading}
              className="btn btn-danger"
              style={{ width: '100%', marginTop: '1.5rem' }}
            >
              {passwordLoading ? 'Updating credentials...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Profile;
