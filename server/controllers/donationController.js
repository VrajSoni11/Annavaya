const Donation = require('../models/Donation');
const User = require('../models/User');

// @desc    Create new donation
// @route   POST /api/donations
// @access  Private (Donor only)
exports.createDonation = async (req, res) => {
  try {
    // Add donor ID from authenticated user
    req.body.donor = req.user.id;

    const donation = await Donation.create(req.body);

    // Populate donor information
    await donation.populate('donor', 'name phone email address');

    res.status(201).json({
      success: true,
      message: 'Donation created successfully',
      donation
    });
  } catch (error) {
    console.error('Create donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating donation',
      error: error.message
    });
  }
};

// @desc    Get all donations
// @route   GET /api/donations
// @access  Public
exports.getAllDonations = async (req, res) => {
  try {
    // Build query
    let query = { isActive: true };

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by food type (search)
    if (req.query.search) {
      query.$or = [
        { foodType: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Filter by dietary preferences
    if (req.query.vegetarian === 'true') {
      query['dietaryInfo.vegetarian'] = true;
    }
    if (req.query.vegan === 'true') {
      query['dietaryInfo.vegan'] = true;
    }

    // Exclude expired donations
    query.expiryTime = { $gt: new Date() };

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Sort
    const sortBy = req.query.sortBy || '-createdAt';

    const donations = await Donation.find(query)
      .populate('donor', 'name phone email address rating')
      .populate('recipient', 'name phone email')
      .populate('volunteer', 'name phone email')
      .sort(sortBy)
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await Donation.countDocuments(query);

    res.status(200).json({
      success: true,
      count: donations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      donations
    });
  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donations',
      error: error.message
    });
  }
};

// @desc    Get single donation
// @route   GET /api/donations/:id
// @access  Public
exports.getDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name phone email address rating profilePicture')
      .populate('recipient', 'name phone email address')
      .populate('volunteer', 'name phone email');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    res.status(200).json({
      success: true,
      donation
    });
  } catch (error) {
    console.error('Get donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donation',
      error: error.message
    });
  }
};

// @desc    Update donation
// @route   PUT /api/donations/:id
// @access  Private (Donor who created it)
exports.updateDonation = async (req, res) => {
  try {
    let donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check if user is the donor or admin
    if (donation.donor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this donation'
      });
    }

    // Don't allow updating if already claimed
    if (donation.status !== 'available' && !req.user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update donation that is already claimed'
      });
    }

    donation = await Donation.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('donor', 'name phone email address');

    res.status(200).json({
      success: true,
      message: 'Donation updated successfully',
      donation
    });
  } catch (error) {
    console.error('Update donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating donation',
      error: error.message
    });
  }
};

// @desc    Delete donation
// @route   DELETE /api/donations/:id
// @access  Private (Donor who created it)
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check if user is the donor or admin
    if (donation.donor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this donation'
      });
    }

    // Soft delete - just mark as inactive
    donation.isActive = false;
    donation.status = 'cancelled';
    await donation.save();

    res.status(200).json({
      success: true,
      message: 'Donation deleted successfully'
    });
  } catch (error) {
    console.error('Delete donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting donation',
      error: error.message
    });
  }
};

// @desc    Get my donations (logged in user)
// @route   GET /api/donations/my/donations
// @access  Private
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({
      donor: req.user.id,
      isActive: true
    })
      .populate('recipient', 'name phone email')
      .populate('volunteer', 'name phone email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: donations.length,
      donations
    });
  } catch (error) {
    console.error('Get my donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your donations',
      error: error.message
    });
  }
};

// @desc    Get nearby donations
// @route   GET /api/donations/nearby/:lat/:lng/:distance
// @access  Public
exports.getNearbyDonations = async (req, res) => {
  try {
    const { lat, lng, distance } = req.params;

    // Convert distance to radians (distance in km / 6371 = Earth's radius)
    const radius = distance / 6371;

    const donations = await Donation.find({
      'location.coordinates': {
        $geoWithin: {
          $centerSphere: [[lng, lat], radius]
        }
      },
      status: 'available',
      isActive: true,
      expiryTime: { $gt: new Date() }
    }).populate('donor', 'name phone email address rating');

    res.status(200).json({
      success: true,
      count: donations.length,
      donations
    });
  } catch (error) {
    console.error('Get nearby donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching nearby donations',
      error: error.message
    });
  }
};

// @desc    Claim a donation (for recipients)
// @route   PUT /api/donations/:id/claim
// @access  Private (Recipient only)
exports.claimDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check if donation is available
    if (donation.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Donation is not available'
      });
    }

    // Check if user is recipient
    if (req.user.role !== 'recipient') {
      return res.status(403).json({
        success: false,
        message: 'Only recipients can claim donations'
      });
    }

    // Update donation
    donation.status = 'claimed';
    donation.recipient = req.user.id;
    await donation.save();

    await donation.populate('donor', 'name phone email address');
    await donation.populate('recipient', 'name phone email address');

    res.status(200).json({
      success: true,
      message: 'Donation claimed successfully',
      donation
    });
  } catch (error) {
    console.error('Claim donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error claiming donation',
      error: error.message
    });
  }
};

// @desc    Get donation statistics
// @route   GET /api/donations/stats/overview
// @access  Private
exports.getDonationStats = async (req, res) => {
  try {
    const stats = await Donation.aggregate([
      {
        $match: {
          donor: req.user._id,
          isActive: true
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalServings: { $sum: '$servings' }
        }
      }
    ]);

    const totalDonations = await Donation.countDocuments({
      donor: req.user.id,
      isActive: true
    });

    res.status(200).json({
      success: true,
      totalDonations,
      stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};