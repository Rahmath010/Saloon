import { Booking } from '../types';

// Let TypeScript know about pdfjsLib from the CDN
declare const pdfjsLib: any;

export const restoreBookingsFromPdf = async (file: File): Promise<Booking[] | null> => {
    if (typeof pdfjsLib === 'undefined') {
        alert('PDF processing library is not loaded.');
        return null;
    }
    // Set the worker source for pdf.js to the CDN
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js`;

    const fileReader = new FileReader();

    return new Promise((resolve, reject) => {
        fileReader.onload = async (event) => {
            if (!event.target?.result) {
                return reject('Could not read file');
            }
            
            try {
                const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
                const pdf = await pdfjsLib.getDocument(typedarray).promise;
                const metadata = await pdf.getMetadata();

                const subject = metadata?.info?.Subject;

                if (subject && subject.startsWith('booking-data:')) {
                    const jsonString = subject.substring('booking-data:'.length);
                    const parsedBookings = JSON.parse(jsonString);
                    
                    // Re-hydrate date objects from string representation
                    const bookings: Booking[] = parsedBookings.map((b: any) => ({
                        ...b,
                        dateTime: new Date(b.dateTime),
                    }));

                    resolve(bookings);
                } else {
                    resolve(null); // No valid data found in the PDF metadata
                }
            } catch (error) {
                console.error('Error parsing PDF for booking data:', error);
                reject(error);
            }
        };
        
        fileReader.onerror = () => {
            reject('Error reading file');
        };

        fileReader.readAsArrayBuffer(file);
    });
};
