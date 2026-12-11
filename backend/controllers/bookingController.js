const Booking = require('../models/Booking');
const Service = require('../models/Service');

async function createBooking(req, res, next) {
  try {
    const {
      serviceId,
      description,
      bookingDate,
      bookingTime,
      aiCategory,
      aiIssue
    } = req.body;

    // Check required fields
    if (!serviceId || !description || !bookingDate || !bookingTime) {
      return res.status(400).json({
        message: 'Service, description, date and time are required'
      });
    }

    // Validate description
    if (description.trim().length < 5 || description.length > 1000) {
      return res.status(400).json({
        message: 'Description must be 5–1000 characters'
      });
    }

    // Validate booking date
    const date = new Date(bookingDate);

    if (
      Number.isNaN(date.getTime()) ||
      date < new Date(new Date().setHours(0, 0, 0, 0))
    ) {
      return res.status(400).json({
        message: 'Booking date must be today or later'
      });
    }

    // Validate booking time (HH:mm)
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (!timeRegex.test(bookingTime)) {
      return res.status(400).json({
        message: 'Invalid booking time (use HH:mm)'
      });
    }

    // Check service availability
    const service = await Service.findById(serviceId);

    if (!service || !service.availability) {
      return res.status(400).json({
        message: 'Selected service is unavailable'
      });
    }

    // Create booking
    const booking = await Booking.create({
      userId: req.user._id,
      serviceId,
      description: description.trim(),
      bookingDate: date,
      bookingTime,
      aiCategory: aiCategory || '',
      aiIssue: aiIssue || ''
    });

    await booking.populate('serviceId');

    return res.status(201).json(booking);

  } catch (err) {
    next(err);
  }
}

async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({
      userId: req.user._id
    })
      .populate('serviceId')
      .sort({ createdAt: -1 });

    res.json(bookings);

  } catch (err) {
    next(err);
  }
}

async function allBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('serviceId')
      .sort({ createdAt: -1 });

    res.json(bookings);

  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const allowed = [
      'Pending',
      'Confirmed',
      'In Progress',
      'Completed',
      'Cancelled'
    ];

    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({
        message: 'Invalid booking status'
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      });
    }

    res.json(booking);

  } catch (err) {
    next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      });
    }

    if (['Completed', 'Cancelled'].includes(booking.status)) {
      return res.status(400).json({
        message: 'Booking cannot be cancelled'
      });
    }

    booking.status = 'Cancelled';

    await booking.save();

    res.json(booking);

  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  myBookings,
  allBookings,
  updateStatus,
  cancelBooking
};