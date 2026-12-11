const mongoose = require('mongoose');
const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 500 },
  category: { type: String, required: true, enum: ['AC Repair', 'Plumbing', 'Electrical Repair', 'Home Cleaning', 'Other'] },
  price: { type: Number, required: true, min: 0 },
  availability: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Service', serviceSchema);
