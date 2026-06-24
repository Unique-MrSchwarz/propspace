import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    if (!message) return;

    // Auto-dismiss notification after 3.5 seconds
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    // Memory Cleanup: clear timer when component unmounts
    return () => {
      clearTimeout(timer);
    };
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="toast-container">
      <div className={`toast-box ${type}`}>
        <span style={{ fontSize: '1.2rem', display: 'inline-block', lineHeight: 1 }}>
          {type === 'success' ? '🔹' : type === 'error' ? '🔺' : 'ℹ️'}
        </span>
        <div className="toast-message">{message}</div>
        <button className="toast-close-btn" onClick={onClose} aria-label="Close message">
          &times;
        </button>
      </div>
    </div>
  );
};

export default Toast;
