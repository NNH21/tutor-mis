const express = require('express');
const { body, query } = require('express-validator');
const { Tutor, User, Subject, Review } = require('../models');
const { protect, optionalAuth } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// @desc    Search tutors with filters
// @route   GET /api/tutors/search
// @access  Public
router.get('/search', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('subject').optional().isString().withMessage('Subject must be a string'),
  query('location').optional().isString().withMessage('Location must be a string'),
  query('level').optional().isString().withMessage('Level must be a string'),
  query('priceRange').optional().isString().withMessage('Price range must be a string'),
  query('gender').optional().isIn(['male', 'female']).withMessage('Gender must be male or female'),
  query('experience').optional().isString().withMessage('Experience must be a string'),
  query('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  query('availability').optional().isString().withMessage('Availability must be a string'),
  query('sort').optional().isIn(['relevance', 'rating', 'price-low', 'price-high', 'experience', 'newest'])
    .withMessage('Invalid sort option')
], handleValidationErrors, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      subject,
      location,
      level,
      priceRange,
      gender,
      experience,
      rating,
      availability,
      sort = 'relevance',
      search
    } = req.query;

    // Build query conditions
    const matchConditions = {
      isActive: true,
      status: 'approved'
    };

    // Build aggregation pipeline
    const pipeline = [];
    
    // Match basic conditions
    pipeline.push({ $match: matchConditions });

    // Lookup user data
    pipeline.push({
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'userData'
      }
    });

    pipeline.push({
      $unwind: '$userData'
    });

    // Lookup subjects data 
    pipeline.push({
      $lookup: {
        from: 'subjects',
        localField: 'subjects.subject',
        foreignField: '_id',
        as: 'subjectData'
      }
    });

    // Add computed fields
    pipeline.push({
      $addFields: {
        fullName: '$userData.fullName',
        avatar: '$userData.avatar',
        phone: '$userData.phone',
        gender: '$userData.gender',
        isOnline: { $ifNull: ['$userData.isOnline', false] },
        isVerified: '$userData.isVerified',
        hourlyRate: { 
          $ifNull: [
            { $min: '$subjects.hourlyRate' }, 
            500000
          ] 
        },
        maxHourlyRate: { 
          $ifNull: [
            { $max: '$subjects.hourlyRate' }, 
            500000
          ] 
        },
        reviewCount: { $ifNull: ['$rating.count', 0] },
        avgRating: { $ifNull: ['$rating.average', 4.0] },
        completedSessions: { $ifNull: ['$stats.completedBookings', 0] },
        responseTime: { $ifNull: ['$stats.responseTime', 2] },
        subjectsData: {
          $map: {
            input: '$subjectData',
            as: 'subj',
            in: {
              _id: '$$subj._id',
              name: '$$subj.name',
              icon: '$$subj.icon'
            }
          }
        }
      }
    });

    // Apply additional filters
    const postMatchConditions = {};

    // Filter by gender
    if (gender) {
      postMatchConditions.gender = gender;
    }

    // Filter by location (search in user address)
    if (location) {
      postMatchConditions['userData.address'] = { $regex: location, $options: 'i' };
    }

    // Filter by subject
    if (subject) {
      postMatchConditions['subjectData.name'] = { $regex: subject, $options: 'i' };
    }

    // Filter by experience range
    if (experience) {
      const expRanges = {
        '0-1': { $lt: 1 },
        '1-3': { $gte: 1, $lte: 3 },
        '3-5': { $gte: 3, $lte: 5 },
        '5+': { $gte: 5 }
      };
      
      if (expRanges[experience]) {
        postMatchConditions.experience = expRanges[experience];
      }
    }

    // Filter by price range
    if (priceRange) {
      const priceRanges = {
        '0-200000': { $lt: 200000 },
        '200000-500000': { $gte: 200000, $lte: 500000 },
        '500000-1000000': { $gte: 500000, $lte: 1000000 },
        '1000000+': { $gte: 1000000 }
      };
      
      if (priceRanges[priceRange]) {
        postMatchConditions.hourlyRate = priceRanges[priceRange];
      }
    }

    // Filter by minimum rating
    if (rating) {
      postMatchConditions.avgRating = { $gte: parseInt(rating) };
    }

    // Text search
    if (search) {
      postMatchConditions.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { 'subjectData.name': { $regex: search, $options: 'i' } }
      ];
    }

    // Add post-match conditions
    if (Object.keys(postMatchConditions).length > 0) {
      pipeline.push({ $match: postMatchConditions });
    }

    // Sort stage
    let sortStage = {};
    switch (sort) {
      case 'rating':
        sortStage = { avgRating: -1, reviewCount: -1 };
        break;
      case 'price-low':
        sortStage = { hourlyRate: 1 };
        break;
      case 'price-high': 
        sortStage = { hourlyRate: -1 };
        break;
      case 'experience':
        sortStage = { experience: -1 };
        break;
      case 'newest':
        sortStage = { createdAt: -1 };
        break;
      default: // relevance
        sortStage = { avgRating: -1, reviewCount: -1, experience: -1 };
    }

    pipeline.push({ $sort: sortStage });

    // Project final fields
    pipeline.push({
      $project: {
        _id: 1,
        fullName: 1,
        avatar: 1,
        bio: 1,
        title: 1,
        subjects: '$subjectsData',
        experience: 1,
        hourlyRate: 1,
        rating: '$avgRating',
        reviewCount: 1,
        location: '$userData.address',
        education: 1,
        isVerified: 1,
        isOnline: 1,
        completedSessions: 1,
        responseTime: 1,
        availability: 1,
        createdAt: 1,
        gender: 1
      }
    });

    // Get total count for pagination
    const totalPipeline = [...pipeline, { $count: 'total' }];
    const totalResult = await Tutor.aggregate(totalPipeline);
    const total = totalResult[0]?.total || 0;

    // Add pagination to main pipeline
    const skip = (parseInt(page) - 1) * parseInt(limit);
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: parseInt(limit) });

    // Execute the query
    const tutors = await Tutor.aggregate(pipeline);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        tutors,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Search tutors error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi tìm kiếm gia sư'
    });
  }
});

