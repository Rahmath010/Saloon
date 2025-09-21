
import { Booking } from '../types';

export const parseBookingMessage = (message: string): Omit<Booking, 'id'> | null => {
  try {
    const barberMatch = message.match(/Barber:\s*(.*)/i);
    const dateMatch = message.match(/Date:\s*(.*)/i);
    const timeMatch = message.match(/Time:\s*(.*)/i);

    if (!barberMatch || !dateMatch || !timeMatch) {
      return null;
    }

    const barber = barberMatch[1].trim();
    // Remove day of the week, e.g., "Saturday, "
    const dateString = dateMatch[1].trim().replace(/^\w+,\s*/, '');
    const timeString = timeMatch[1].trim();

    const dateTime = new Date(`${dateString} ${timeString}`);
    
    // Check if the date is valid
    if (isNaN(dateTime.getTime())) {
      console.error("Invalid date created from strings:", { dateString, timeString });
      return null;
    }
    
    return { barber, dateTime };
  } catch (error) {
    console.error("Error parsing booking message:", error);
    return null;
  }
};
