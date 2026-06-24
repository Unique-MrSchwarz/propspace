const Property = require('../models/Property');

// @desc    Get all properties (Public Feed with optional city and price filters)
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res, next) => {
  try {
    const { city, minPrice, maxPrice, search } = req.query;
    const filterQuery = {};

    // Filter by city (case-insensitive)
    if (city) {
      filterQuery.city = { $regex: city, $options: 'i' };
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      filterQuery.price = {};
      if (minPrice) {
        filterQuery.price.$gte = Number(minPrice);
      }
      if (maxPrice) {
        filterQuery.price.$lte = Number(maxPrice);
      }
    }

    // Filter by general search string (title or description)
    if (search) {
      filterQuery.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } }
      ];
    }

    const properties = await Property.find(filterQuery)
      .populate('author', 'username name email avatarUrl')
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json(properties);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's properties (Private Feed)
// @route   GET /api/properties/my-listings
// @access  Private
const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ author: req.user.id })
      .populate('author', 'username name email avatarUrl')
      .sort({ createdAt: -1 });
    
    res.status(200).json(properties);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single property by ID
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('author', 'username name email phone avatarUrl');

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.status(200).json(property);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a property listing
// @route   POST /api/properties
// @access  Private
const createProperty = async (req, res, next) => {
  const { title, description, price, city, country, propertyType, imageUrls } = req.body;

  try {
    // Validation
    if (!title || !description || price === undefined || !city || !country || !propertyType) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (Number(price) < 0) {
      return res.status(400).json({ message: 'Price cannot be a negative value' });
    }

    if (!['Apartment', 'House', 'Studio'].includes(propertyType)) {
      return res.status(400).json({ message: 'Property type must be Apartment, House, or Studio' });
    }

    // Clean image URLs (if provided, make sure they are strings)
    const cleanedImageUrls = Array.isArray(imageUrls)
      ? imageUrls.filter(url => typeof url === 'string' && url.trim() !== '')
      : [];

    const property = await Property.create({
      title,
      description,
      price: Number(price),
      city,
      country,
      propertyType,
      imageUrls: cleanedImageUrls,
      author: req.user.id
    });

    const populatedProperty = await Property.findById(property._id)
      .populate('author', 'username name email avatarUrl');

    res.status(201).json(populatedProperty);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a property listing
// @route   PUT /api/properties/:id
// @access  Private
const updateProperty = async (req, res, next) => {
  const { title, description, price, city, country, propertyType, imageUrls } = req.body;

  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Object Ownership Validation: check if user is the author
    if (property.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: You are not authorized to update this listing' });
    }

    // Validation for inputs if provided
    if (price !== undefined && Number(price) < 0) {
      return res.status(400).json({ message: 'Price cannot be a negative value' });
    }

    if (propertyType && !['Apartment', 'House', 'Studio'].includes(propertyType)) {
      return res.status(400).json({ message: 'Property type must be Apartment, House, or Studio' });
    }

    // Apply updates
    if (title !== undefined) property.title = title;
    if (description !== undefined) property.description = description;
    if (price !== undefined) property.price = Number(price);
    if (city !== undefined) property.city = city;
    if (country !== undefined) property.country = country;
    if (propertyType !== undefined) property.propertyType = propertyType;
    if (imageUrls !== undefined) {
      property.imageUrls = Array.isArray(imageUrls)
        ? imageUrls.filter(url => typeof url === 'string' && url.trim() !== '')
        : [];
    }

    const updatedProperty = await property.save();
    const populatedProperty = await Property.findById(updatedProperty._id)
      .populate('author', 'username name email avatarUrl');

    res.status(200).json(populatedProperty);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a property listing
// @route   DELETE /api/properties/:id
// @access  Private
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Object Ownership Validation: check if user is the author
    if (property.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: You are not authorized to delete this listing' });
    }

    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Property listing removed successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getMyProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
};
