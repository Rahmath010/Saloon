import React from 'react';
import { Booking } from '../types';

interface RestorePreviewModalProps {
  bookingsToRestore: Booking[];
  onConfirm: () => void;
  onCancel: () => void;
}

const RestorePreviewModal: React.FC<RestorePreviewModalProps> = ({ bookingsToRestore, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-lg max-h-[80vh] flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-cyan-400">Restore Preview</h2>
        <p className="text-slate-400 mb-4">
          Found {bookingsToRestore.length} booking(s) in the PDF file. Review the data below. Restoring will
          <strong className="text-red-400"> overwrite all current bookings</strong>.
        </p>
        <div className="overflow-y-auto flex-grow bg-slate-900 p-4 rounded-md border border-slate-700">
          <ul className="space-y-3">
            {bookingsToRestore.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime()).map((booking) => (
              <li key={booking.id} className="text-slate-300 p-3 bg-slate-800 rounded-md">
                <p className="font-semibold text-white">Barber: {booking.barber}</p>
                <p className="text-sm">{booking.dateTime.toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    hour12: true,
                })}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6 flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-md transition duration-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-md transition duration-300"
          >
            Confirm & Overwrite
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestorePreviewModal;
