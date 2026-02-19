const Request = require('../models/Request');
const Donation = require('../models/Donation');
const User = require('../models/User');
const {
  createNotification,
  notificationTemplates
} = require('../utils/notificationHelper');

// @desc    Create a new request (Recipient requests a donation)
// @route   POST /api/requests
// @access  Private (Recipient only)
exports.createRequest = async (req, res) => {
  try {
    const { donationId, message, peopleToFeed, specialRequirements, scheduledPickupTime } = req.body;

    // Check if donation exists
    const donation = await Donation.findById(donationId).populate('donor');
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
        message: 'This donation is no longer available'
      });
    }

    // Check if recipient already requested this donation
    const existingRequest = await Request.findOne({
      donation: donationId,
      recipient: req.user.id,
      status: { $nin: ['rejected', 'cancelled'] }
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You have already requested this donation'
      });
    }

    // Create request
    const request = await Request.create({
      donation: donationId,
      recipient: req.user.id,
      donor: donation.donor._id,
      message,
      peopleToFeed,
      specialRequirements,
      scheduledPickupTime
    });

    // Send notification to donor
    await createNotification(
      notificationTemplates.newRequest(
        donation.donor._id,
        req.user.name,
        donation.foodType,
        request._id,
        donation._id
      )
    );

    // Populate request details
    await request.populate('donation', 'foodType quantity description location');
    await request.populate('recipient', 'name phone email address');
    await request.populate('donor', 'name phone email');

    res.status(201).json({
      success: true,
      message: 'Request sent successfully! Waiting for donor approval.',
      request
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating request',
      error: error.message
    });
  }
};

// @desc    Get all requests (for donor to see who requested their donations)
// @route   GET /api/requests
// @access  Private
exports.getMyRequests = async (req, res) => {
  try {
    let query = {};

    // Different queries based on role
    if (req.user.role === 'donor') {
      query.donor = req.user.id;
    } else if (req.user.role === 'recipient') {
      query.recipient = req.user.id;
    } else if (req.user.role === 'volunteer') {
      query.volunteer = req.user.id;
    }

    // Filter by status if provided
    if (req.query.status) {
      query.status = req.query.status;
    }

    const requests = await Request.find(query)
      .populate('donation', 'foodType quantity description location images category status expiryTime')
      .populate('recipient', 'name phone email address profilePicture')
      .populate('donor', 'name phone email address profilePicture')
      .populate('volunteer', 'name phone email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching requests',
      error: error.message
    });
  }
};

// @desc    Get single request
// @route   GET /api/requests/:id
// @access  Private
exports.getRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation', 'foodType quantity description location images category expiryTime pickupTimeStart pickupTimeEnd')
      .populate('recipient', 'name phone email address profilePicture rating')
      .populate('donor', 'name phone email address profilePicture rating')
      .populate('volunteer', 'name phone email');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is part of this request
    const isAuthorized =
      request.donor._id.toString() === req.user.id ||
      request.recipient._id.toString() === req.user.id ||
      (request.volunteer && request.volunteer._id.toString() === req.user.id) ||
      req.user.role === 'admin';

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this request'
      });
    }

    res.status(200).json({
      success: true,
      request
    });
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching request',
      error: error.message
    });
  }
};

