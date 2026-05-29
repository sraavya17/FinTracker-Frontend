import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { authService } from '../utils/api';

const Login = ({ onToggleAuth, onLoginSuccess, showToast }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Client-side validations
  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const data = await authService.login(email, password);
      // Save details to localStorage
      localStorage.setItem('fintracker_token', data.token);
      localStorage.setItem('fintracker_user', JSON.stringify({
        userId: data.userId,
        name: data.name,
        email: data.email,
        preferredCurrency: data.preferredCurrency
      }));

      showToast(`Welcome back, ${data.name}! Login successful.`, 'success');
      
      // Delay callback slightly to allow Toast to display
      setTimeout(() => {
        if (onLoginSuccess) onLoginSuccess(data);
      }, 1000);
      
    } catch (error) {
      console.error('Login error:', error);
      const errorMsg = error.response?.data?.message || 'Invalid email or password. Please try again.';
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container glass-panel animate-fade-in text-center">
      <h2 className="brand-title">Welcome Back</h2>
      <p className="brand-subtitle">Access your smart personal finance dashboard</p>

      <form onSubmit={handleSubmit} noValidate>
        {/* Email Field */}
        <div className="input-group-custom text-start">
          <Mail className="input-icon-left" />
          <input
            type="email"
            className={`form-control form-control-custom form-control-custom-with-icon ${errors.email ? 'border-danger' : ''}`}
            placeholder="Email Address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            disabled={isLoading}
          />
          {errors.email && (
            <div className="text-danger small mt-1 ps-1" style={{ fontSize: '0.8rem' }}>
              {errors.email}
            </div>
          )}
        </div>

        {/* Password Field */}
        <div className="input-group-custom text-start">
          <Lock className="input-icon-left" />
          <input
            type={showPassword ? 'text' : 'password'}
            className={`form-control form-control-custom form-control-custom-with-icon ${errors.password ? 'border-danger' : ''}`}
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors({ ...errors, password: '' });
            }}
            disabled={isLoading}
          />
          <button
            type="button"
            className="input-icon-right"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex="-1"
            disabled={isLoading}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
          {errors.password && (
            <div className="text-danger small mt-1 ps-1" style={{ fontSize: '0.8rem' }}>
              {errors.password}
            </div>
          )}
        </div>

        {/* Forgot Password Link (Visual placeholder for premium fidelity) */}
        <div className="d-flex justify-content-end mb-4">
          <a
            href="#forgot-password"
            className="toggle-auth-link"
            style={{ fontSize: '0.85rem' }}
            onClick={(e) => {
              e.preventDefault();
              showToast('Password recovery module coming soon!', 'info');
            }}
          >
            Forgot Password?
          </a>
        </div>

        {/* CTA Login Button */}
        <button type="submit" className="btn-auth-primary" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="spinner-border-sm animate-spin" size={18} style={{ animation: 'spin 1s linear infinite' }} />
              Verifying credentials...
            </>
          ) : (
            <>
              Sign In <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      {/* Switch to Registration */}
      <div className="mt-4 text-center" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        New to FinTracker?{' '}
        <a
          href="#register"
          className="toggle-auth-link"
          onClick={(e) => {
            e.preventDefault();
            if (onToggleAuth) onToggleAuth();
          }}
        >
          Create an Account
        </a>
      </div>
    </div>
  );
};

export default Login;
