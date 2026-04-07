const mongoose = require('mongoose');

const alertSchema = mongoose.Schema({
    city: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    temperature: { type: Number, required: true },
    rain: { type: Number, default: 0 },
    wind: { type: Number, required: true },
    severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
    message: { type: String, required: true },
    usersNotified: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
});

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;
