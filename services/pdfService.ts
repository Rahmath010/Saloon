import { Booking } from '../types';

// Let TypeScript know that jspdf is available globally from the CDN script
declare const jspdf: any;

export const generatePdfReport = (bookings: Booking[], outputType: 'save' | 'datauristring' = 'save'): string | void => {
  if (typeof jspdf === 'undefined') {
    alert('PDF generation library is not loaded.');
    return;
  }
  const { jsPDF } = jspdf;
  const doc = new jsPDF();
  const now = new Date();

  const completedBookings = bookings.filter(b => b.dateTime < now);
  const upcomingBookings = bookings.filter(b => b.dateTime >= now);
  
  doc.setFontSize(20);
  doc.text("Ahmed's Saloon Daily Report", 105, 20, { align: 'center' });
  doc.setFontSize(12);
  const generatedOnTime = now.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: true,
  });
  doc.text(`Generated on: ${generatedOnTime}`, 105, 30, { align: 'center' });

  let yPos = 50;

  const addSection = (title: string, data: Booking[]) => {
    if (data.length > 0) {
      doc.setFontSize(16);
      doc.text(title, 14, yPos);
      yPos += 10;
      doc.setFontSize(12);
      // Sort data for a cleaner report
      const sortedData = [...data].sort((a,b) => a.dateTime.getTime() - b.dateTime.getTime());
      sortedData.forEach(booking => {
        if (yPos > 280) {
          doc.addPage();
          yPos = 20;
        }
        const bookingTime = booking.dateTime.toLocaleString(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
          hour12: true,
        });
        const bookingText = `- ${bookingTime}: ${booking.barber}`;
        doc.text(bookingText, 14, yPos);
        yPos += 7;
      });
      yPos += 10;
    }
  };

  addSection("Completed Bookings", completedBookings);
  addSection("Upcoming & Advanced Bookings", upcomingBookings);

  if (bookings.length === 0) {
    doc.setFontSize(14);
    doc.text("No bookings to report.", 105, 60, { align: 'center'});
  }
  
  // Embed booking data in the PDF for restoration purposes
  const bookingsJson = JSON.stringify(bookings);
  doc.setProperties({
      title: "Ahmed's Saloon Daily Report",
      subject: `booking-data:${bookingsJson}`, // Prefix to identify our data
      author: "Saloon Booking Manager",
      creator: "Saloon Booking Manager"
  });


  if (outputType === 'save') {
    doc.save(`saloon_report_${now.toISOString().split('T')[0]}.pdf`);
  } else if (outputType === 'datauristring') {
    return doc.output('datauristring');
  }
};