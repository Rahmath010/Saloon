import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Booking } from './types';
import BookingInput from './components/BookingInput';
import BookingList from './components/BookingList';
import CalendarView from './components/CalendarView';
import { parseBookingMessage } from './services/bookingService';
import { generatePdfReport } from './services/pdfService';

const App: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const storedBookings = localStorage.getItem('saloonBookings');
      if (storedBookings) {
        return JSON.parse(storedBookings).map((b: any) => ({
          ...b,
          dateTime: new Date(b.dateTime),
        }));
      }
    } catch (error) {
      console.error("Failed to load bookings from localStorage", error);
    }
    return [];
  });
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('saloonBookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      // --- PDF Generation Logic ---
      const lastPdfDate = localStorage.getItem('lastPdfDate');
      const todayStr = now.toISOString().split('T')[0];
      if (now.getHours() === 23 && now.getMinutes() === 0 && lastPdfDate !== todayStr) {
        console.log("Generating nightly PDF report...");
        generatePdfReport(bookings);
        localStorage.setItem('lastPdfDate', todayStr);
      }

    }, 5000);

    return () => clearInterval(timer);
  }, [bookings]);

  const handleAddBooking = useCallback((message: string) => {
    const parsedData = parseBookingMessage(message);
    if (parsedData) {
      const isDuplicate = bookings.some(b => 
        b.barber === parsedData.barber && 
        b.dateTime.getTime() === parsedData.dateTime.getTime()
      );

      if (isDuplicate) {
        alert("Booking already exists! This is a duplicate entry.");
        return;
      }

      const newBooking: Booking = {
        id: new Date().toISOString() + Math.random(),
        ...parsedData,
        reminderSent: false, // reminderSent is no longer used, but keeping for data consistency
      };
      setBookings(prev => 
        [...prev, newBooking].sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime())
      );
    } else {
      alert("Failed to parse booking message. Please check the format.");
    }
  }, [bookings]);
  
  const handleDeleteBooking = (id: string) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      setBookings(prev => prev.filter(booking => booking.id !== id));
    }
  };
  
  const filteredBookings = useMemo(() => {
    if (!selectedDate) {
        return bookings;
    }
    return bookings.filter(b => 
        b.dateTime.getFullYear() === selectedDate.getFullYear() &&
        b.dateTime.getMonth() === selectedDate.getMonth() &&
        b.dateTime.getDate() === selectedDate.getDate()
    );
  }, [bookings, selectedDate]);


  const handleGenerateReport = () => {
    generatePdfReport(bookings, 'save');
  };

  const handleEmailBackup = () => {
    if (bookings.length === 0) {
      alert("No bookings to back up.");
      return;
    }

    const email = 'ahmednadeem1hallaq@gmail.com';
    const subject = `Booking Backup Report - ${new Date().toLocaleDateString()}`;
    
    const now = new Date();
    const completedBookings = bookings.filter(b => b.dateTime < now);
    const upcomingBookings = bookings.filter(b => b.dateTime >= now);

    let body = `Hello Ahmed's Saloon,\n\nHere is your booking backup generated on ${now.toLocaleString()}:\n\n`;

    if (upcomingBookings.length > 0) {
      body += '--- Upcoming & Advanced Bookings ---\n';
      upcomingBookings.forEach(b => {
        body += `- ${b.dateTime.toLocaleString()}: ${b.barber}\n`;
      });
      body += '\n';
    }

    if (completedBookings.length > 0) {
      body += '--- Completed Bookings ---\n';
      // Show most recent completed first
      completedBookings.reverse().forEach(b => {
        body += `- ${b.dateTime.toLocaleString()}: ${b.barber}\n`;
      });
      body += '\n';
    }
    
    if (bookings.length === 0) {
        body += "No bookings to report.\n\n";
    }

    body += 'Thank you.';

    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    window.location.href = mailtoLink;
  };


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
            Ahmed's Saloon Booking Manager
          </h1>
          <p className="text-slate-400 mt-2">Your automated booking assistant.</p>
        </header>

        <main>
          <BookingInput onAddBooking={handleAddBooking} />
          
          <CalendarView 
            bookings={bookings}
            currentMonth={currentMonth}
            setCurrentMonth={setCurrentMonth}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
          />

          <div className="mt-8">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                 <button
                    onClick={handleGenerateReport}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out transform hover:scale-105"
                >
                    Generate PDF Report
                </button>
                 <button
                    onClick={handleEmailBackup}
                    className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out transform hover:scale-105"
                >
                    Email Backup
                </button>
            </div>
            <BookingList 
              bookings={filteredBookings} 
              currentTime={currentTime} 
              selectedDate={selectedDate}
              onClearFilter={() => setSelectedDate(null)}
              onDeleteBooking={handleDeleteBooking}
            />
          </div>
        </main>
        
        <footer className="text-center mt-12 text-slate-500">
            <p>&copy; {new Date().getFullYear()} Ahmed's Saloon. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;