const mongoose = require('mongoose');

const tutorSchema = new mongoose.Schema({
  // Reference to User
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  
  // Professional Information
  title: {
    type: String,
    required: [true, 'Professional title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  bio: {
    type: String,
    required: [true, 'Bio is required'],
    trim: true,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  experience: {
    type: Number,
    required: [true, 'Years of experience is required'],
    min: [0, 'Experience cannot be negative'],
    max: [50, 'Experience cannot exceed 50 years']
  },
  
  // Education
  education: [{
    degree: {
      type: String,
      required: true,
      trim: true
    },
    institution: {
      type: String,
      required: true,
      trim: true
    },
    major: {
      type: String,
      required: true,
      trim: true
    },
    graduationYear: {
      type: Number,
      required: true,
      min: 1950,
      max: new Date().getFullYear() + 10
    },
    gpa: {
      type: Number,
      min: 0,
      max: 4.0
    }
  }],
  
  // Subjects and Teaching Information
  subjects: [{
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    level: {
      type: String,
      enum: ['elementary', 'middle_school', 'high_school', 'university', 'adult'],
      required: true
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required'],
      min: [50000, 'Hourly rate must be at least 50,000 VND'],
      max: [2000000, 'Hourly rate cannot exceed 2,000,000 VND']
    }
  }],
  
  // Availability
  availability: {
    monday: [{
      startTime: String,    // Format: "HH:MM"
      endTime: String       // Format: "HH:MM"
    }],
    tuesday: [{
      startTime: String,
      endTime: String
    }],
    wednesday: [{
      startTime: String,
      endTime: String
    }],
    thursday: [{
      startTime: String,
      endTime: String
    }],
    friday: [{
      startTime: String,
      endTime: String
    }],
    saturday: [{
      startTime: String,
      endTime: String
    }],
    sunday: [{
      startTime: String,
      endTime: String
    }]
  },
  
  // Teaching Preferences
  teachingMethods: [{
    type: String,
    enum: ['online', 'in_person', 'hybrid']
  }],
  preferredLocations: [{
    district: String,
    city: String,
    maxDistance: Number // in kilometers
  }],
  
  // Verification and Credentials
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['id_card', 'diploma', 'certificate', 'cv', 'other']
    },
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Ratings and Reviews
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  
  // Statistics
  stats: {
    totalStudents: {
      type: Number,
      default: 0
    },
    totalHours: {
      type: Number,
      default: 0
    },
    completedBookings: {
      type: Number,
      default: 0
    },
    responseTime: {
      type: Number,
      default: 0 // in minutes
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'pending'
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for reviews
tutorSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'tutor'
});

// Virtual for bookings
tutorSchema.virtual('bookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'tutor'
});

// Indexes for better query performance
tutorSchema.index({ user: 1 });
tutorSchema.index({ 'subjects.subject': 1 });
tutorSchema.index({ 'subjects.level': 1 });
tutorSchema.index({ 'subjects.hourlyRate': 1 });
tutorSchema.index({ 'rating.average': -1 });
tutorSchema.index({ status: 1 });
tutorSchema.index({ isVerified: 1 });
tutorSchema.index({ createdAt: -1 });

// Text index for search
tutorSchema.index({
  title: 'text',
  bio: 'text'
});

// Compound indexes
tutorSchema.index({ status: 1, isVerified: 1, 'rating.average': -1 });

// Pre-save middleware
tutorSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to find available tutors
tutorSchema.statics.findAvailable = function(filters = {}) {
  const query = {
    status: 'approved',
    isVerified: true,
    ...filters
  };
  
  return this.find(query).populate('user', 'fullName avatar phone');
};

// Instance method to check availability
tutorSchema.methods.isAvailableAt = function(day, time) {
  const daySchedule = this.availability[day.toLowerCase()];
  if (!daySchedule || daySchedule.length === 0) return false;
  
  return daySchedule.some(slot => {
    return time >= slot.startTime && time <= slot.endTime;
  });
};

// Instance method to update rating
tutorSchema.methods.updateRating = async function() {
  const Review = mongoose.model('Review');
  const result = await Review.aggregate([
    { $match: { tutor: this._id } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);
  
  if (result.length > 0) {
    this.rating.average = Math.round(result[0].averageRating * 10) / 10;
    this.rating.count = result[0].totalReviews;
  } else {
    this.rating.average = 0;
    this.rating.count = 0;
  }
  
  await this.save();
};

module.exports = mongoose.model('Tutor', tutorSchema);