import React from 'react';

interface NotificationControlProps {
  permission: NotificationPermission;
  onRequest: () => void;
}

const NotificationControl: React.FC<NotificationControlProps> = ({ permission, onRequest }) => {
  const BellIcon = () => (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
  );
  
  const buttonContent = {
    default: {
      text: "Enable Reminders",
      className: "bg-amber-600 hover:bg-amber-700",
      disabled: false,
    },
    granted: {
      text: "Reminders Enabled",
      className: "bg-green-700 cursor-not-allowed",
      disabled: true,
    },
    denied: {
      text: "Reminders Blocked",
      className: "bg-red-800 cursor-not-allowed",
      disabled: true,
    },
  };

  const current = buttonContent[permission];

  return (
    <button
      onClick={onRequest}
      disabled={current.disabled}
      className={`w-full text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out ${current.className} ${!current.disabled ? 'transform hover:scale-105' : ''}`}
    >
        <BellIcon/>
        {current.text}
    </button>
  );
};

export default NotificationControl;
