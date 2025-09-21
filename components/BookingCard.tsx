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
        return base + 'border-red-500 animate-pulse';
      case 'in-progress':
        return base + 'border-green-500';
      case 'completed':
        return base + 'border-slate-600 opacity-60';
      case 'scheduled':
      default:
        return base + 'border-cyan-500';
    }
  }, [status]);
  
  const statusPill = useMemo(() => {
    let base = 'text-xs font-semibold px-3 py-1 rounded-full ';
     switch (status) {
      case 'upcoming':
        return base + 'bg-red-500 text-white';
      case 'in-progress':
        return base + 'bg-green-500 text-white';
      case 'completed':
        return base + 'bg-slate-600 text-slate-200';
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
      <div className="flex justify-between items-start">
        <div className="flex items-center">
            <span className="mr-4 text-2xl font-black text-cyan-400 bg-slate-900 w-12 h-12 flex items-center justify-center rounded-full border-2 border-slate-700">
                {index + 1}
            </span>
            <div>
                 <h3 className="text-xl font-bold text-slate-100 flex items-center"><BarberIcon/>{booking.barber}</h3>
            </div>
        </div>
        <div className="flex items-center space-x-3">
            <span className={statusPill}>{status.replace('-', ' ').toUpperCase()}</span>
            <button
                onClick={() => onDelete(booking.id)}
                className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-full hover:bg-slate-700"
                aria-label="Delete booking"
            >
                <TrashIcon />
            </button>
        </div>
      </div>
      <div className="mt-4 pl-16 text-slate-300 space-y-2">
        <p className="flex items-center"><CalendarIcon />{formattedDate}</p>
        <p className="flex items-center"><ClockIcon />{formattedTime}</p>
      </div>
    </div>
  );
};

export default BookingCard;