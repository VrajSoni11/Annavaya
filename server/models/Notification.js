const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Notification must have a recipient']
    },
    type: {
      type: String,
      enum: [
        'new-donation',
        'donation-claimed',
        'request-approved',
        'request-rejected',
        'volunteer-assigned',
        'pickup-started',
        'delivery-completed',
        'new-request',
        'rating-received',
        'general'
      ],
      required: [true, 'Notification must have a type']
    },
    title: {
      type: String,
      required: [true, 'Notification must have a title'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Notification must have a message'],
      trim: true
    },
    read: {
      type: Boolean,
      default: false
    },
    relatedDonation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      default: null
    },
    relatedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      default: null
    },
    actionUrl: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes
notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;