// @desc    Get subjects
// @route   GET /api/tutors/subjects
// @access  Public
router.get('/subjects', async (req, res) => {
  try {
    const subjects = await Subject.find({ isActive: true })
      .sort({ name: 1 })
      .select('name icon color description');

    res.json({
      success: true,
      data: subjects
    });

  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách môn học'
    });
  }
});

// @desc    Get popular tutors
// @route   GET /api/tutors/popular
// @access  Public
router.get('/popular', async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const tutors = await Tutor.find({
      isActive: true,
      status: 'approved'
    })
    .populate('user', 'fullName avatar')
    .populate('subjects.subject', 'name icon color')
    .sort({ 'rating.average': -1, 'rating.count': -1 })
    .limit(parseInt(limit))
    .select('hourlyRate rating subjects location experience bio title');

    res.json({
      success: true,
      data: tutors
    });

  } catch (error) {
    console.error('Get popular tutors error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách gia sư phổ biến'
    });
  }
});

// @desc    Get tutor by ID
// @route   GET /api/tutors/:id
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.params.id)
      .populate('user', 'fullName email avatar isOnline lastActive gender createdAt')
      .populate('subjects.subject', 'name icon color');

    if (!tutor || !tutor.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy gia sư'
      });
    }

    // Check if current user has favorited this tutor
    let isFavorited = false;
    if (req.user) {
      const user = await User.findById(req.user.id);
      isFavorited = user.favorites.includes(tutor._id);
    }

    // Calculate rating breakdown for display
    const ratingBreakdown = tutor.rating?.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    // Format response data
    const responseData = {
      _id: tutor._id,
      fullName: tutor.user.fullName,
      avatar: tutor.user.avatar,
      email: tutor.user.email,
      gender: tutor.user.gender,
      isOnline: tutor.user.isOnline,
      lastActive: tutor.user.lastActive,
      createdAt: tutor.user.createdAt,
      title: tutor.title,
      bio: tutor.bio,
      subjects: tutor.subjects,
      experience: tutor.experienceYears,
      experienceYears: tutor.experienceYears,
      hourlyRate: tutor.hourlyRate,
      location: tutor.location,
      education: tutor.education,
      teachingMethods: tutor.teachingMethods,
      availability: tutor.availability,
      averageRating: tutor.rating?.average || 0,
      totalReviews: tutor.rating?.count || 0,
      ratingBreakdown: ratingBreakdown,
      completedSessions: tutor.stats?.completedBookings || 0,
      responseTime: tutor.stats?.responseTime || 0,
      isVerified: tutor.user.isVerified || tutor.isVerified,
      isFavorited: isFavorited,
      status: tutor.status,
      isActive: tutor.isActive
    };

    res.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Get tutor error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy thông tin gia sư'
    });
  }
});

// @desc    Get tutor reviews
// @route   GET /api/tutors/:id/reviews
// @access  Public
router.get('/:id/reviews', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
], handleValidationErrors, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      rating
    } = req.query;

    const tutor = await Tutor.findById(req.params.id);
    if (!tutor || !tutor.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy gia sư'
      });
    }

    // Build query conditions
    const conditions = { tutor: req.params.id };
    if (rating) {
      conditions.rating = parseInt(rating);
    }

    // Get reviews with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const reviews = await Review.find(conditions)
      .populate('user', 'fullName avatar')
      .populate('subject', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments(conditions);
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get tutor reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy đánh giá'
    });
  }
});

// @desc    Get tutor availability
// @route   GET /api/tutors/:id/availability
// @access  Public
router.get('/:id/availability', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy gia sư'
      });
    }

    // Get tutor's available time slots
    // This would typically check against bookings and tutor's schedule
    const availability = tutor.availability || [];

    res.json({
      success: true,
      data: {
        availability,
        timezone: 'Asia/Ho_Chi_Minh'
      }
    });

  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy lịch trống'
    });
  }
});

module.exports = router;