import React from 'react';

export type SortKey = 'dateTime' | 'barber';
export type SortOrder = 'asc' | 'desc';

interface SortControlsProps {
  sortKey: SortKey;
  sortOrder: SortOrder;
  todaysBookingCount: number;
  onSortKeyChange: (key: SortKey) => void;
  onSortOrderChange: (order: SortOrder) => void;
}

const SortControls: React.FC<SortControlsProps> = ({
  sortKey,
  sortOrder,
  todaysBookingCount,
  onSortKeyChange,
  onSortOrderChange,
}) => {
  return (
    <div className="bg-slate-800 p-4 rounded-lg shadow-lg mb-4 flex justify-between items-center flex-wrap gap-4">
      <div>
        <span className="text-slate-300">Today's Bookings: </span>
        <span className="font-bold text-cyan-400 text-lg">{todaysBookingCount}</span>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
        <label htmlFor="sort-key" className="text-slate-300">Sort by:</label>
        <select
          id="sort-key"
          value={sortKey}
          onChange={(e) => onSortKeyChange(e.target.value as SortKey)}
          className="bg-slate-700 border border-slate-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
        >
          <option value="dateTime">Date</option>
          <option value="barber">Barber</option>
        </select>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onSortOrderChange('asc')}
            className={`p-2 rounded-md transition-colors ${sortOrder === 'asc' ? 'bg-cyan-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
            aria-label="Sort ascending"
            title="Sort ascending"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M3 3a1 1 0 000 2h11a1 1 0 100-2H3zM3 7a1 1 0 000 2h5a1 1 0 000-2H3zM3 11a1 1 0 100 2h4a1 1 0 100-2H3zM13 16a1 1 0 102 0v-5.586l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 101.414 1.414L13 10.414V16z" />
            </svg>
          </button>
          <button
            onClick={() => onSortOrderChange('desc')}
            className={`p-2 rounded-md transition-colors ${sortOrder === 'desc' ? 'bg-cyan-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
            aria-label="Sort descending"
            title="Sort descending"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M3 3a1 1 0 000 2h11a1 1 0 100-2H3zM3 7a1 1 0 000 2h5a1 1 0 000-2H3zM3 11a1 1 0 100 2h4a1 1 0 100-2H3zM13 4a1 1 0 00-1 1v5.586L10.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L13 10.586V5a1 1 0 00-1-1z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SortControls;
