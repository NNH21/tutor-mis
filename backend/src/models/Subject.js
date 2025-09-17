const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Subject name is required'],
    unique: true,
    trim: true,
    maxlength: [100, 'Subject name cannot exceed 100 characters']
  },
  nameEn: {
    type: String,
    required: [true, 'English subject name is required'],
    trim: true,
    maxlength: [100, 'English subject name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'mathematics',      // Toán học
      'science',         // Khoa học tự nhiên
      'language',        // Ngôn ngữ
      'social_studies',  // Khoa học xã hội
      'arts',           // Nghệ thuật
      'technology',     // Công nghệ
      'sports',         // Thể thao
      'other'           // Khác
    ]
  },
  icon: {
    type: String,
    trim: true
  },
  color: {
    type: String,
    trim: true,
    default: '#007bff'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  popularityScore: {
    type: Number,
    default: 0,
    min: 0
  },
  averageRate: {
    type: Number,
    default: 0,
    min: 0
  },
  tutorCount: {
    type: Number,
    default: 0,
    min: 0
  },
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

// Virtual for tutors teaching this subject
subjectSchema.virtual('tutors', {
  ref: 'Tutor',
  localField: '_id',
  foreignField: 'subjects.subject'
});

// Indexes
subjectSchema.index({ name: 1 });
subjectSchema.index({ category: 1 });
subjectSchema.index({ isActive: 1 });
subjectSchema.index({ popularityScore: -1 });

// Text index for search
subjectSchema.index({
  name: 'text',
  nameEn: 'text',
  description: 'text'
});

// Pre-save middleware
subjectSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get popular subjects
subjectSchema.statics.getPopular = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ popularityScore: -1, tutorCount: -1 })
    .limit(limit);
};

// Static method to get subjects by category
subjectSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true })
    .sort({ name: 1 });
};

// Instance method to update statistics
subjectSchema.methods.updateStats = async function() {
  const Tutor = mongoose.model('Tutor');
  
  // Count tutors teaching this subject
  const tutorCount = await Tutor.countDocuments({
    'subjects.subject': this._id,
    status: 'approved'
  });
  
  // Calculate average rate
  const rateAggregation = await Tutor.aggregate([
    { $match: { 'subjects.subject': this._id, status: 'approved' } },
    { $unwind: '$subjects' },
    { $match: { 'subjects.subject': this._id } },
    {
      $group: {
        _id: null,
        averageRate: { $avg: '$subjects.hourlyRate' }
      }
    }
  ]);
  
  this.tutorCount = tutorCount;
  this.averageRate = rateAggregation.length > 0 ? Math.round(rateAggregation[0].averageRate) : 0;
  
  await this.save();
};

module.exports = mongoose.model('Subject', subjectSchema);