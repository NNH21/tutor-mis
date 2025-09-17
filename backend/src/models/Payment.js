const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // References
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking reference is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor',
    required: [true, 'Tutor reference is required']
  },
  
  // Payment Details
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0, 'Payment amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'VND',
    enum: ['VND', 'USD']
  },
  
  // Platform Fees
  platformFee: {
    type: Number,
    default: 0,
    min: [0, 'Platform fee cannot be negative']
  },
  tutorAmount: {
    type: Number,
    required: [true, 'Tutor amount is required'],
    min: [0, 'Tutor amount cannot be negative']
  },
  
  // Payment Method
  paymentMethod: {
    type: String,
    enum: ['vnpay', 'momo', 'bank_transfer', 'cash', 'wallet'],
    required: [true, 'Payment method is required']
  },
  
  // Payment Gateway Details
  gateway: {
    provider: {
      type: String,
      enum: ['vnpay', 'momo', 'paypal', 'stripe']
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true
    },
    gatewayTransactionId: String,
    gatewayOrderId: String,
    gatewayResponse: mongoose.Schema.Types.Mixed,
    gatewayFee: {
      type: Number,
      default: 0
    }
  },
  
  // Status
  status: {
    type: String,
    enum: [
      'pending',      // Chờ thanh toán
      'processing',   // Đang xử lý
      'completed',    // Hoàn thành
      'failed',       // Thất bại
      'cancelled',    // Đã hủy
      'refunded',     // Đã hoàn tiền
      'partially_refunded' // Hoàn tiền một phần
    ],
    default: 'pending'
  },
  
  // Bank Transfer Details (if applicable)
  bankTransfer: {
    bankName: String,
    accountNumber: String,
    accountName: String,
    transferCode: String,
    transferDate: Date,
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date
  },
  
  // Refund Information
  refund: {
    amount: {
      type: Number,
      default: 0,
      min: [0, 'Refund amount cannot be negative']
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [300, 'Refund reason cannot exceed 300 characters']
    },
    initiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    initiatedAt: Date,
    processedAt: Date,
    gatewayRefundId: String,
    status: {
      type: String,
      enum: ['none', 'pending', 'processing', 'completed', 'failed'],
      default: 'none'
    }
  },
  
  // Payout to Tutor
  payout: {
    amount: {
      type: Number,
      default: 0
    },
    method: {
      type: String,
      enum: ['bank_transfer', 'wallet', 'cash']
    },
    bankDetails: {
      bankName: String,
      accountNumber: String,
      accountName: String
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    processedAt: Date,
    notes: String
  },
  
  // Timestamps
  paidAt: Date,
  expiredAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // Metadata
  metadata: {
    userAgent: String,
    ipAddress: String,
    deviceInfo: String
  },
  
  // Notes
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  adminNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Admin notes cannot exceed 500 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for net amount after platform fee
paymentSchema.virtual('netAmount').get(function() {
  return this.amount - this.platformFee;
});

// Virtual for refund balance
paymentSchema.virtual('refundBalance').get(function() {
  return this.amount - this.refund.amount;
});

// Indexes
paymentSchema.index({ booking: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ tutor: 1, createdAt: -1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentMethod: 1 });
paymentSchema.index({ 'gateway.transactionId': 1 });
paymentSchema.index({ createdAt: -1 });

// Compound indexes
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ tutor: 1, status: 1, 'payout.status': 1 });

// Pre-save middleware
paymentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate tutor amount if not set (assuming 10% platform fee)
  if (!this.tutorAmount && this.amount) {
    this.platformFee = this.platformFee || Math.round(this.amount * 0.1);
    this.tutorAmount = this.amount - this.platformFee;
  }
  
  // Set payout amount when status changes to completed
  if (this.status === 'completed' && this.payout.amount === 0) {
    this.payout.amount = this.tutorAmount;
  }
  
  next();
});

// Static method to calculate platform statistics
paymentSchema.statics.getPlatformStats = async function(startDate, endDate) {
  const stats = await this.aggregate([
    {
      $match: {
        status: 'completed',
        paidAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$amount' },
        totalPlatformFee: { $sum: '$platformFee' },
        totalTutorEarnings: { $sum: '$tutorAmount' },
        totalTransactions: { $sum: 1 },
        averageTransaction: { $avg: '$amount' },
        paymentMethods: {
          $push: '$paymentMethod'
        }
      }
    },
    {
      $project: {
        totalRevenue: 1,
        totalPlatformFee: 1,
        totalTutorEarnings: 1,
        totalTransactions: 1,
        averageTransaction: { $round: ['$averageTransaction', 0] },
        paymentMethodBreakdown: {
          vnpay: {
            $size: {
              $filter: {
                input: '$paymentMethods',
                cond: { $eq: ['$$this', 'vnpay'] }
              }
            }
          },
          momo: {
            $size: {
              $filter: {
                input: '$paymentMethods',
                cond: { $eq: ['$$this', 'momo'] }
              }
            }
          },
          bank_transfer: {
            $size: {
              $filter: {
                input: '$paymentMethods',
                cond: { $eq: ['$$this', 'bank_transfer'] }
              }
            }
          },
          cash: {
            $size: {
              $filter: {
                input: '$paymentMethods',
                cond: { $eq: ['$$this', 'cash'] }
              }
            }
          }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalRevenue: 0,
    totalPlatformFee: 0,
    totalTutorEarnings: 0,
    totalTransactions: 0,
    averageTransaction: 0,
    paymentMethodBreakdown: { vnpay: 0, momo: 0, bank_transfer: 0, cash: 0 }
  };
};

// Instance method to process refund
paymentSchema.methods.processRefund = async function(refundAmount, reason, initiatedBy) {
  if (this.status !== 'completed') {
    throw new Error('Can only refund completed payments');
  }
  
  if (refundAmount > this.refundBalance) {
    throw new Error('Refund amount exceeds available balance');
  }
  
  this.refund.amount += refundAmount;
  this.refund.reason = reason;
  this.refund.initiatedBy = initiatedBy;
  this.refund.initiatedAt = new Date();
  this.refund.status = 'pending';
  
  // Update payment status
  if (this.refund.amount >= this.amount) {
    this.status = 'refunded';
  } else {
    this.status = 'partially_refunded';
  }
  
  await this.save();
  return this;
};

// Instance method to complete payout
paymentSchema.methods.completePayout = async function(method, bankDetails = null) {
  if (this.status !== 'completed') {
    throw new Error('Payment must be completed before payout');
  }
  
  this.payout.method = method;
  if (bankDetails) {
    this.payout.bankDetails = bankDetails;
  }
  this.payout.status = 'completed';
  this.payout.processedAt = new Date();
  
  await this.save();
  return this;
};

module.exports = mongoose.model('Payment', paymentSchema);