import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';
import * as authCtrl from '../controllers/authController.js';
import * as locCtrl from '../controllers/locationController.js';
import * as reelCtrl from '../controllers/reelController.js';
import * as tripCtrl from '../controllers/tripController.js';
import * as userCtrl from '../controllers/userController.js';
import * as adminCtrl from '../controllers/adminController.js';
import * as hotelCtrl from '../controllers/hotelController.js';
import * as bookingCtrl from '../controllers/bookingController.js';
import * as busCtrl from '../controllers/busController.js';
import * as attractionBookingCtrl from '../controllers/attractionBookingController.js';

const router = Router();

// --- Auth Routes ---
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', authenticate, authCtrl.getMe);

// --- Location Routes ---
router.get('/locations', locCtrl.getLocations);
router.get('/locations/:id', validateObjectId, locCtrl.getLocationById);
router.post('/locations', authenticate, requireRole(['admin']), locCtrl.createLocation);
router.put('/locations/:id', authenticate, requireRole(['admin']), validateObjectId, locCtrl.updateLocation);
router.delete('/locations/:id', authenticate, requireRole(['admin']), validateObjectId, locCtrl.deleteLocation);
router.post('/locations/:id/reviews', authenticate, validateObjectId, locCtrl.createReview);

// --- Reel Routes ---
router.get('/reels', reelCtrl.getReels);
router.post('/reels', authenticate, requireRole(['traveler', 'admin']), reelCtrl.createReel);
router.post('/reels/:id/like', authenticate, validateObjectId, reelCtrl.toggleLike);
router.post('/reels/:id/save', authenticate, validateObjectId, reelCtrl.toggleSaveLocation);
router.delete('/reels/:id', authenticate, validateObjectId, reelCtrl.deleteReel);

// --- Trip Routes ---
router.get('/trips', authenticate, tripCtrl.getTrips);
router.post('/trips', authenticate, tripCtrl.createTrip);
router.get('/trips/:id', authenticate, validateObjectId, tripCtrl.getTripById);
router.put('/trips/:id', authenticate, validateObjectId, tripCtrl.updateTrip);
router.delete('/trips/:id', authenticate, validateObjectId, tripCtrl.deleteTrip);
router.put('/trips/:id/itinerary', authenticate, validateObjectId, tripCtrl.updateItinerary);
router.post('/trips/:id/collaborators', authenticate, validateObjectId, tripCtrl.addCollaborator);
router.post('/trips/:id/expenses', authenticate, validateObjectId, tripCtrl.addExpense);
router.delete('/trips/:id/expenses/:expenseId', authenticate, validateObjectId, tripCtrl.deleteExpense);

// --- Hotel & Booking Routes ---
router.get('/hotels', hotelCtrl.getHotels);
router.get('/hotels/:id', validateObjectId, hotelCtrl.getHotelById);
router.post('/hotels', authenticate, requireRole(['admin']), hotelCtrl.createHotel);
router.get('/bookings', authenticate, bookingCtrl.getBookings);
router.post('/bookings', authenticate, bookingCtrl.createBooking);
router.post('/bookings/:id/cancel', authenticate, validateObjectId, bookingCtrl.cancelBooking);

// --- Bus & Coach Booking Routes ---
router.get('/buses', busCtrl.getBuses);
router.get('/buses/bookings', authenticate, busCtrl.getBusBookings);
router.post('/buses/bookings', authenticate, busCtrl.createBusBooking);
router.post('/buses/bookings/:id/cancel', authenticate, validateObjectId, busCtrl.cancelBusBooking);

// --- User Profile Routes ---
router.get('/users/profile/:id?', authenticate, validateObjectId, userCtrl.getUserProfile);
router.get('/users/saved-places', authenticate, userCtrl.getSavedPlaces);
router.put('/users/profile', authenticate, userCtrl.updateProfile);
router.post('/users/redeem-points', authenticate, userCtrl.redeemPoints);

// --- Attraction Booking Routes ---
router.get('/attraction-bookings', authenticate, attractionBookingCtrl.getAttractionBookings);
router.post('/attraction-bookings', authenticate, attractionBookingCtrl.createAttractionBooking);
router.post('/attraction-bookings/:id/cancel', authenticate, validateObjectId, attractionBookingCtrl.cancelAttractionBooking);

// --- Admin Panel Routes ---
router.get('/admin/users', authenticate, requireRole(['admin']), adminCtrl.getAllUsers);
router.put('/admin/users/:id/role', authenticate, requireRole(['admin']), validateObjectId, adminCtrl.changeUserRole);
router.delete('/admin/users/:id/ban', authenticate, requireRole(['admin']), validateObjectId, adminCtrl.banUser);
router.get('/admin/analytics', authenticate, requireRole(['admin']), adminCtrl.getAnalytics);

export default router;

