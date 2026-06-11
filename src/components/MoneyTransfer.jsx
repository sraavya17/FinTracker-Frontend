import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Check, Send, AlertTriangle } from 'lucide-react';
import { accountService } from '../utils/api';

const MoneyTransfer = ({ accounts, user, onRefreshAccounts, showToast, setActiveTab }) => {
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFromAccount, setSelectedFromAccount] = useState(null);

  useEffect(() => {
    if (fromAccountId) {
      const acc = accounts.find(a => a.accountId === Number(fromAccountId));
      setSelectedFromAccount(acc);
    } else {
      setSelectedFromAccount(null);
    }
  }, [fromAccountId, accounts]);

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

  const handleTransfer = async (e) => {
    e.preventDefault();

    if (!fromAccountId) {
      showToast('Please select a source account', 'error');
      return;
    }

    if (!toAccountId) {
      showToast('Please select a destination account', 'error');
      return;
    }

    if (fromAccountId === toAccountId) {
      showToast('Source and destination accounts must be different', 'error');
      return;
    }

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      showToast('Please enter a valid positive amount', 'error');
      return;
    }

    // Client-side balance check (excluding CREDIT_CARD if credit cards allow negative balance, but let's warn anyway)
    if (selectedFromAccount && selectedFromAccount.accountType !== 'CREDIT_CARD') {
      if (Number(amount) > Number(selectedFromAccount.balance)) {
        showToast('Insufficient balance in source account', 'error');
        return;
      }
    }

    setIsLoading(true);
    try {
      const result = await accountService.transfer(
        Number(fromAccountId),
        Number(toAccountId),
        Number(amount),
        note.trim()
      );

      showToast(`Transfer successful! Transferred ${formatCurrency(result.transferAmount, user?.preferredCurrency)} from ${result.fromAccountName} to ${result.toAccountName}.`, 'success');
      
      // Reset form
      setAmount('');
      setNote('');
      setFromAccountId('');
      setToAccountId('');
      
      // Refresh accounts list
      if (onRefreshAccounts) {
        onRefreshAccounts();
      }
    } catch (error) {
      console.error('Transfer money error:', error);
      const errorMsg = error.response?.data?.errorMessage || 'Failed to complete transfer. Please verify account balances.';
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (accounts.length < 2) {
    return (
      <div className="account-manager-container animate-fade-in text-center p-5">
        <div className="glass-panel p-5 max-w-md mx-auto text-center" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <AlertTriangle size={48} className="text-warning mb-3" />
          <h4>At Least 2 Accounts Required</h4>
          <p className="text-muted mb-4">
            You currently have {accounts.length} account{accounts.length === 1 ? '' : 's'}. 
            To transfer money, you need to create at least two active accounts.
          </p>
          <button 
            onClick={() => setActiveTab('accounts')} 
            className="btn btn-outline-warning px-4 py-2"
            style={{ borderRadius: '10px' }}
          >
            Go to Accounts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="account-manager-container animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="text-center mb-4">
        <h2 className="section-title">Transfer Money</h2>
        <p className="section-subtitle">Move funds instantly between your financial accounts</p>
      </div>

      <div className="glass-panel p-4 p-md-5">
        <div className="d-flex justify-content-center mb-4">
          <div className="transfer-icon-header">
            <ArrowLeftRight size={32} style={{ color: 'var(--brand-primary)' }} />
          </div>
        </div>

        <form onSubmit={handleTransfer}>
          {/* From Account */}
          <div className="mb-4">
            <label className="form-label-custom-title">Transfer From (Source Account)</label>
            <select
              className="form-control form-control-custom select-custom"
              value={fromAccountId}
              onChange={(e) => {
                setFromAccountId(e.target.value);
                // Clear destination account if it is the same
                if (e.target.value === toAccountId) {
                  setToAccountId('');
                }
              }}
              required
              disabled={isLoading}
            >
              <option value="">-- Select Source Account --</option>
              {accounts.map(acc => (
                <option key={acc.accountId} value={acc.accountId}>
                  {acc.accountName} ({getAccountTypeLabel(acc.accountType)}) - {formatCurrency(acc.balance, user?.preferredCurrency)}
                </option>
              ))}
            </select>
            {selectedFromAccount && (
              <small className="text-muted mt-1 d-block">
                Available Balance: <span className="text-white font-weight-bold">{formatCurrency(selectedFromAccount.balance, user?.preferredCurrency)}</span>
              </small>
            )}
          </div>

          {/* To Account */}
          <div className="mb-4">
            <label className="form-label-custom-title">Transfer To (Destination Account)</label>
            <select
              className="form-control form-control-custom select-custom"
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value)}
              required
              disabled={isLoading}
            >
              <option value="">-- Select Destination Account --</option>
              {accounts
                .filter(acc => acc.accountId !== Number(fromAccountId))
                .map(acc => (
                  <option key={acc.accountId} value={acc.accountId}>
                    {acc.accountName} ({getAccountTypeLabel(acc.accountType)}) - {formatCurrency(acc.balance, user?.preferredCurrency)}
                  </option>
                ))}
            </select>
          </div>

          {/* Amount */}
          <div className="mb-4">
            <label className="form-label-custom-title">Amount to Transfer</label>
            <div className="input-group">
              <span className="input-group-text bg-dark border-secondary text-muted" style={{ borderRadius: '10px 0 0 10px' }}>
                {user?.preferredCurrency || 'INR'}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="form-control form-control-custom"
                style={{ borderRadius: '0 10px 10px 0' }}
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Note */}
          <div className="mb-4">
            <label className="form-label-custom-title">Note / Description (Optional)</label>
            <input
              type="text"
              className="form-control form-control-custom"
              placeholder="e.g. Monthly savings, Card bill payment"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={100}
              disabled={isLoading}
            />
          </div>

          {/* Transfer Button */}
          <button 
            type="submit" 
            className="btn-auth-primary mt-3 py-3" 
            disabled={isLoading}
          >
            {isLoading ? 'Executing Transfer...' : (
              <>
                <Send size={18} /> Execute Transfer
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

// Helper for type labels
const getAccountTypeLabel = (type) => {
  switch (type) {
    case 'BANK': return 'Bank';
    case 'CREDIT_CARD': return 'Credit Card';
    case 'UPI_WALLET': return 'UPI Wallet';
    case 'CASH_WALLET': return 'Cash';
    default: return type;
  }
};

export default MoneyTransfer;
