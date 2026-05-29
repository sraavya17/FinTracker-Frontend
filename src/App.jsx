import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Toast from './components/Toast';
import { authService } from './utils/api';
import './styles/auth.css';
import { LogOut, Wallet, TrendingUp, CreditCard, ShieldCheck } from 'lucide-react';

function App() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);

  // Check if user is already logged in on initial load
  useEffect(() => {
    if (authService.isAuthenticated()) {
      setUser(authService.getCurrentUser());
    }
  }, []);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    showToast('Logged out successfully.', 'info');
  };

  return (
    <div className="auth-wrapper">
      {/* Dynamic backdrop glass orbs */}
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
        /* STUNNING DASHBOARD PREVIEW ONCE AUTHENTICATED */
        <div 
          className="glass-panel animate-fade-in text-center p-5 border-0" 
          style={{ 
            maxWidth: '850px', 
            width: '90%', 
            borderRadius: '24px',
            backgroundColor: 'rgba(18, 25, 41, 0.75)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)'
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-5 pb-3 border-bottom border-secondary">
            <div className="d-flex align-items-center gap-2">
              <div 
                style={{ 
                  background: 'var(--brand-gradient)',
                  padding: '8px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Wallet size={24} className="text-white" />
              </div>
              <span className="h4 m-0 font-weight-bold" style={{ letterSpacing: '-0.02em', fontFamily: 'var(--font-heading)' }}>
                Fin<span style={{ color: 'var(--brand-primary)' }}>Tracker</span>
              </span>
            </div>
            <button onClick={handleLogout} className="btn btn-outline-danger d-flex align-items-center gap-2 px-3 py-2" style={{ borderRadius: '10px' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>

          <h1 className="mb-2 font-weight-bold" style={{ fontSize: '2.5rem', letterSpacing: '-0.02em' }}>
            Hello, <span style={{ color: 'var(--brand-primary)' }}>{user.name}</span>!
          </h1>
          <p className="text-muted mb-5" style={{ fontSize: '1.05rem' }}>
            Here is a secure summary of your personal finances today.
          </p>

          {/* Premium Overview Cards */}
          <div className="row g-4 mb-4 text-start">
            <div className="col-md-4">
              <div className="glass-panel p-4" style={{ borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
                <TrendingUp className="mb-3" style={{ color: '#10b981' }} size={28} />
                <h6 className="text-muted text-uppercase small font-weight-bold">Net Balance</h6>
                <h3 className="m-0 font-weight-bold">₹1,45,280.00</h3>
              </div>
            </div>
            <div className="col-md-4">
              <div className="glass-panel p-4" style={{ borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
                <CreditCard className="mb-3" style={{ color: 'var(--brand-primary)' }} size={28} />
                <h6 className="text-muted text-uppercase small font-weight-bold">Monthly Spend</h6>
                <h3 className="m-0 font-weight-bold">₹28,450.00</h3>
              </div>
            </div>
            <div className="col-md-4">
              <div className="glass-panel p-4" style={{ borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
                <ShieldCheck className="mb-3" style={{ color: '#f59e0b' }} size={28} />
                <h6 className="text-muted text-uppercase small font-weight-bold">Financial Health</h6>
                <h3 className="m-0 font-weight-bold">Excellent</h3>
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