// @desc    Approve a request (Donor approves recipient's request)
// @route   PUT /api/requests/:id/approve
// @access  Private (Donor only)
exports.approveRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation')
      .populate('recipient', 'name email');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is the donor
    if (request.donor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the donor can approve requests'
      });
    }

    // Check if request is still pending
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Request is already ${request.status}`
      });
    }

    // Approve request
    request.status = 'approved';
    await request.save();

    // Update donation status to claimed
    await Donation.findByIdAndUpdate(request.donation._id, {
      status: 'claimed',
      recipient: request.recipient._id
    });

    // Reject all other pending requests for same donation
    await Request.updateMany(
      {
        donation: request.donation._id,
        _id: { $ne: request._id },
        status: 'pending'
      },
      {
        status: 'rejected',
        rejectionReason: 'Donation has been claimed by another recipient'
      }
    );

    // Send notification to recipient
    await createNotification(
      notificationTemplates.requestApproved(
        request.recipient._id,
        req.user.name,
        request.donation.foodType,
        request._id,
        request.donation._id
      )
    );

    res.status(200).json({
      success: true,
      message: 'Request approved successfully!',
      request
    });
  } catch (error) {
    console.error('Approve request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving request',
      error: error.message
    });
  }
};

// @desc    Reject a request (Donor rejects recipient's request)
// @route   PUT /api/requests/:id/reject
// @access  Private (Donor only)
exports.rejectRequest = async (req, res) => {
  try {
    const { rejectionReason } = req.body;

    const request = await Request.findById(req.params.id)
      .populate('donation', 'foodType')
      .populate('recipient', 'name email');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is the donor
    if (request.donor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the donor can reject requests'
      });
    }

    // Check if request is pending
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Request is already ${request.status}`
      });
    }

    // Reject request
    request.status = 'rejected';
    request.rejectionReason = rejectionReason || 'No reason provided';
    await request.save();

    // Send notification to recipient
    await createNotification(
      notificationTemplates.requestRejected(
        request.recipient._id,
        req.user.name,
        request.donation.foodType,
        rejectionReason,
        request._id
      )
    );

    res.status(200).json({
      success: true,
      message: 'Request rejected',
      request
    });
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting request',
      error: error.message
    });
  }
};

// @desc    Volunteer accepts delivery task
// @route   PUT /api/requests/:id/accept-delivery
// @access  Private (Volunteer only)
exports.acceptDelivery = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation', 'foodType location')
      .populate('donor', 'name phone')
      .populate('recipient', 'name phone address');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is volunteer
    if (req.user.role !== 'volunteer') {
      return res.status(403).json({
        success: false,
        message: 'Only volunteers can accept delivery tasks'
      });
    }

    // Check if request is approved
    if (request.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'This request is not ready for delivery'
      });
    }

    // Assign volunteer
    request.volunteer = req.user.id;
    request.status = 'volunteer-assigned';
    request.actualPickupTime = new Date();
    await request.save();

    // Update donation status
    await Donation.findByIdAndUpdate(request.donation._id, {
      status: 'in-transit',
      volunteer: req.user.id
    });

    // Send notifications to donor and recipient
    const notifications = notificationTemplates.volunteerAccepted(
      request.donor._id,
      request.recipient._id,
      req.user.name,
      request._id
    );

    for (const notif of notifications) {
      await createNotification(notif);
    }

    res.status(200).json({
      success: true,
      message: 'Delivery accepted! Please pick up the food.',
      request,
      pickupLocation: request.donation.location,
      deliveryLocation: request.recipient.address
    });
  } catch (error) {
    console.error('Accept delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting delivery',
      error: error.message
    });
  }
};

// @desc    Mark delivery as completed
// @route   PUT /api/requests/:id/complete
// @access  Private (Volunteer only)
exports.completeDelivery = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation')
      .populate('donor', 'name')
      .populate('recipient', 'name');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if volunteer is assigned to this request
    if (
      request.volunteer.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this delivery'
      });
    }

    // Check if status is volunteer-assigned or in-transit
    if (!['volunteer-assigned', 'in-transit'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Delivery cannot be completed at this stage'
      });
    }

    // Complete the delivery
    request.status = 'completed';
    request.actualDeliveryTime = new Date();
    await request.save();

    // Update donation status to completed
    await Donation.findByIdAndUpdate(request.donation._id, {
      status: 'completed'
    });

    // Send notifications to donor and recipient
    const notifications = notificationTemplates.deliveryCompleted(
      request.donor._id,
      request.recipient._id,
      request._id
    );

    for (const notif of notifications) {
      await createNotification(notif);
    }

    res.status(200).json({
      success: true,
      message: '🎉 Delivery completed successfully!',
      request
    });
  } catch (error) {
    console.error('Complete delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing delivery',
      error: error.message
    });
  }
};

