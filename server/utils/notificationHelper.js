const Notification = require('../models/Notification');

// Create a notification
const createNotification = async ({
  recipientId,
  type,
  title,
  message,
  relatedDonation = null,
  relatedRequest = null,
  actionUrl = null
}) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      type,
      title,
      message,
      relatedDonation,
      relatedRequest,
      actionUrl
    });
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

// Notification templates
const notificationTemplates = {
  // When recipient sends request to donor
  newRequest: (donorId, recipientName, foodType, requestId, donationId) => ({
    recipientId: donorId,
    type: 'new-request',
    title: '🍽️ New Food Request!',
    message: `${recipientName} has requested your donation of "${foodType}". Please review and approve or reject.`,
    relatedRequest: requestId,
    relatedDonation: donationId
  }),

  // When donor approves request
  requestApproved: (recipientId, donorName, foodType, requestId, donationId) => ({
    recipientId,
    type: 'request-approved',
    title: '✅ Request Approved!',
    message: `Great news! ${donorName} has approved your request for "${foodType}". A volunteer will be assigned soon.`,
    relatedRequest: requestId,
    relatedDonation: donationId
  }),

  // When donor rejects request
  requestRejected: (recipientId, donorName, foodType, reason, requestId) => ({
    recipientId,
    type: 'request-rejected',
    title: '❌ Request Rejected',
    message: `Unfortunately, ${donorName} has rejected your request for "${foodType}". Reason: ${reason || 'No reason provided'}`,
    relatedRequest: requestId
  }),

  // When volunteer is assigned
  volunteerAssigned: (recipientId, volunteerName, requestId, donationId) => ({
    recipientId,
    type: 'volunteer-assigned',
    title: '🚗 Volunteer Assigned!',
    message: `${volunteerName} has been assigned to deliver your food. They will pick up soon!`,
    relatedRequest: requestId,
    relatedDonation: donationId
  }),

  // When volunteer accepts delivery
  volunteerAccepted: (donorId, recipientId, volunteerName, requestId) => ([
    {
      recipientId: donorId,
      type: 'volunteer-assigned',
      title: '🚗 Volunteer Accepted Delivery!',
      message: `${volunteerName} has accepted the delivery task and will pick up the food soon.`,
      relatedRequest: requestId
    },
    {
      recipientId,
      type: 'volunteer-assigned',
      title: '🚗 Your Delivery is on the Way!',
      message: `${volunteerName} is heading to pick up your food donation.`,
      relatedRequest: requestId
    }
  ]),

  // When delivery is completed
  deliveryCompleted: (donorId, recipientId, requestId) => ([
    {
      recipientId: donorId,
      type: 'delivery-completed',
      title: '🎉 Donation Delivered!',
      message: 'Your food donation has been successfully delivered! Thank you for your generosity.',
      relatedRequest: requestId
    },
    {
      recipientId,
      type: 'delivery-completed',
      title: '🎉 Food Received!',
      message: 'Your food has been delivered successfully! Please rate your experience.',
      relatedRequest: requestId
    }
  ])
};

module.exports = {
  createNotification,
  notificationTemplates
};