const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  // Participants
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor',
    required: [true, 'Tutor is required']
  },
  
  // Booking Details
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: [true, 'Subject is required']
  },
  level: {
    type: String,
    enum: ['elementary', 'middle_school', 'high_school', 'university', 'adult'],
    required: [true, 'Level is required']
  },
  
  // Schedule
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required']
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter valid time format (HH:MM)']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter valid time format (HH:MM)']
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [30, 'Minimum duration is 30 minutes'],
    max: [480, 'Maximum duration is 8 hours']
  },
  
  // Teaching Method and Location
  teachingMethod: {
    type: String,
    enum: ['online', 'in_person'],
    required: [true, 'Teaching method is required']
  },
  location: {
    type: {
      type: String,
      enum: ['student_home', 'tutor_home', 'public_place', 'online'],
      required: function() {
        return this.teachingMethod === 'in_person';
      }
    },
    address: {
      street: String,
      ward: String,
      district: String,
      city: String
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    notes: String
  },
  
  // Online Details (if applicable)
  onlineDetails: {
    platform: {
      type: String,
      enum: ['zoom', 'google_meet', 'skype', 'other'],
      required: function() {
        return this.teachingMethod === 'online';
      }
    },
    meetingLink: {
      type: String,
      required: function() {
        return this.teachingMethod === 'online';
      }
    },
    meetingId: String,
    password: String
  },
  
  // Pricing
  hourlyRate: {
    type: Number,
    required: [true, 'Hourly rate is required'],
    min: [0, 'Hourly rate cannot be negative']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount cannot be negative']
  },
  
  // Status and Workflow
  status: {
    type: String,
    enum: [
      'pending',      // Chờ gia sư xác nhận
      'confirmed',    // Đã xác nhận
      'in_progress',  // Đang diễn ra
      'completed',    // Hoàn thành
      'cancelled',    // Đã hủy
      'no_show'       // Không có mặt
    ],
    default: 'pending'
  },
  
  // Messages and Notes
  studentNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Student notes cannot exceed 500 characters']
  },
  tutorNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Tutor notes cannot exceed 500 characters']
  },
  adminNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Admin notes cannot exceed 500 characters']
  },
  
  // Cancellation
  cancellation: {
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelledAt: Date,
    reason: {
      type: String,
      trim: true,
      maxlength: [300, 'Cancellation reason cannot exceed 300 characters']
    },
    refundAmount: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  
  // Session Details (filled after completion)
  sessionReport: {
    actualStartTime: Date,
    actualEndTime: Date,
    actualDuration: Number,
    topicsCovered: [String],
    homework: String,
    studentProgress: {
      type: String,
      enum: ['excellent', 'good', 'average', 'needs_improvement']
    },
    nextSessionRecommendations: String
  },
  
  // Payment Information
  payment: {
    status: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending'
    },
    method: {
      type: String,
      enum: ['vnpay', 'momo', 'bank_transfer', 'cash']
    },
    transactionId: String,
    paidAt: Date,
    refundedAt: Date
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

// Virtual for calculating end time from start time and duration
bookingSchema.virtual('calculatedEndTime').get(function() {
  if (this.startTime && this.duration) {
    const [hours, minutes] = this.startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + this.duration;
    const endHours = Math.floor(totalMinutes / 60);
    const endMins = totalMinutes % 60;
    return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
  }
  return null;
});

// Virtual for review
bookingSchema.virtual('review', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'booking',
  justOne: true
});

// Indexes
bookingSchema.index({ student: 1, scheduledDate: -1 });
bookingSchema.index({ tutor: 1, scheduledDate: -1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ scheduledDate: 1 });
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ 'payment.status': 1 });

// Compound indexes
bookingSchema.index({ tutor: 1, status: 1, scheduledDate: -1 });
bookingSchema.index({ student: 1, status: 1, scheduledDate: -1 });

// Pre-save middleware
bookingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate total amount if not set
  if (!this.totalAmount && this.hourlyRate && this.duration) {
    this.totalAmount = (this.hourlyRate * this.duration) / 60;
  }
  
  // Auto-calculate end time if not provided
  if (!this.endTime && this.startTime && this.duration) {
    this.endTime = this.calculatedEndTime;
  }
  
  next();
});

// Static method to find conflicts
bookingSchema.statics.findConflicts = function(tutorId, date, startTime, endTime, excludeBookingId = null) {
  const query = {
    tutor: tutorId,
    scheduledDate: date,
    status: { $in: ['confirmed', 'in_progress'] },
    $or: [
      {
        $and: [
          { startTime: { $lt: endTime } },
          { endTime: { $gt: startTime } }
        ]
      }
    ]
  };
  
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }
  
  return this.find(query);
};

// Instance method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const bookingTime = new Date(this.scheduledDate);
  const timeDiff = bookingTime.getTime() - now.getTime();
  const hoursDiff = timeDiff / (1000 * 3600);
  
  return this.status === 'pending' || this.status === 'confirmed' && hoursDiff > 2;
};

// Instance method to calculate refund amount
bookingSchema.methods.calculateRefund = function() {
  if (!this.canBeCancelled()) return 0;
  
  const now = new Date();
  const bookingTime = new Date(this.scheduledDate);
  const timeDiff = bookingTime.getTime() - now.getTime();
  const hoursDiff = timeDiff / (1000 * 3600);
  
  // Refund policy
  if (hoursDiff > 24) {
    return this.totalAmount; // 100% refund
  } else if (hoursDiff > 2) {
    return this.totalAmount * 0.5; // 50% refund
  } else {
    return 0; // No refund
  }
};

module.exports = mongoose.model('Booking', bookingSchema);