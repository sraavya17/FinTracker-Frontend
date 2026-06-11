import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Toast from './components/Toast';
import Navbar from './components/Navbar';
import AccountManager from './components/AccountManager';
import MoneyTransfer from './components/MoneyTransfer';
import { authService, accountService } from './utils/api';
import './styles/auth.css';
import { Wallet, TrendingUp, CreditCard, ShieldCheck } from 'lucide-react';

function App() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [accounts, setAccounts] = useState([]);

  // Fetch accounts from backend
  const fetchAccounts = async () => {
    if (!authService.isAuthenticated()) return;
    try {
      const data = await accountService.getAccounts();
      setAccounts(data);
    } catch (error) {
      console.error('Fetch accounts error:', error);
    }
  };

  // Check if user is already logged in on initial load
  useEffect(() => {
    if (authService.isAuthenticated()) {
      setUser(authService.getCurrentUser());
    }
  }, []);

  // Fetch accounts when user logs in
  useEffect(() => {
    if (user) {
      fetchAccounts();
    } else {
      setAccounts([]);
    }
  }, [user]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setActiveTab('dashboard');
    showToast('Logged out successfully.', 'info');
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
  };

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

  // Calculate dynamic Net Balance (sum of all active accounts)
  const netBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);

  return (
    <div className={user ? "app-wrapper" : "auth-wrapper"}>
      {/* Background decoration (non-intrusive) */}
      <div className="background-orb orb-primary"></div>
      <div className="background-orb orb-secondary"></div>

      {/* Floating active Toast notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {user ? (
        <div className="app-container w-100 d-flex flex-column" style={{ minHeight: '100vh' }}>
          <Navbar 
            user={user}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onLogout={handleLogout}
            onUpdateUser={handleUpdateUser}
            showToast={showToast}
          />
          
          <main className="container my-5 animate-fade-in flex-grow-1">
            {activeTab === 'dashboard' && (
              <div 
                className="glass-panel text-center p-5 mx-auto" 
                style={{ 
                  maxWidth: '850px', 
                  width: '95%', 
                  borderRadius: '24px',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: '0 25px 60px rgba(0, 0, 0, 0.5)'
                }}
              >
                <h1 className="mb-2 font-weight-bold" style={{ fontSize: '2.5rem', letterSpacing: '-0.02em' }}>
                  Hello, <span style={{ color: 'var(--brand-primary)' }}>{user.name}</span>!
                </h1>
                <p className="text-muted mb-5" style={{ fontSize: '1.05rem' }}>
                  Here is a secure summary of your personal finances today.
                </p>

                {/* Premium Overview Cards */}
                <div className="row g-4 mb-4 text-start">
                  <div className="col-md-4">
                    <div className="glass-panel p-4" style={{ borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <TrendingUp className="mb-3" style={{ color: '#10b981' }} size={28} />
                      <h6 className="text-muted text-uppercase small font-weight-bold">Net Balance</h6>
                      <h3 className="m-0 font-weight-bold">{formatCurrency(netBalance, user.preferredCurrency)}</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="glass-panel p-4" style={{ borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <CreditCard className="mb-3" style={{ color: 'var(--brand-primary)' }} size={28} />
                      <h6 className="text-muted text-uppercase small font-weight-bold">Accounts</h6>
                      <h3 className="m-0 font-weight-bold">{accounts.length} Active</h3>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="glass-panel p-4" style={{ borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <ShieldCheck className="mb-3" style={{ color: '#f59e0b' }} size={28} />
                      <h6 className="text-muted text-uppercase small font-weight-bold">Financial Health</h6>
                      <h3 className="m-0 font-weight-bold">{accounts.length > 0 ? 'Good' : 'Add Accounts'}</h3>
                    </div>
                  </div>
                </div>

                <div 
                  className="alert alert-success border-0 py-3 px-4 d-flex align-items-center justify-content-center gap-2 mb-0" 
                  style={{ 
                    borderRadius: '12px', 
                    background: 'rgba(16, 185, 129, 0.08)',
                    color: '#34d399',
                    border: '1px solid rgba(16, 185, 129, 0.15)'
                  }}
                >
                  <ShieldCheck size={18} />
                  <span>Authenticated securely via Spring Boot JWT Token. Session is active.</span>
                </div>
              </div>
            )}

            {activeTab === 'accounts' && (
              <AccountManager 
                accounts={accounts} 
                user={user} 
                onRefreshAccounts={fetchAccounts} 
                showToast={showToast} 
              />
            )}

            {activeTab === 'transfer' && (
              <MoneyTransfer 
                accounts={accounts} 
                user={user} 
                onRefreshAccounts={fetchAccounts} 
                showToast={showToast}
                setActiveTab={setActiveTab}
              />
            )}
          </main>
        </div>
      ) : (
        /* AUTH PORTAL INTERFACE */
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          {isLoginView ? (
            <Login
              onToggleAuth={() => setIsLoginView(false)}
              onLoginSuccess={handleLoginSuccess}
              showToast={showToast}
            />
          ) : (
            <Register
              onToggleAuth={() => setIsLoginView(true)}
              showToast={showToast}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;