// @desc    Cancel a request
// @route   PUT /api/requests/:id/cancel
// @access  Private
exports.cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Only recipient or admin can cancel
    if (
      request.recipient.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this request'
      });
    }

    // Can only cancel if pending or approved
    if (!['pending', 'approved'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel request at this stage'
      });
    }

    request.status = 'cancelled';
    await request.save();

    // If was approved, make donation available again
    if (request.status === 'approved') {
      await Donation.findByIdAndUpdate(request.donation._id, {
        status: 'available',
        recipient: null
      });
    }

    res.status(200).json({
      success: true,
      message: 'Request cancelled successfully',
      request
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling request',
      error: error.message
    });
  }
};

// @desc    Get available deliveries for volunteers
// @route   GET /api/requests/available/deliveries
// @access  Private (Volunteer only)
exports.getAvailableDeliveries = async (req, res) => {
  try {
    const requests = await Request.find({ status: 'approved' })
      .populate('donation', 'foodType quantity description location images category expiryTime')
      .populate('recipient', 'name phone address')
      .populate('donor', 'name phone address')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get available deliveries error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching available deliveries',
      error: error.message
    });
  }
};

// @desc    Rate a completed request
// @route   PUT /api/requests/:id/rate
// @access  Private
// @desc    Rate a completed request
// @route   PUT /api/requests/:id/rate
// @access  Private
exports.rateRequest = async (req, res) => {
  try {
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    if (request.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed requests'
      });
    }

    // Determine who is being rated based on who is giving the rating
    let userToRate = null;

    if (req.user.id === request.donor.toString()) {
      // Donor is rating the recipient
      request.recipientRating = { rating, review, givenAt: new Date() };
      userToRate = request.recipient;
    } else if (req.user.id === request.recipient.toString()) {
      // Recipient is rating the donor
      request.donorRating = { rating, review, givenAt: new Date() };
      userToRate = request.donor;
    } else if (req.user.id === request.volunteer?.toString()) {
      // Volunteer is rating the donor
      request.donorRating = { rating, review, givenAt: new Date() };
      userToRate = request.donor;
    } else {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to rate this request'
      });
    }

    await request.save();

    // Calculate and update user's average rating
    if (userToRate) {
      await updateUserRating(userToRate);
    }

    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully!',
      request
    });
  } catch (error) {
    console.error('Rate request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting rating',
      error: error.message
    });
  }
};

// Helper function to calculate and update user rating
async function updateUserRating(userId) {
  try {
    const requests = await Request.find({
      $or: [
        { donor: userId, 'recipientRating.rating': { $exists: true } },
        { recipient: userId, 'donorRating.rating': { $exists: true } },
        { volunteer: userId, 'donorRating.rating': { $exists: true } }
      ]
    });

    let totalRating = 0;
    let ratingCount = 0;

    requests.forEach(request => {
      if (request.donor.toString() === userId.toString() && request.recipientRating?.rating) {
        totalRating += request.recipientRating.rating;
        ratingCount++;
      }
      if (request.recipient.toString() === userId.toString() && request.donorRating?.rating) {
        totalRating += request.donorRating.rating;
        ratingCount++;
      }
      if (request.volunteer?.toString() === userId.toString() && request.donorRating?.rating) {
        totalRating += request.donorRating.rating;
        ratingCount++;
      }
    });

    const averageRating = ratingCount > 0 ? totalRating / ratingCount : 0;

    await User.findByIdAndUpdate(userId, {
      rating: averageRating
    });

    console.log(`Updated rating for user ${userId}: ${averageRating} (from ${ratingCount} ratings)`);
  } catch (error) {
    console.error('Error updating user rating:', error);
  }
}