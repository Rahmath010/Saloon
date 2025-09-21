import React from 'react';
import { ToastMessage } from '../hooks/useToast';

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: number) => void;
}

const toastTypeClasses = {
  success: 'bg-green-600 border-green-500',
  error: 'bg-red-600 border-red-500',
  info: 'bg-sky-600 border-sky-500',
};

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  return (
    <div 
      className={`animate-fade-in-right flex items-center justify-between p-4 rounded-lg shadow-2xl text-white border-l-4 ${toastTypeClasses[toast.type]}`}
      role="alert"
      aria-live="assertive"
    >
      <span className="mr-4">{toast.message}</span>
      <button 
        onClick={() => onClose(toast.id)} 
        className="ml-auto p-1 rounded-full hover:bg-black/20 transition-colors"
        aria-label="Close notification"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

interface ToastContainerProps {
    toasts: ToastMessage[];
    removeToast: (id: number) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, removeToast }) => {
    return (
        <div className="fixed bottom-5 right-5 z-[100] w-full max-w-sm space-y-3">
            {toasts.map(toast => (
                <Toast key={toast.id} toast={toast} onClose={removeToast} />
            ))}
        </div>
    );
};
