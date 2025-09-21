import React, { useMemo } from 'react';
import { Booking } from '../types';

interface BookingCardProps {
  booking: Booking;
  currentTime: Date;
  index: number;
  onDelete: (id: string) => void;
}

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);


const BarberIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const BellIcon = () => (
    // FIX: Replaced invalid `title` prop with a `<title>` child element for accessibility.
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <title>Reminder sent</title>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);


const BookingCard: React.FC<BookingCardProps> = ({ booking, currentTime, index, onDelete }) => {

  const status = useMemo(() => {
    const diffMinutes = (booking.dateTime.getTime() - currentTime.getTime()) / 1000 / 60;
    
    if (diffMinutes > 0 && diffMinutes <= 10) return 'upcoming';
    if (diffMinutes <= 0 && diffMinutes > -30) return 'in-progress';
    if (diffMinutes > 10) return 'scheduled';
    return 'completed';
  }, [booking.dateTime, currentTime]);

  const cardClasses = useMemo(() => {
    let base = 'bg-slate-800 p-5 rounded-lg shadow-md transition-all duration-300 border-l-4 ';
    switch (status) {
      case 'upcoming':
        return base + 'border-yellow-400 animate-pulse-slow';
      case 'in-progress':
        return base + 'border-green-500';
      case 'completed':
        return base + 'border-red-500 opacity-60';
      case 'scheduled':
      default:
        return base + 'border-cyan-500';
    }
  }, [status]);
  
  const statusPill = useMemo(() => {
    let base = 'text-xs font-semibold px-3 py-1 rounded-full ';
     switch (status) {
      case 'upcoming':
        return base + 'bg-yellow-500 text-yellow-900';
      case 'in-progress':
        return base + 'bg-green-500 text-white';
      case 'completed':
        return base + 'bg-red-500 text-white';
      case 'scheduled':
      default:
        return base + 'bg-cyan-500 text-white';
    }
  }, [status])

  const formattedDate = booking.dateTime.toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  const formattedTime = booking.dateTime.toLocaleTimeString(undefined, {
    hour: '2-digit', minute: '2-digit', hour12: true
  });

  return (
    <div className={cardClasses}>
      <div className="grid grid-cols-[auto,1fr] gap-x-4 items-start">
        {/* Col 1: Index */}
        <span className="text-2xl font-black text-cyan-400 bg-slate-900 w-12 h-12 flex items-center justify-center rounded-full border-2 border-slate-700">
            {index + 1}
        </span>
        
        {/* Col 2: Main Content */}
        <div className="flex flex-col min-w-0">
            {/* Top row of content */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                <h3 className="text-xl font-bold text-slate-100 flex items-center break-words">
                    <BarberIcon/>
                    {booking.barber}
                </h3>
                <div className="flex items-center space-x-3 flex-shrink-0">
                    {booking.reminderSent && <BellIcon />}
                    <span className={statusPill}>{status.replace('-', ' ').toUpperCase()}</span>
                    <button
                        onClick={() => {
                          if (window.confirm("Are you sure you want to delete this booking?")) {
                            onDelete(booking.id);
                          }
                        }}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-full hover:bg-slate-700"
                        aria-label="Delete booking"
                    >
                        <TrashIcon />
                    </button>
                </div>
            </div>
            {/* Bottom row of content */}
            <div className="mt-2 text-slate-300 space-y-1">
                <p className="flex items-center"><CalendarIcon />{formattedDate}</p>
                <p className="flex items-center"><ClockIcon />{formattedTime}</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;