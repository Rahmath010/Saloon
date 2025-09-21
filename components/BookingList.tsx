import React from 'react';
import { Booking } from '../types';
import BookingCard from './BookingCard';

interface BookingListProps {
  bookings: Booking[];
  currentTime: Date;
  selectedDate: Date | null;
  onClearFilter: () => void;
  onDeleteBooking: (id: string) => void;
}

const BookingList: React.FC<BookingListProps> = ({ bookings, currentTime, selectedDate, onClearFilter, onDeleteBooking }) => {
  const title = selectedDate 
    ? `Bookings for ${selectedDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}` 
    : "All Current Bookings";

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-cyan-400">{title}</h2>
        {selectedDate && (
          <button 
            onClick={onClearFilter}
            className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
          >
            Show All
          </button>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-slate-400">
            {selectedDate ? "No bookings scheduled for this day." : "No bookings scheduled yet."}
          </p>
          {!selectedDate && <p className="text-slate-500 text-sm mt-2">Add a booking using the form above.</p>}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, index) => (
            <BookingCard 
              key={booking.id} 
              booking={booking} 
              currentTime={currentTime} 
              index={index} 
              onDelete={onDeleteBooking}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingList;