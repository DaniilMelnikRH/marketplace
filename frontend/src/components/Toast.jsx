import React, { useState, useEffect } from 'react';
import Icon from './Icon';

const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const bgColors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500'
  };

  const icons = {
    success: <Icon name="check" className="w-5 h-5"></Icon>,
    error: <Icon name="exclamationTriangle" className="w-5 h-5"></Icon>,
    warning: <Icon name="exclamation" className="w-5 h-5"></Icon>,
    info: <Icon name="info" className="w-5 h-5"></Icon>
  };

  return (
    <div className="fixed top-20 right-4 z-50 animate-slide-in-right">
      <div className={`${bgColors[type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[280px] max-w-md`}>
          <span className="text-xl">{icons[type]}</span>
          <span className="flex-1 text-sm">{message}</span>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="text-white hover:text-gray-200 transition"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Toast;