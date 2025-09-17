// server.js
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();
const twilio = require('twilio');

const User = require('./models/User');
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => console.log('MongoDB Connected...'))
  .catch(err => console.log(err));

// --- API ROUTES ---

// @route   POST /api/register
// @desc    Register a new user
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        const newUser = new User({ name, email, password });

        // Hash password before saving
        const salt = await bcrypt.genSalt(10);
        newUser.password = await bcrypt.hash(password, salt);

        await newUser.save();
        res.status(201).json({ msg: 'User registered successfully!' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/login
// @desc    Authenticate user and get token
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        // The payload for the token itself can remain minimal
        const payload = {
            user: {
                id: user.id
            },
        };

        // Sign the token
        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '5h' },
            (err, token) => {
                if (err) throw err;

                // --- THIS IS THE CORRECTED PART ---
                // We send back the token, but for the user object, we send the FULL profile.
                // We just exclude the password for security.
                const userProfile = {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    isProfileComplete: user.isProfileComplete,
                    stats: user.stats,
                    settings: user.settings,
                    emergencyContacts: user.emergencyContacts,
                    // Add any other fields you need on the frontend
                };

                res.json({ token, user: userProfile });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

const auth = require('./middleware/auth'); // Import the middleware

// @route   GET /api/profile
// @desc    Get current user's profile
// @access  Private
app.get('/api/profile', auth, async (req, res) => {
    try {
        // req.user.id is coming from the auth middleware token
        const user = await User.findById(req.user.id).select('-password -phoneOtp -phoneOtpExpires');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/profile
// @desc    Update user's profile (name and settings)
// @access  Private
app.put('/api/profile', auth, async (req, res) => {
    const { name, settings } = req.body;
    
    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: { name, settings } },
            { new: true }
        ).select('-password -phoneOtp -phoneOtpExpires');

        res.json(updatedUser);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/profile/send-otp
// @desc    Send OTP to user's phone number
// @access  Private
app.post('/api/profile/send-otp', auth, async (req, res) => {
    let { phoneNumber } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

    // --- 3. IMPORTANT: Format the phone number to E.164 format ---
    // Twilio requires numbers to be in the format: [+][country code][phone number]
    // Example for India: +919876543210
    if (!phoneNumber.startsWith('+')) {
        // Assuming Indian numbers if no country code is provided
        phoneNumber = `+91${phoneNumber}`;
    }

    try {
        // --- 4. Save the OTP to the user's document in the database ---
        await User.findByIdAndUpdate(req.user.id, {
            phoneNumber: phoneNumber, // Save the formatted number
            phoneOtp: otp,
            phoneOtpExpires: otpExpires,
            isPhoneVerified: false
        });

        // --- 5. Use the Twilio client to send the SMS ---
        await twilioClient.messages.create({
            body: `Your Sentinel verification code is: ${otp}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber
        });

        // --- 6. Remove the OTP from the response ---
        // Do NOT send the OTP back to the client anymore.
        res.json({ msg: 'OTP has been sent to your phone number.' });

    } catch (err) {
        console.error("Twilio Error:", err.message);
        res.status(500).send('Failed to send OTP. Please check the phone number and server logs.');
    }
});

// @route   POST /api/profile/verify-otp
// @desc    Verify the OTP and phone number
// @access  Private
app.post('/api/profile/verify-otp', auth, async (req, res) => {
    const { otp } = req.body;

    try {
        // 1. Find the user in the database
        const user = await User.findById(req.user.id);

        // 2. Check if the saved OTP is valid and hasn't expired
        if (!user || user.phoneOtp !== otp || user.phoneOtpExpires < Date.now()) {
            return res.status(400).json({ msg: 'OTP is invalid or has expired. Please try again.' });
        }

        // 3. If the OTP is correct, update the user's status
        user.isPhoneVerified = true;
        user.phoneOtp = undefined; // Clear the OTP for security
        user.phoneOtpExpires = undefined; // Clear the expiry date
        
        await user.save();

        res.json({ msg: 'Phone number verified successfully.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// In server.js, after your other profile routes

// @route   POST /api/profile/complete
// @desc    Complete a user's profile for the first time
// @access  Private
app.post('/api/profile/complete', auth, async (req, res) => {
    const { name, phoneNumber, otp } = req.body;

    if (!name || !phoneNumber || !otp) {
        return res.status(400).json({ msg: 'Please enter all fields, including the OTP.' });
    }

    try {
        const user = await User.findById(req.user.id);

        // --- OTP VERIFICATION LOGIC ---
        if (!user || user.phoneOtp !== otp || user.phoneOtpExpires < Date.now()) {
            return res.status(400).json({ msg: 'OTP is invalid or has expired. Please try again.' });
        }
        // -----------------------------

        // If OTP is correct, update the profile
        user.name = name;
        user.phoneNumber = phoneNumber;
        user.isPhoneVerified = true;
        user.isProfileComplete = true; // Set the main completion flag
        user.phoneOtp = undefined;      // Clear the OTP fields
        user.phoneOtpExpires = undefined;
        
        await user.save();

        res.json(user); // Return the newly completed and verified profile

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.post('/api/profile/contacts', auth, async (req, res) => {
    const { name, phoneNumber, relationship } = req.body;

    if (!name || !phoneNumber) {
        return res.status(400).json({ msg: 'Name and phone number are required.' });
    }

    try {
        const user = await User.findById(req.user.id);
        
        user.emergencyContacts.push({ name, phoneNumber, relationship });
        
        await user.save();
        res.json(user.emergencyContacts);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.put('/api/profile', auth, async (req, res) => {
    // Now accepts name and email
    const { name, email, settings } = req.body;
    
    try {
        const fieldsToUpdate = {};
        if (name) fieldsToUpdate.name = name;
        if (email) fieldsToUpdate.email = email;
        if (settings) fieldsToUpdate.settings = settings;

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: fieldsToUpdate },
            { new: true }
        ).select('-password -phoneOtp -phoneOtpExpires');

        res.json(updatedUser);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.post('/api/profile/update-phone', auth, async (req, res) => {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
        return res.status(400).json({ msg: 'Phone number and OTP are required.' });
    }

    try {
        const user = await User.findById(req.user.id);

        if (!user || user.phoneOtp !== otp || user.phoneOtpExpires < Date.now()) {
            return res.status(400).json({ msg: 'OTP is invalid or has expired.' });
        }

        // OTP is correct, update the phone number
        user.phoneNumber = phoneNumber;
        user.isPhoneVerified = true;
        user.phoneOtp = undefined;
        user.phoneOtpExpires = undefined;
        
        await user.save();

        res.json(user); // Return the updated user object

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

app.post('/api/profile/increment-trip', auth, async (req, res) => {
    try {
        // Find the user and atomically increment the safeTrips field by 1
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $inc: { 'stats.safeTrips': 1 } },
            { new: true } // This option returns the updated document
        ).select('-password');

        res.json(updatedUser); // Send the updated profile back
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));