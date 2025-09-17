const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  // References
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking reference is required'],
    unique: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student reference is required']
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor',
    required: [true, 'Tutor reference is required']
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: [true, 'Subject reference is required']
  },
  
  // Rating and Review
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    minlength: [10, 'Review must be at least 10 characters'],
    maxlength: [1000, 'Review cannot exceed 1000 characters']
  },
  
  // Detailed Ratings
  detailedRatings: {
    teaching_quality: {
      type: Number,
      min: 1,
      max: 5
    },
    communication: {
      type: Number,
      min: 1,
      max: 5
    },
    punctuality: {
      type: Number,
      min: 1,
      max: 5
    },
    preparation: {
      type: Number,
      min: 1,
      max: 5
    },
    patience: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  
  // Review Metadata
  isAnonymous: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: true // Since it's tied to a completed booking
  },
  
  // Tutor Response
  tutorResponse: {
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Tutor response cannot exceed 500 characters']
    },
    respondedAt: Date
  },
  
  // Admin Moderation
  isModerated: {
    type: Boolean,
    default: false
  },
  moderationNotes: {
    type: String,
    trim: true
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatedAt: Date,
  
  // Status
  status: {
    type: String,
    enum: ['active', 'hidden', 'flagged', 'removed'],
    default: 'active'
  },
  
  // Helpful votes
  helpfulVotes: {
    positive: {
      type: Number,
      default: 0
    },
    negative: {
      type: Number,
      default: 0
    },
    voters: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      vote: {
        type: String,
        enum: ['positive', 'negative']
      },
      votedAt: {
        type: Date,
        default: Date.now
      }
    }]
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

// Virtual for net helpful score
reviewSchema.virtual('helpfulScore').get(function() {
  return this.helpfulVotes.positive - this.helpfulVotes.negative;
});

// Virtual for average detailed rating
reviewSchema.virtual('averageDetailedRating').get(function() {
  if (!this.detailedRatings) return null;
  
  const ratings = Object.values(this.detailedRatings).filter(rating => rating != null);
  if (ratings.length === 0) return null;
  
  const sum = ratings.reduce((acc, rating) => acc + rating, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
});

// Indexes
reviewSchema.index({ tutor: 1, createdAt: -1 });
reviewSchema.index({ student: 1, createdAt: -1 });
reviewSchema.index({ booking: 1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ status: 1 });
reviewSchema.index({ isVerified: 1 });

// Compound indexes
reviewSchema.index({ tutor: 1, status: 1, rating: -1 });
reviewSchema.index({ subject: 1, rating: -1 });

// Text index for search
reviewSchema.index({
  comment: 'text',
  'tutorResponse.comment': 'text'
});

// Pre-save middleware
reviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Post-save middleware to update tutor rating
reviewSchema.post('save', async function() {
  try {
    const Tutor = mongoose.model('Tutor');
    const tutor = await Tutor.findById(this.tutor);
    if (tutor) {
      await tutor.updateRating();
    }
  } catch (error) {
    console.error('Error updating tutor rating:', error);
  }
});

// Post-remove middleware to update tutor rating
reviewSchema.post('remove', async function() {
  try {
    const Tutor = mongoose.model('Tutor');
    const tutor = await Tutor.findById(this.tutor);
    if (tutor) {
      await tutor.updateRating();
    }
  } catch (error) {
    console.error('Error updating tutor rating after review removal:', error);
  }
});

// Static method to get tutor statistics
reviewSchema.statics.getTutorStats = async function(tutorId) {
  const stats = await this.aggregate([
    { $match: { tutor: mongoose.Types.ObjectId(tutorId), status: 'active' } },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
        ratingDistribution: {
          $push: '$rating'
        },
        averageDetailedRatings: {
          $avg: {
            $avg: [
              '$detailedRatings.teaching_quality',
              '$detailedRatings.communication',
              '$detailedRatings.punctuality',
              '$detailedRatings.preparation',
              '$detailedRatings.patience'
            ]
          }
        }
      }
    },
    {
      $project: {
        totalReviews: 1,
        averageRating: { $round: ['$averageRating', 1] },
        averageDetailedRatings: { $round: ['$averageDetailedRatings', 1] },
        ratingCounts: {
          five: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 5] }
              }
            }
          },
          four: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 4] }
              }
            }
          },
          three: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 3] }
              }
            }
          },
          two: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 2] }
              }
            }
          },
          one: {
            $size: {
              $filter: {
                input: '$ratingDistribution',
                cond: { $eq: ['$$this', 1] }
              }
            }
          }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalReviews: 0,
    averageRating: 0,
    averageDetailedRatings: 0,
    ratingCounts: { five: 0, four: 0, three: 0, two: 0, one: 0 }
  };
};

// Instance method to add helpful vote
reviewSchema.methods.addHelpfulVote = function(userId, voteType) {
  // Remove existing vote from same user
  this.helpfulVotes.voters = this.helpfulVotes.voters.filter(
    voter => !voter.user.equals(userId)
  );
  
  // Add new vote
  this.helpfulVotes.voters.push({
    user: userId,
    vote: voteType,
    votedAt: new Date()
  });
  
  // Recalculate vote counts
  const positiveVotes = this.helpfulVotes.voters.filter(v => v.vote === 'positive').length;
  const negativeVotes = this.helpfulVotes.voters.filter(v => v.vote === 'negative').length;
  
  this.helpfulVotes.positive = positiveVotes;
  this.helpfulVotes.negative = negativeVotes;
  
  return this.save();
};

module.exports = mongoose.model('Review', reviewSchema);