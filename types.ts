export interface Booking {
  id: string;
  barber: string;
  dateTime: Date;
  reminderSent?: boolean;
}