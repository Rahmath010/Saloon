
import React, { useState } from 'react';

interface BookingInputProps {
  onAddBooking: (message: string) => void;
}

const BookingInput: React.FC<BookingInputProps> = ({ onAddBooking }) => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const exampleText = `Hello Ahmed's Saloon, I would like to confirm my booking:

Barber: Karim
Date: Saturday, September 20, 2025
Time: 09:30 AM

Thank you!`;

  const handleAddClick = () => {
    if (message.trim() === '') {
      setError('Please paste a booking message.');
      return;
    }
    onAddBooking(message);
    setMessage('');
    setError('');
  };

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-lg shadow-lg mb-8">
      <h2 className="text-2xl font-bold mb-4 text-cyan-400">Add New Booking</h2>
      <p className="text-slate-400 mb-4">Paste the WhatsApp booking message below.</p>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={exampleText}
        className="w-full h-40 p-3 bg-slate-900 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition duration-200 resize-none"
      />
      {error && <p className="text-red-400 mt-2">{error}</p>}
      <button
        onClick={handleAddClick}
        className="mt-4 w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out transform hover:scale-105"
      >
        Add Booking
      </button>
    </div>
  );
};

export default BookingInput;