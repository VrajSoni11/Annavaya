const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getRequest,
  approveRequest,
  rejectRequest,
  acceptDelivery,
  completeDelivery,
  cancelRequest,
  getAvailableDeliveries,
  rateRequest
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Recipient creates request
router.post('/', authorize('recipient'), createRequest);

// Get my requests (based on role)
router.get('/', getMyRequests);

// Get available deliveries for volunteers
router.get('/available/deliveries', authorize('volunteer'), getAvailableDeliveries);

// Get single request
router.get('/:id', getRequest);

// Donor approves request
router.put('/:id/approve', authorize('donor'), approveRequest);

// Donor rejects request
router.put('/:id/reject', authorize('donor'), rejectRequest);

// Volunteer accepts delivery
router.put('/:id/accept-delivery', authorize('volunteer'), acceptDelivery);

// Volunteer completes delivery
router.put('/:id/complete', authorize('volunteer'), completeDelivery);

// Cancel request
router.put('/:id/cancel', cancelRequest);

// Rate a completed request
router.put('/:id/rate', rateRequest);

module.exports = router;