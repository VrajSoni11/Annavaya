const express = require('express');

const router = express.Router();
const {
  createDonation,
  getAllDonations,
  getDonation,
  updateDonation,
  deleteDonation,
  getMyDonations,
  getNearbyDonations,
  claimDonation,
  getDonationStats
} = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllDonations);
router.get('/nearby/:lat/:lng/:distance', getNearbyDonations);
router.get('/:id', getDonation);

// Protected routes
router.post('/', protect, authorize('donor'), createDonation);
router.get('/my/donations', protect, getMyDonations);
router.get('/stats/overview', protect, getDonationStats);
router.put('/:id', protect, updateDonation);
router.delete('/:id', protect, deleteDonation);
router.put('/:id/claim', protect, authorize('recipient'), claimDonation);

module.exports = router;