import { createContext, useContext, useEffect, useState } from 'react';
import Toast from '../components/Toast';

const ToastContext = createContext({
  showToast: () => {},
});

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => {
      setMessage('');
    }, 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const showToast = (msg) => {
    setMessage(msg);
  };

  const hideToast = () => {
    setMessage('');
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Toast message={message} onClose={hideToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
