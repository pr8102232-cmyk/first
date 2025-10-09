// // Resume Booking Service
// // This service handles all resume booking related API calls and data management

// export interface ResumeBooking {
//   id: number;
//   date: string;
//   status: 'confirmed' | 'cancelled' | 'pending';
//   bookedAt: string;
//   notes?: string;
//   userId?: string;
// }

// export interface PremiumSubscription {
//   type: string;
//   startDate: string;
//   endDate: string;
//   isActive: boolean;
//   features: string[];
// }

// // Mock API functions - replace with actual API calls
// export const resumeBookingService = {
//   // Get user's resume bookings
//   getResumeBookings: async (userId: string): Promise<ResumeBooking[]> => {
//     // Mock API call
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         resolve([
//           {
//             id: 1,
//             date: '2024-12-15',
//             status: 'confirmed',
//             bookedAt: '2024-11-15T10:30:00Z',
//             notes: 'Resume access booking',
//             userId
//           }
//         ]);
//       }, 500);
//     });
//   },

//   // Book resume access
//   bookResumeAccess: async (bookingData: {
//     date: string;
//     notes?: string;
//     userId: string;
//   }): Promise<ResumeBooking> => {
//     // Mock API call
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         const newBooking: ResumeBooking = {
//           id: Date.now(),
//           date: bookingData.date,
//           status: 'confirmed',
//           bookedAt: new Date().toISOString(),
//           notes: bookingData.notes,
//           userId: bookingData.userId
//         };
//         resolve(newBooking);
//       }, 1000);
//     });
//   },

//   // Cancel resume booking
//   cancelResumeBooking: async (bookingId: number): Promise<boolean> => {
//     // Mock API call
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         resolve(true);
//       }, 500);
//     });
//   },

//   // Get premium subscription details
//   getPremiumSubscription: async (userId: string): Promise<PremiumSubscription> => {
//     // Mock API call
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         resolve({
//           type: 'Premium Plan',
//           startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
//           endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
//           isActive: true,
//           features: ['Resume Access', 'Priority Support', 'Advanced Analytics', 'Mock Interviews']
//         });
//       }, 300);
//     });
//   },

//   // Update premium subscription
//   updatePremiumSubscription: async (subscriptionData: Partial<PremiumSubscription>): Promise<PremiumSubscription> => {
//     // Mock API call
//     return new Promise((resolve) => {
//       setTimeout(() => {
//         resolve({
//           type: 'Premium Plan',
//           startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
//           endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
//           isActive: true,
//           features: ['Resume Access', 'Priority Support', 'Advanced Analytics', 'Mock Interviews'],
//           ...subscriptionData
//         });
//       }, 500);
//     });
//   }
// };

// // Utility functions for date validation
// export const dateValidationUtils = {
//   // Check if date is within premium subscription period
//   isDateInPremiumPeriod: (date: Date, subscription: PremiumSubscription): boolean => {
//     const startDate = new Date(subscription.startDate);
//     const endDate = new Date(subscription.endDate);
//     return date >= startDate && date <= endDate;
//   },

//   // Check if date is not in the past
//   isDateNotInPast: (date: Date): boolean => {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     return date >= today;
//   },

//   // Check if date is selectable for booking
//   isDateSelectable: (date: Date, subscription: PremiumSubscription): boolean => {
//     return dateValidationUtils.isDateInPremiumPeriod(date, subscription) && 
//            dateValidationUtils.isDateNotInPast(date);
//   },

//   // Get available dates for booking (next 30 days within premium period)
//   getAvailableDates: (subscription: PremiumSubscription): Date[] => {
//     const availableDates: Date[] = [];
//     const today = new Date();
//     const endDate = new Date(subscription.endDate);
    
//     for (let d = new Date(today); d <= endDate && d <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000); d.setDate(d.getDate() + 1)) {
//       if (dateValidationUtils.isDateSelectable(new Date(d), subscription)) {
//         availableDates.push(new Date(d));
//       }
//     }
    
//     return availableDates;
//   }
// };

// // Error handling
// export class ResumeBookingError extends Error {
//   constructor(message: string, public code?: string) {
//     super(message);
//     this.name = 'ResumeBookingError';
//   }
// }

// // Constants
// export const RESUME_BOOKING_CONSTANTS = {
//   MAX_BOOKINGS_PER_MONTH: 5,
//   MIN_BOOKING_ADVANCE_HOURS: 24,
//   MAX_BOOKING_ADVANCE_DAYS: 30,
//   BOOKING_DURATION_HOURS: 2,
//   SUPPORT_EMAIL: 'support@firstjob.com',
//   SUPPORT_PHONE: '+1-800-FIRSTJOB'
// };



