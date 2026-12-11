const router = require('express').Router();
const { createBooking, myBookings, allBookings, updateStatus, cancelBooking } = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.post('/', protect, createBooking);
router.get('/my', protect, myBookings);
router.get('/', protect, adminOnly, allBookings);
router.put('/:id/status', protect, adminOnly, updateStatus);
router.delete('/:id', protect, cancelBooking);
module.exports = router;
