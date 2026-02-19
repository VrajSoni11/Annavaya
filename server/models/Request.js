const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: [true, 'Request must be linked to a donation']
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Request must have a recipient']
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Request must have a donor']
    },
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: [
        'pending',
        'approved',
        'rejected',
        'volunteer-assigned',
        'in-transit',
        'completed',
        'cancelled'
      ],
      default: 'pending'
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters']
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [300, 'Rejection reason cannot exceed 300 characters']
    },
    scheduledPickupTime: {
      type: Date
    },
    actualPickupTime: {
      type: Date
    },
    actualDeliveryTime: {
      type: Date
    },
    peopleToFeed: {
      type: Number,
      required: [true, 'Please specify how many people you need to feed'],
      min: [1, 'Must feed at least 1 person']
    },
    specialRequirements: {
      type: String,
      trim: true,
      maxlength: [300, 'Special requirements cannot exceed 300 characters']
    },
    donorRating: {
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String, trim: true },
      givenAt: { type: Date }
    },
    recipientRating: {
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String, trim: true },
      givenAt: { type: Date }
    },
    volunteerRating: {
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String, trim: true },
      givenAt: { type: Date }
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for faster queries
requestSchema.index({ donation: 1 });
requestSchema.index({ recipient: 1 });
requestSchema.index({ donor: 1 });
requestSchema.index({ volunteer: 1 });
requestSchema.index({ status: 1 });

// Virtual for request duration
requestSchema.virtual('deliveryDuration').get(function () {
  if (this.actualPickupTime && this.actualDeliveryTime) {
    const diff = this.actualDeliveryTime - this.actualPickupTime;
    const minutes = Math.floor(diff / (1000 * 60));
    return `${minutes} minutes`;
  }
  return null;
});

const Request = mongoose.model('Request', requestSchema);

module.exports = Request;