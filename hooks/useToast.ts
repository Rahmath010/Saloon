import { useState, useCallback } from 'react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const newToast: ToastMessage = {
      id: Date.now(),
      message,
      type,
    };
    setToasts(prevToasts => [...prevToasts, newToast]);
    
    setTimeout(() => {
      setToasts(prevToasts => prevToasts.filter(t => t.id !== newToast.id));
    }, 4000); // Auto-dismiss after 4 seconds
  }, []);

  const removeToast = (id: number) => {
      setToasts(prevToasts => prevToasts.filter(t => t.id !== id));
  };

  return { toasts, showToast, removeToast };
};
