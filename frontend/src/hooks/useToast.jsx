import React, { useState, useCallback, useRef } from 'react';
import Toast from '../components/Toast';

export const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const timeoutRef = useRef(null);

  const showToast = useCallback((message, type = 'success', duration = 3000) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    const id = Date.now();
    setToasts([{ id, message, type, duration }]);
    
    timeoutRef.current = setTimeout(() => {
      setToasts([]);
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const ToastContainer = useCallback(() => (
    <>
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </>
  ), [toasts, removeToast]);

  return { showToast, ToastContainer };
};