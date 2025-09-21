import React, { useMemo } from 'react';
import { Booking } from '../types';

interface CalendarViewProps {
  bookings: Booking[];
  currentMonth: Date;
  setCurrentMonth: (date: Date) => void;
  selectedDate: Date | null;
  onDateSelect: (date: Date | null) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  bookings,
  currentMonth,
  setCurrentMonth,
  selectedDate,
  onDateSelect,
}) => {
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const { days, firstDayOfMonth } = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));
    return { days, firstDayOfMonth };
  }, [currentMonth]);

  const bookingDays = useMemo(() => {
    const dates = new Set<string>();
    bookings.forEach(booking => {
      dates.add(booking.dateTime.toDateString());
    });
    return dates;
  }, [bookings]);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };
  
  const handleDateClick = (day: Date) => {
    // If the clicked day is already selected, deselect it
    if (selectedDate && day.toDateString() === selectedDate.toDateString()) {
        onDateSelect(null);
    } else {
        onDateSelect(day);
    }
  };

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-lg shadow-lg my-8">
      <div className="flex justify-between items-center mb-4">
        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-slate-700 transition-colors">
          &lt;
        </button>
        <h3 className="text-xl font-bold text-cyan-400">
          {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h3>
        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-slate-700 transition-colors">
          &gt;
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {daysOfWeek.map(day => (
          <div key={day} className="font-semibold text-slate-400 text-sm py-2">{day}</div>
        ))}
        {Array.from({ length: firstDayOfMonth.getDay() }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map(day => {
          const isToday = day.toDateString() === new Date().toDateString();
          const isSelected = selectedDate?.toDateString() === day.toDateString();
          const hasBooking = bookingDays.has(day.toDateString());

          let dayClasses = "relative w-10 h-10 flex items-center justify-center rounded-full cursor-pointer transition-colors duration-200 mx-auto ";
          if (isSelected) {
            dayClasses += 'bg-cyan-500 text-white font-bold';
          } else if (isToday) {
            dayClasses += 'bg-slate-700 text-cyan-300';
          } else {
            dayClasses += 'hover:bg-slate-700';
          }

          return (
            <div key={day.toISOString()} className={dayClasses} onClick={() => handleDateClick(day)}>
              <span>{day.getDate()}</span>
              {hasBooking && !isSelected && <div className="absolute bottom-1 w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;