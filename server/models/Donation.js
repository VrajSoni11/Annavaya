const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donation must belong to a donor']
    },
    foodType: {
      type: String,
      required: [true, 'Please specify the type of food'],
      trim: true,
      maxlength: [100, 'Food type cannot exceed 100 characters']
    },
    quantity: {
      type: String,
      required: [true, 'Please specify the quantity'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    images: [{
      type: String
    }],
    expiryTime: {
      type: Date,
      required: [true, 'Please specify expiry date and time']
    },
    pickupTimeStart: {
      type: Date,
      required: [true, 'Please specify pickup start time']
    },
    pickupTimeEnd: {
      type: Date,
      required: [true, 'Please specify pickup end time']
    },
    location: {
      address: {
        type: String,
        required: [true, 'Please provide pickup address']
      },
      coordinates: {
        lat: {
          type: Number,
          required: [true, 'Please provide latitude']
        },
        lng: {
          type: Number,
          required: [true, 'Please provide longitude']
        }
      }
    },
    status: {
      type: String,
      enum: ['available', 'claimed', 'in-transit', 'completed', 'cancelled', 'expired'],
      default: 'available'
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    perishable: {
      type: Boolean,
      default: true
    },
    servings: {
      type: Number,
      required: [true, 'Please specify approximate number of servings'],
      min: [1, 'Servings must be at least 1']
    },
    category: {
      type: String,
      enum: ['cooked-food', 'raw-ingredients', 'packaged-food', 'baked-goods', 'beverages', 'others'],
      required: [true, 'Please select a category']
    },
    dietaryInfo: {
      vegetarian: {
        type: Boolean,
        default: false
      },
      vegan: {
        type: Boolean,
        default: false
      },
      glutenFree: {
        type: Boolean,
        default: false
      },
      containsNuts: {
        type: Boolean,
        default: false
      }
    },
    specialInstructions: {
      type: String,
      trim: true,
      maxlength: [300, 'Special instructions cannot exceed 300 characters']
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

// Index for geospatial queries
donationSchema.index({ 'location.coordinates': '2dsphere' });

// Index for faster queries
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ donor: 1 });
donationSchema.index({ category: 1 });

// Virtual for time remaining until expiry
donationSchema.virtual('timeRemaining').get(function() {
  if (this.expiryTime) {
    const now = new Date();
    const expiry = new Date(this.expiryTime);
    const diff = expiry - now;
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  }
  return null;
});

// Method to check if donation is expired
donationSchema.methods.isExpired = function() {
  return new Date() > new Date(this.expiryTime);
};

// Static method to get available donations
donationSchema.statics.getAvailable = function() {
  return this.find({ 
    status: 'available', 
    isActive: true,
    expiryTime: { $gt: new Date() }
  }).populate('donor', 'name phone email address');
};

const Donation = mongoose.model('Donation', donationSchema);

module.exports = Donation;