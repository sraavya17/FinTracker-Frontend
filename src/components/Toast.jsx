import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';

const Toast = ({ message, type = 'info', onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const getToastStyle = () => {
    switch (type) {
      case 'success':
        return {
          borderLeft: '4px solid #10b981',
          bg: 'rgba(16, 185, 129, 0.1)',
          icon: <CheckCircle className="text-success" size={20} />,
        };
      case 'error':
        return {
          borderLeft: '4px solid #ef4444',
          bg: 'rgba(239, 68, 68, 0.1)',
          icon: <AlertTriangle className="text-danger" size={20} />,
        };
      default:
        return {
          borderLeft: '4px solid #f97316',
          bg: 'rgba(249, 115, 22, 0.1)',
          icon: <Info style={{ color: '#f97316' }} size={20} />,
        };
    }
  };

  const style = getToastStyle();

  return (
    <div
      className="glass-panel animate-fade-in position-fixed"
      style={{
        top: '20px',
        right: '20px',
        zIndex: 9999,
        padding: '1rem 1.25rem',
        borderRadius: '12px',
        maxWidth: '380px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        backgroundColor: 'rgba(18, 25, 41, 0.9)',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
        borderLeft: style.borderLeft,
      }}
    >
      <div style={{ flexShrink: 0 }}>{style.icon}</div>
      <div style={{ flexGrow: 1, color: '#f3f4f6', fontSize: '0.9rem', fontWeight: 500 }}>
        {message}
      </div>
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: '#9ca3af',
          padding: 0,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
        onMouseLeave={(e) => (e.currentTarget.style.color = '#9ca3af')}
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
