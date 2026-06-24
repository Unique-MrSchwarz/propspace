const express = require('express');
const {
  getProperties,
  getMyProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
} = require('../controllers/propertyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public Routes
router.get('/', getProperties);

// Private Routes (Require Token Guard)
router.get('/my-listings', protect, getMyProperties);

// Public Single Property details (placed after /my-listings to prevent routing conflicts)
router.get('/:id', getPropertyById);

// Private Mutation Routes (Require Token Guard)
router.post('/', protect, createProperty);
router.put('/:id', protect, updateProperty);
router.delete('/:id', protect, deleteProperty);

module.exports = router;
