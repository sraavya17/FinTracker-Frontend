import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Loader2, CheckCircle2 } from 'lucide-react';
import { authService } from '../utils/api';

const Register = ({ onToggleAuth, showToast }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, text: 'Empty' });

  // Calculate password strength
  useEffect(() => {
    if (!password) {
      setPasswordStrength({ score: 0, text: 'Empty' });
      return;
    }

    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    let text = 'Weak';
    if (score >= 4) text = 'Strong';
    else if (score >= 2) text = 'Medium';

    setPasswordStrength({ score, text });
  }, [password]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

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

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await authService.register(name, email, password);
      showToast('Registration successful! Please sign in with your new credentials.', 'success');
      
      // Delay transitioning to login to let the user see the success toast
      setTimeout(() => {
        if (onToggleAuth) onToggleAuth();
      }, 1500);
      
    } catch (error) {
      console.error('Registration error:', error);
      const errorMsg = error.response?.data?.message || 'Email is already registered or server error occurred.';
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getStrengthBarClasses = (index) => {
    const { score } = passwordStrength;
    if (score === 0) return 'strength-segment';
    
    if (score <= 2) {
      return index === 0 ? 'strength-segment strength-weak' : 'strength-segment';
    } else if (score === 3) {
      return index <= 1 ? 'strength-segment strength-medium' : 'strength-segment';
    } else {
      return 'strength-segment strength-strong';
    }
  };

  return (
    <div className="auth-container glass-panel animate-fade-in text-center">
      <h2 className="brand-title">Create Account</h2>
      <p className="brand-subtitle">Start tracking and optimizing your net worth today</p>

      <form onSubmit={handleSubmit} noValidate>
        {/* Full Name Field */}
        <div className="input-group-custom text-start">
          <User className="input-icon-left" />
          <input
            type="text"
            className={`form-control form-control-custom form-control-custom-with-icon ${errors.name ? 'border-danger' : ''}`}
            placeholder="Full Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            disabled={isLoading}
          />
          {errors.name && (
            <div className="text-danger small mt-1 ps-1" style={{ fontSize: '0.8rem' }}>
              {errors.name}
            </div>
          )}
        </div>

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
        <div className="input-group-custom text-start mb-2">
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

        {/* Password Strength Indicator */}
        {password && (
          <div className="text-start mb-3 px-1">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <span className="small text-muted" style={{ fontSize: '0.75rem' }}>Password Strength:</span>
              <span 
                className="small font-weight-bold" 
                style={{ 
                  fontSize: '0.75rem',
                  color: passwordStrength.score <= 2 ? '#ef4444' : passwordStrength.score === 3 ? '#f59e0b' : '#10b981'
                }}
              >
                {passwordStrength.text}
              </span>
            </div>
            <div className="strength-bar-container">
              <div className={getStrengthBarClasses(0)}></div>
              <div className={getStrengthBarClasses(1)}></div>
              <div className={getStrengthBarClasses(2)}></div>
            </div>
          </div>
        )}

        {/* Confirm Password Field */}
        <div className="input-group-custom text-start mb-4">
          <Lock className="input-icon-left" />
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            className={`form-control form-control-custom form-control-custom-with-icon ${errors.confirmPassword ? 'border-danger' : ''}`}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
            }}
            disabled={isLoading}
          />
          <button
            type="button"
            className="input-icon-right"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            tabIndex="-1"
            disabled={isLoading}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
          {errors.confirmPassword && (
            <div className="text-danger small mt-1 ps-1" style={{ fontSize: '0.8rem' }}>
              {errors.confirmPassword}
            </div>
          )}
        </div>

        {/* CTA Register Button */}
        <button type="submit" className="btn-auth-primary" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="spinner-border-sm animate-spin" size={18} style={{ animation: 'spin 1s linear infinite' }} />
              Creating profile...
            </>
          ) : (
            <>
              Register Account <UserPlus size={18} />
            </>
          )}
        </button>
      </form>

      {/* Switch back to Login */}
      <div className="mt-4 text-center" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        Already have an account?{' '}
        <a
          href="#login"
          className="toggle-auth-link"
          onClick={(e) => {
            e.preventDefault();
            if (onToggleAuth) onToggleAuth();
          }}
        >
          Sign In Instead
        </a>
      </div>
    </div>
  );
};

export default Register;
