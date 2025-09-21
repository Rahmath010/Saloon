import { useState, useEffect, useCallback } from 'react';
import { Booking } from '../types';

export const useNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        new Notification("Reminders Enabled!", {
          body: "You will now receive reminders for upcoming bookings.",
          icon: '/vite.svg'
        });
      }
    } else {
      console.error('This browser does not support desktop notification');
    }
  }, []);
  
  const sendBookingNotification = useCallback((booking: Booking) => {
    if (permission === 'granted') {
        const title = "Upcoming Booking Reminder";
        const body = `${booking.barber}'s appointment is in 10 minutes.`;
        new Notification(title, { body, icon: '/vite.svg' });
    }
  }, [permission]);

  return { permission, requestPermission, sendBookingNotification };
};
