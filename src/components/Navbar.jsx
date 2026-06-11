import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, Wallet, User, Settings, X, Coins } from 'lucide-react';
import { userService } from '../utils/api';

const Navbar = ({ user, activeTab, setActiveTab, onLogout, onUpdateUser, showToast }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [preferredCurrency, setPreferredCurrency] = useState(user?.preferredCurrency || 'INR');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPreferredCurrency(user.preferredCurrency || 'INR');
    }
  }, [user]);

  const getInitials = (userName) => {
    if (!userName) return 'U';
    const parts = userName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const updatedUser = await userService.updateProfile(name, preferredCurrency);
      
      // Update in localStorage
      const userStr = localStorage.getItem('fintracker_user');
      if (userStr) {
        const localUser = JSON.parse(userStr);
        localUser.name = updatedUser.name;
        localUser.preferredCurrency = updatedUser.preferredCurrency;
        localStorage.setItem('fintracker_user', JSON.stringify(localUser));
      }

      showToast('Profile updated successfully!', 'success');
      if (onUpdateUser) {
        onUpdateUser(updatedUser);
      }
      setShowProfileModal(false);
    } catch (error) {
      console.error('Update profile error:', error);
      const errorMsg = error.response?.data?.errorMessage || 'Failed to update profile. Please try again.';
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <nav className="custom-navbar">
        <div className="navbar-left">
          <div className="navbar-logo-container">
            <Wallet size={20} className="text-white" />
          </div>
          <span className="navbar-brand-text">
            Fin<span style={{ color: 'var(--brand-primary)' }}>Tracker</span>
          </span>
        </div>

        <div className="navbar-right">
          <div className="navbar-tabs">
          <button 
            className={`navbar-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`navbar-tab-btn ${activeTab === 'accounts' ? 'active' : ''}`}
            onClick={() => setActiveTab('accounts')}
          >
            Accounts
          </button>
          <button 
            className={`navbar-tab-btn ${activeTab === 'transfer' ? 'active' : ''}`}
            onClick={() => setActiveTab('transfer')}
          >
            Transfer Money
          </button>
          </div>
          <div className="profile-avatar-container">
            <button 
              className="profile-avatar-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {getInitials(user?.name)}
            </button>

            {showDropdown && (
              <div className="profile-dropdown-menu">
                <div className="dropdown-user-details">
                  <div className="dropdown-user-name">{user?.name}</div>
                  <div className="dropdown-user-email">{user?.email}</div>
                  <div className="dropdown-user-currency">
                    Currency: <span className="currency-badge">{user?.preferredCurrency}</span>
                  </div>
                </div>
                <hr className="dropdown-divider" />
                <button 
                  className="dropdown-item"
                  onClick={() => {
                    setShowDropdown(false);
                    setShowProfileModal(true);
                  }}
                >
                  <User size={16} /> Update Profile
                </button>
                <button 
                  className="dropdown-item logout-item"
                  onClick={() => {
                    setShowDropdown(false);
                    onLogout();
                  }}
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Profile Settings Modal using React Portal */}
      {showProfileModal && createPortal(
        <div className="custom-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="custom-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h5 className="modal-title d-flex align-items-center gap-2">
                <Settings size={20} style={{ color: 'var(--brand-primary)' }} />
                Profile Preferences
              </h5>
              <button className="modal-close-btn" onClick={() => setShowProfileModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdateProfile}>
              <div className="modal-body">
                {/* Email (Read only) */}
                <div className="mb-3">
                  <label className="form-label-custom-title">Email Address</label>
                  <input
                    type="email"
                    className="form-control form-control-custom"
                    value={user?.email || ''}
                    disabled
                    style={{ opacity: 0.6, cursor: 'not-allowed' }}
                  />
                  <small className="text-muted mt-1 d-block">Email address cannot be changed.</small>
                </div>

                {/* Name */}
                <div className="mb-3">
                  <label className="form-label-custom-title">Full Name</label>
                  <input
                    type="text"
                    className="form-control form-control-custom"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    disabled={isLoading}
                  />
                </div>

                {/* Preferred Currency */}
                <div className="mb-3">
                  <label className="form-label-custom-title">Preferred Currency</label>
                  <select
                    className="form-control form-control-custom select-custom"
                    value={preferredCurrency}
                    onChange={(e) => setPreferredCurrency(e.target.value)}
                    disabled={isLoading}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="AUD">AUD (A$)</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-outline-secondary py-2 px-4" 
                  style={{ borderRadius: '10px' }}
                  onClick={() => setShowProfileModal(false)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-auth-primary" 
                  style={{ width: 'auto', padding: '0.6rem 1.75rem' }}
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default Navbar;
