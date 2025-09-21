
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Booking } from './types';
import BookingInput from './components/BookingInput';
import BookingList from './components/BookingList';
import CalendarView from './components/CalendarView';
import { parseBookingMessage } from './services/bookingService';
import { generatePdfReport } from './services/pdfService';
import { restoreBookingsFromPdf } from './services/pdfRestoreService';
import SortControls, { SortKey, SortOrder } from './components/SortControls';
import RestorePreviewModal from './components/RestorePreviewModal';
import NotificationControl from './components/NotificationControl';
import { useToast } from './hooks/useToast';
import { useNotifications } from './hooks/useNotifications';
import { ToastContainer } from './components/Toast';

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
  const [sortKey, setSortKey] = useState<SortKey>('dateTime');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [bookingsToRestore, setBookingsToRestore] = useState<Booking[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toasts, showToast, removeToast } = useToast();
  const { permission, requestPermission, sendBookingNotification } = useNotifications();


  useEffect(() => {
    localStorage.setItem('saloonBookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      const bookingsToNotify = bookings.filter(booking => {
          const diffMinutes = (booking.dateTime.getTime() - now.getTime()) / 1000 / 60;
          return diffMinutes > 9.9 && diffMinutes <= 10 && !booking.reminderSent;
      });

      if (bookingsToNotify.length > 0) {
          bookingsToNotify.forEach(booking => {
              console.log(`Sending reminder for booking ID: ${booking.id}`);
              sendBookingNotification(booking);
          });
          
          setBookings(prevBookings => {
              const notifiedIds = new Set(bookingsToNotify.map(b => b.id));
              return prevBookings.map(b => 
                  notifiedIds.has(b.id) ? { ...b, reminderSent: true } : b
              );
          });
      }

    }, 5000);

    return () => clearInterval(timer);
  }, [bookings, sendBookingNotification]);

  const handleAddBooking = useCallback((message: string) => {
    const parsedData = parseBookingMessage(message);
    if (parsedData) {
      const isDuplicate = bookings.some(b => 
        b.barber === parsedData.barber && 
        b.dateTime.getTime() === parsedData.dateTime.getTime()
      );

      if (isDuplicate) {
        showToast("Booking already exists! This is a duplicate entry.", 'error');
        return;
      }

      const newBooking: Booking = {
        id: new Date().toISOString() + Math.random(),
        ...parsedData,
        reminderSent: false,
      };
      setBookings(prev => 
        [...prev, newBooking]
      );
      showToast("Booking added successfully!", 'success');
    } else {
      showToast("Failed to parse booking message. Please check the format.", 'error');
    }
  }, [bookings, showToast]);
  
  const handleDeleteBooking = useCallback((id: string) => {
    setBookings(prev => prev.filter(booking => booking.id !== id));
    showToast("Booking deleted.", 'info');
  }, [showToast]);
  
  const todaysBookingsCount = useMemo(() => {
    const today = new Date();
    return bookings.filter(b =>
        b.dateTime.getFullYear() === today.getFullYear() &&
        b.dateTime.getMonth() === today.getMonth() &&
        b.dateTime.getDate() === today.getDate()
    ).length;
  }, [bookings]);

  const sortedAndFilteredBookings = useMemo(() => {
    const filtered = selectedDate
      ? bookings.filter(b => 
          b.dateTime.getFullYear() === selectedDate.getFullYear() &&
          b.dateTime.getMonth() === selectedDate.getMonth() &&
          b.dateTime.getDate() === selectedDate.getDate()
        )
      : bookings;

    const sorted = [...filtered].sort((a, b) => {
        if (sortKey === 'dateTime') {
            const val = a.dateTime.getTime() - b.dateTime.getTime();
            return sortOrder === 'asc' ? val : -val;
        }
        if (sortKey === 'barber') {
            const val = a.barber.localeCompare(b.barber);
            return sortOrder === 'asc' ? val : -val;
        }
        return 0;
    });

    return sorted;
  }, [bookings, selectedDate, sortKey, sortOrder]);


  const handleGenerateReport = () => {
    generatePdfReport(bookings, 'save');
  };

  const handleFileRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Please select a valid PDF file.', 'error');
      return;
    }

    try {
      const restoredBookings = await restoreBookingsFromPdf(file);
      
      if (restoredBookings && restoredBookings.length > 0) {
        setBookingsToRestore(restoredBookings);
      } else {
        showToast('Could not find booking data in PDF. Please use a report generated by this app.', 'error');
      }
    } catch (error) {
      console.error('Failed to restore from PDF:', error);
      showToast('An error occurred while restoring from the PDF.', 'error');
    } finally {
      if (event.target) {
        event.target.value = '';
      }
    }
  };
  
  const handleConfirmRestore = () => {
    if (bookingsToRestore) {
      setBookings(bookingsToRestore);
      setBookingsToRestore(null);
      showToast('Bookings restored successfully!', 'success');
    }
  };

  const handleCancelRestore = () => {
    setBookingsToRestore(null);
  };

  const handleEmailBackup = () => {
    if (bookings.length === 0) {
      showToast("No bookings to back up.", 'info');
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
      upcomingBookings.sort((a,b) => a.dateTime.getTime() - b.dateTime.getTime()).forEach(b => {
        body += `- ${b.dateTime.toLocaleString()}: ${b.barber}\n`;
      });
      body += '\n';
    }

    if (completedBookings.length > 0) {
      body += '--- Completed Bookings ---\n';
      // FIX: Corrected typo from `a.getTime()` to `a.dateTime.getTime()` to sort bookings correctly.
      completedBookings.sort((a,b) => b.dateTime.getTime() - a.dateTime.getTime()).forEach(b => {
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
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                 <button
                    onClick={handleGenerateReport}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out transform hover:scale-105"
                >
                    Generate PDF
                </button>
                 <button
                    onClick={handleEmailBackup}
                    className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out transform hover:scale-105"
                >
                    Email Backup
                </button>
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out transform hover:scale-105"
                >
                    Restore PDF
                </button>
                 <NotificationControl 
                    permission={permission} 
                    onRequest={requestPermission} 
                />
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  hidden 
                  accept=".pdf" 
                  onChange={handleFileRestore} 
                />
            </div>
             <SortControls
              sortKey={sortKey}
              sortOrder={sortOrder}
              todaysBookingCount={todaysBookingsCount}
              onSortKeyChange={setSortKey}
              onSortOrderChange={setSortOrder}
            />
            <BookingList 
              bookings={sortedAndFilteredBookings} 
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
      {bookingsToRestore && (
        <RestorePreviewModal 
          bookingsToRestore={bookingsToRestore}
          onConfirm={handleConfirmRestore}
          onCancel={handleCancelRestore}
        />
      )}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default App;
