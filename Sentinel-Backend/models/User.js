// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    
    // --- NEW PROFILE FIELDS ---
    phoneNumber: { type: String, default: '' },
    isPhoneVerified: { type: Boolean, default: false },
    phoneOtp: { type: String },
    phoneOtpExpires: { type: Date },

    stats: {
        safeTrips: { type: Number, default: 0 },
        reportsMade: { type: Number, default: 0 },
        safetyRating: { type: Number, default: 5.0 }
    },
    settings: {
        notificationsEnabled: { type: Boolean, default: true },
        locationSharing: { type: Boolean, default: true },
        emergencyAlerts: { type: Boolean, default: true }
    },isProfileComplete: { type: Boolean, default: false } ,

    emergencyContacts: [{
        name: { type: String, required: true },
        phoneNumber: { type: String, required: true },
        relationship: { type: String } // e.g., "Mother", "Friend"
    }]
});

module.exports = mongoose.model('User', UserSchema);