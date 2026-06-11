import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Landmark, CreditCard, Smartphone, Coins, Plus, X, AlertCircle } from 'lucide-react';
import { accountService } from '../utils/api';

const AccountManager = ({ accounts, user, onRefreshAccounts, showToast }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState('BANK');
  const [initialBalance, setInitialBalance] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const formatCurrency = (amount, currencyCode) => {
    const symbolMap = {
      INR: '₹',
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      AUD: 'A$',
    };
    const symbol = symbolMap[currencyCode] || '₹';
    return `${symbol}${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getAccountIcon = (type) => {
    switch (type) {
      case 'BANK':
        return <Landmark size={24} className="text-info" />;
      case 'CREDIT_CARD':
        return <CreditCard size={24} className="text-danger" />;
      case 'UPI_WALLET':
        return <Smartphone size={24} className="text-warning" />;
      case 'CASH_WALLET':
        return <Coins size={24} className="text-success" />;
      default:
        return <Landmark size={24} className="text-primary" />;
    }
  };

  const getAccountTypeLabel = (type) => {
    switch (type) {
      case 'BANK': return 'Bank Account';
      case 'CREDIT_CARD': return 'Credit Card';
      case 'UPI_WALLET': return 'UPI Wallet';
      case 'CASH_WALLET': return 'Cash Wallet';
      default: return type;
    }
  };

  const handleAddAccount = async (e) => {
    e.preventDefault();
    if (!accountName.trim()) {
      showToast('Account name is required', 'error');
      return;
    }

    if (initialBalance === '' || isNaN(Number(initialBalance)) || Number(initialBalance) < 0) {
      showToast('Please enter a valid non-negative initial balance', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await accountService.createAccount(
        accountName.trim(),
        accountType,
        Number(initialBalance)
      );
      
      showToast('Financial account created successfully!', 'success');
      
      // Reset form fields
      setAccountName('');
      setAccountType('BANK');
      setInitialBalance('');
      setShowAddModal(false);
      
      // Refresh list
      if (onRefreshAccounts) {
        onRefreshAccounts();
      }
    } catch (error) {
      console.error('Create account error:', error);
      const errorMsg = error.response?.data?.errorMessage || 'Failed to create account. Name may already exist.';
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="account-manager-container animate-fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="section-title">Financial Accounts</h2>
          <p className="section-subtitle">Manage your bank accounts, credit cards, digital wallets and cash</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)} 
          className="btn-auth-primary d-flex align-items-center gap-2 px-4 py-2"
          style={{ width: 'auto' }}
        >
          <Plus size={18} /> Add Account
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="empty-state-card text-center p-5">
          <AlertCircle size={48} className="text-muted mb-3" />
          <h4>No Accounts Found</h4>
          <p className="text-muted mb-4">You haven't added any financial accounts yet. Add an account to get started.</p>
          <button 
            onClick={() => setShowAddModal(true)} 
            className="btn btn-outline-warning px-4 py-2"
            style={{ borderRadius: '10px' }}
          >
            Create Your First Account
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {accounts.map((acc) => (
            <div className="col-md-6 col-lg-4" key={acc.accountId}>
              <div className="glass-panel account-card p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="account-icon-wrapper">
                    {getAccountIcon(acc.accountType)}
                  </div>
                  <span className={`badge-type type-${acc.accountType.toLowerCase()}`}>
                    {getAccountTypeLabel(acc.accountType)}
                  </span>
                </div>
                <h4 className="account-card-name text-truncate" title={acc.accountName}>
                  {acc.accountName}
                </h4>
                <div className="account-card-balance mt-3">
                  <span className="balance-label">Current Balance</span>
                  <h3 className="balance-value">{formatCurrency(acc.balance, user?.preferredCurrency)}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Account Modal using React Portal */}
      {showAddModal && createPortal(
        <div className="custom-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="custom-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h5 className="modal-title d-flex align-items-center gap-2">
                <Landmark size={20} style={{ color: 'var(--brand-primary)' }} />
                Add Financial Account
              </h5>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddAccount}>
              <div className="modal-body">
                {/* Account Name */}
                <div className="mb-3">
                  <label className="form-label-custom-title">Account Name</label>
                  <input
                    type="text"
                    className="form-control form-control-custom"
                    placeholder="e.g. HDFC Bank, PayTM Wallet"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    required
                    maxLength={50}
                    disabled={isLoading}
                  />
                </div>

                {/* Account Type */}
                <div className="mb-3">
                  <label className="form-label-custom-title">Account Type</label>
                  <select
                    className="form-control form-control-custom select-custom"
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    disabled={isLoading}
                  >
                    <option value="BANK">Bank Account</option>
                    <option value="UPI_WALLET">UPI Wallet</option>
                    <option value="CASH_WALLET">Cash Wallet</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                  </select>
                </div>

                {/* Initial Balance */}
                <div className="mb-3">
                  <label className="form-label-custom-title">Initial Balance</label>
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary text-main" style={{ borderRadius: '10px 0 0 10px' }}>
                      {user?.preferredCurrency || 'INR'}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control form-control-custom"
                      style={{ borderRadius: '0 10px 10px 0' }}
                      placeholder="0.00"
                      value={initialBalance}
                      onChange={(e) => setInitialBalance(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-outline-secondary py-2 px-4" 
                  style={{ borderRadius: '10px' }}
                  onClick={() => setShowAddModal(false)}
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
                  {isLoading ? 'Creating...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default AccountManager;
