const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },

  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },

  bookingDate: {
    type: Date,
    required: true
  },

  bookingTime: {
    type: String,
    required: true,
    match: /^([01]\d|2[0-3]):([0-5]\d)$/
  },

  status: {
    type: String,
    enum: [
      'Pending',
      'Confirmed',
      'In Progress',
      'Completed',
      'Cancelled'
    ],
    default: 'Pending'
  },

  aiCategory: {
    type: String,
    default: ''
  },

  aiIssue: {
    type: String,
    default: ''
  }

}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);