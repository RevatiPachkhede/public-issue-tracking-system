const express = require('express');
const router = express.Router();
const axios = require('axios');
const multer = require('multer');
const path = require('path');
const Complaint = require('../models/Complaint');
const auth = require('../middleware/auth');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Helper for Duplicate Detection (Haversine formula approx)
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// GET /complaints
router.get('/', async (req, res) => {
  try {
    const complaints = await Complaint.find().populate('user', 'name').sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /complaint (Protected)
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const lat = parseFloat(req.body.lat);
    const lng = parseFloat(req.body.lng);

    // Some frontends stringify lat/lng, or they might be missing
    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ message: 'Invalid location provided' });
    }

    // Basic Duplicate Detection (within ~50 meters)
    const recentComplaints = await Complaint.find({ status: { $in: ['Open', 'In Progress'] } });
    const isDuplicate = recentComplaints.some(c => {
      // Return true if distance is < 0.05 km (50 meters)
      return getDistance(lat, lng, c.location.lat, c.location.lng) < 0.05;
    });

    if (isDuplicate) {
      return res.status(409).json({ message: 'A similar issue at this location is already being tracked.' });
    }

    let category = 'Unclassified';
    let priority = 'Medium';

    // Call ML service for classification
    try {
      const mlResponse = await axios.post(`${ML_SERVICE_URL}/analyze`, {
        text: `${title}. ${description}`
      });
      category = mlResponse.data.category;
      priority = mlResponse.data.priority;
    } catch (mlError) {
      console.error('ML Service Error:', mlError.message);
    }

    // Process uploaded file
    let imageUrl = req.body.imageUrl || null; // fallback to base64 if sent
    if (req.file) {
      imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    const complaint = new Complaint({
      title,
      description,
      category,
      priority,
      location: { lat, lng },
      imageUrl,
      user: req.user.id
    });

    const savedComplaint = await complaint.save();
    
    // Broadcast new complaint via Socket.io
    const populatedComplaint = await savedComplaint.populate('user', 'name');
    req.io.emit('newComplaint', populatedComplaint);
    
    res.status(201).json(populatedComplaint);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
});

// Update complaint status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    
    // Broadcast update via Socket.io
    req.io.emit('updateComplaint', complaint);
    
    res.json(complaint);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
