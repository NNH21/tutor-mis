const { User, Tutor, Booking, Review } = require('../models');
const mongoose = require('mongoose');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    // User statistics
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalParents = await User.countDocuments({ role: 'parent' });
    const totalTutors = await User.countDocuments({ role: 'tutor' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    
    // New users this month
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: currentMonth }
    });
    const newUsersLastMonth = await User.countDocuments({
      createdAt: { $gte: lastMonth, $lt: currentMonth }
    });
    
    // Active users (last 30 days)
    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: thirtyDaysAgo }
    });
    
    // Booking statistics
    const totalBookings = await Booking.countDocuments().catch(() => 0);
    const pendingBookings = await Booking.countDocuments({ status: 'pending' }).catch(() => 0);
    const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' }).catch(() => 0);
    const completedBookings = await Booking.countDocuments({ status: 'completed' }).catch(() => 0);
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' }).catch(() => 0);
    
    // Bookings this month
    const bookingsThisMonth = await Booking.countDocuments({
      createdAt: { $gte: currentMonth }
    }).catch(() => 0);
    const bookingsLastMonth = await Booking.countDocuments({
      createdAt: { $gte: lastMonth, $lt: currentMonth }
    }).catch(() => 0);
    
    // Tutor statistics
    const activeTutors = await User.countDocuments({ 
      role: 'tutor', 
      status: 'active' 
    });
    const pendingTutors = await User.countDocuments({ 
      role: 'tutor', 
      status: 'pending' 
    });
    const verifiedTutors = await User.countDocuments({ 
      role: 'tutor', 
      isVerified: true 
    });
    
    // Revenue calculation (from Payment model or estimated from bookings)
    let totalRevenue = 0;
    let revenueThisMonth = 0;
    let revenueLastMonth = 0;
    
    try {
      const { Payment } = require('../models');
      
      // Get actual revenue from payments
      const revenueData = await Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;
      
      // Revenue this month
      const revenueThisMonthData = await Payment.aggregate([
        { 
          $match: { 
            status: 'completed',
            createdAt: { $gte: currentMonth }
          } 
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      revenueThisMonth = revenueThisMonthData.length > 0 ? revenueThisMonthData[0].total : 0;
      
      // Revenue last month
      const revenueLastMonthData = await Payment.aggregate([
        { 
          $match: { 
            status: 'completed',
            createdAt: { $gte: lastMonth, $lt: currentMonth }
          } 
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      revenueLastMonth = revenueLastMonthData.length > 0 ? revenueLastMonthData[0].total : 0;
      
    } catch (error) {
      // Fallback: estimate from completed bookings
      console.log('Payment model not found, using booking estimation');
      totalRevenue = completedBookings * 500000; // 500k VND average per session
      revenueThisMonth = bookingsThisMonth * 500000;
      revenueLastMonth = bookingsLastMonth * 500000;
    }
    
    // Calculate growth percentages
    const userGrowth = newUsersLastMonth > 0 
      ? Math.round(((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100)
      : newUsersThisMonth > 0 ? 100 : 0;
      
    const bookingGrowth = bookingsLastMonth > 0
      ? Math.round(((bookingsThisMonth - bookingsLastMonth) / bookingsLastMonth) * 100)
      : bookingsThisMonth > 0 ? 100 : 0;
      
    const revenueGrowth = revenueLastMonth > 0
      ? Math.round(((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100)
      : revenueThisMonth > 0 ? 100 : 0;
    
    // Get monthly data for charts (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      
      const monthUsers = await User.countDocuments({
        createdAt: { $gte: monthStart, $lte: monthEnd }
      });
      
      const monthBookings = await Booking.countDocuments({
        createdAt: { $gte: monthStart, $lte: monthEnd }
      }).catch(() => 0);
      
      monthlyData.push({
        month: monthStart.toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric' }),
        users: monthUsers,
        bookings: monthBookings,
        revenue: monthBookings * 500000 // Estimated revenue
      });
    }

    const stats = {
      overview: {
        totalUsers,
        totalTutors: activeTutors,
        totalBookings,
        totalRevenue,
        userGrowth,
        tutorGrowth: 0, // Can be calculated similarly
        bookingGrowth,
        revenueGrowth
      },
      users: {
        total: totalUsers,
        students: totalStudents,
        parents: totalParents,
        tutors: totalTutors,
        admins: totalAdmins,
        active: activeUsers,
        newThisMonth: newUsersThisMonth,
        growth: userGrowth
      },
      bookings: {
        total: totalBookings,
        pending: pendingBookings,
        confirmed: confirmedBookings,
        completed: completedBookings,
        cancelled: cancelledBookings,
        thisMonth: bookingsThisMonth,
        growth: bookingGrowth
      },
      tutors: {
        total: totalTutors,
        active: activeTutors,
        pending: pendingTutors,
        verified: verifiedTutors
      },
      revenue: {
        total: totalRevenue,
        thisMonth: revenueThisMonth,
        lastMonth: revenueLastMonth,
        growth: revenueGrowth
      },
      monthlyData,
      // Legacy fields for backward compatibility
      totalUsers,
      totalTutors: activeTutors,
      totalBookings,
      totalRevenue
    };

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// @desc    Get all users with pagination and filtering
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const role = req.query.role;
    const status = req.query.status;
    const search = req.query.search;
    
    // Build filter query
    let filter = {};
    
    if (role) {
      filter.role = role;
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const startIndex = (page - 1) * limit;
    const total = await User.countDocuments(filter);
    
    // Get users
    const users = await User.find(filter)
      .select('-password -passwordResetToken -emailVerificationToken')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex);
    
    // Pagination result
    const pagination = {};
    
    if (startIndex + limit < total) {
      pagination.next = {
        page: page + 1,
        limit: limit
      };
    }
    
    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit: limit
      };
    }

    res.status(200).json({
      success: true,
      count: users.length,
      total: total,
      pagination: pagination,
      data: {
        users: users
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// @desc    Get single user by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -passwordResetToken -emailVerificationToken');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user: user
      }
    });

  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// @desc    Update user (role, status, etc.)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin only)
const updateUser = async (req, res) => {
  try {
    const { role, status, firstName, lastName, fullName, phone } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Prevent admin from changing their own role
    if (user._id.toString() === req.user._id.toString() && role && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own admin role'
      });
    }
    
    // Update fields
    if (role) user.role = role;
    if (status) user.status = status;
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        user: user
      }
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }
    
    // Prevent deleting other admins
    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin accounts'
      });
    }
    
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};

// @desc    Get recent activities
// @route   GET /api/admin/activities
// @access  Private (Admin only)
const getRecentActivities = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Get recent user registrations
    const recentUsers = await User.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select('fullName email role createdAt');
    
    // Get recent bookings (if collection exists)
    let recentBookings = [];
    try {
      recentBookings = await Booking.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('student', 'fullName email')
        .populate('tutor', 'fullName email');
    } catch (err) {
      console.log('Bookings collection not found');
    }
    
    // Combine activities
    const activities = [];
    
    // Add user activities
    recentUsers.forEach(user => {
      activities.push({
        type: 'user',
        title: `Người dùng mới đăng ký: ${user.fullName || user.email}`,
        description: `Vai trò: ${user.role}`,
        createdAt: user.createdAt,
        userId: user._id
      });
    });
    
    // Add booking activities
    recentBookings.forEach(booking => {
      activities.push({
        type: 'booking',
        title: `Lịch học mới được đặt`,
        description: `${booking.student?.fullName} đặt lịch với ${booking.tutor?.fullName}`,
        createdAt: booking.createdAt,
        bookingId: booking._id
      });
    });
    
    // Sort by date and limit
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const limitedActivities = activities.slice(0, limit);

    res.status(200).json({
      success: true,
      data: {
        activities: limitedActivities
      }
    });

  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent activities',
      error: error.message
    });
  }
};

// @desc    Create new user (by admin)
// @route   POST /api/admin/users
// @access  Private (Admin only)
const createUser = async (req, res) => {
  try {
    const { email, password, fullName, role, phone, status } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    // Create user
    const user = await User.create({
      email,
      password,
      fullName,
      role: role || 'student',
      phone,
      status: status || 'active',
      provider: ['local'],
      isEmailVerified: true // Admin created users are auto-verified
    });
    
    // Remove password from response
    user.password = undefined;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: user
      }
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user',
      error: error.message
    });
  }
};

// @desc    Bulk user actions
// @route   POST /api/admin/users/bulk
// @access  Private (Admin only)
const bulkUserActions = async (req, res) => {
  try {
    const { action, userIds } = req.body;

    if (!action || !userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request parameters'
      });
    }

    let result = {};
    let message = '';

    switch (action) {
      case 'delete':
        // Prevent deleting current admin user and other admins
        const usersToDelete = await User.find({ 
          _id: { $in: userIds },
          role: { $ne: 'admin' }
        });
        const deleteIds = usersToDelete.map(u => u._id);
        
        result = await User.deleteMany({ _id: { $in: deleteIds } });
        message = `Đã xóa ${result.deletedCount} người dùng`;
        break;

      case 'activate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { status: 'active', updatedAt: new Date() }
        );
        message = `Đã kích hoạt ${result.modifiedCount} người dùng`;
        break;

      case 'deactivate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { status: 'inactive', updatedAt: new Date() }
        );
        message = `Đã vô hiệu hóa ${result.modifiedCount} người dùng`;
        break;

      case 'suspend':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { status: 'suspended', updatedAt: new Date() }
        );
        message = `Đã khóa ${result.modifiedCount} người dùng`;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }

    res.status(200).json({
      success: true,
      message,
      data: {
        affectedCount: result.modifiedCount || result.deletedCount,
        action
      }
    });

  } catch (error) {
    console.error('Bulk user actions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing bulk action',
      error: error.message
    });
  }
};

// @desc    Get all tutors with filtering and stats
// @route   GET /api/admin/tutors
// @access  Private (Admin only)
const getAllTutors = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      verified,
      search,
      subject,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter for tutors
    const userFilter = { role: 'tutor' };
    
    if (status && status !== 'all') userFilter.status = status;
    if (verified !== undefined) userFilter.isVerified = verified === 'true';
    
    if (search) {
      userFilter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get tutor users
    const tutorUsers = await User.find(userFilter)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get tutor profiles and merge with user data
    const tutorsWithProfiles = await Promise.all(tutorUsers.map(async (user) => {
      try {
        // Get tutor profile
        const tutorProfile = await Tutor.findOne({ user: user._id }).lean();
        
        // Get booking statistics
        const bookingCount = await Booking.countDocuments({ tutor: user._id });
        const completedBookings = await Booking.countDocuments({ 
          tutor: user._id, 
          status: 'completed' 
        });
        
        // Get review statistics
        const reviewStats = await Review.aggregate([
          { $match: { tutor: user._id } },
          { 
            $group: { 
              _id: null, 
              avgRating: { $avg: '$rating' },
              totalReviews: { $sum: 1 }
            } 
          }
        ]);

        return {
          ...user,
          tutorProfile: tutorProfile || {},
          stats: {
            bookingCount,
            completedBookings,
            avgRating: reviewStats[0]?.avgRating || 0,
            totalReviews: reviewStats[0]?.totalReviews || 0
          }
        };
      } catch (error) {
        console.error(`Error getting tutor data for ${user._id}:`, error);
        return {
          ...user,
          tutorProfile: {},
          stats: { bookingCount: 0, completedBookings: 0, avgRating: 0, totalReviews: 0 }
        };
      }
    }));

    // Filter by subject if specified
    let filteredTutors = tutorsWithProfiles;
    if (subject && subject !== 'all') {
      filteredTutors = tutorsWithProfiles.filter(tutor => 
        tutor.tutorProfile.subjects?.includes(subject)
      );
    }

    // Get total count
    const total = await User.countDocuments(userFilter);

    res.status(200).json({
      success: true,
      data: {
        tutors: filteredTutors,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalTutors: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      },
      total: total
    });

  } catch (error) {
    console.error('Get all tutors error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tutors',
      error: error.message
    });
  }
};

// @desc    Approve tutor application
// @route   PUT /api/admin/tutors/:id/approve
// @access  Private (Admin only)
const approveTutor = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved, reason } = req.body;

    console.log(`Approving tutor ${id}: approved=${approved}, reason=${reason}`); // Debug log

    // Find tutor user
    const tutorUser = await User.findById(id);
    if (!tutorUser || tutorUser.role !== 'tutor') {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found'
      });
    }

    console.log(`Before update: isVerified=${tutorUser.isVerified}, status=${tutorUser.status}`); // Debug log

    // Update verification status
    tutorUser.isVerified = approved;
    tutorUser.status = approved ? 'active' : 'inactive';
    const saveResult = await tutorUser.save();
    
    console.log(`After save: isVerified=${saveResult.isVerified}, status=${saveResult.status}`); // Debug log

    // Update tutor profile if exists
    await Tutor.findOneAndUpdate(
      { user: id },
      { 
        isApproved: approved,
        approvalDate: approved ? new Date() : null,
        approvalReason: reason || null,
        approvedBy: req.user._id
      },
      { upsert: true }
    );

    // Send notification email (implement later)
    // await sendTutorApprovalEmail(tutorUser.email, approved, reason);

    res.status(200).json({
      success: true,
      message: `Tutor ${approved ? 'approved' : 'rejected'} successfully`,
      data: {
        tutorId: id,
        approved,
        reason
      }
    });

  } catch (error) {
    console.error('Approve tutor error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing tutor approval',
      error: error.message
    });
  }
};

// @desc    Get tutor details with full profile
// @route   GET /api/admin/tutors/:id
// @access  Private (Admin only)
const getTutorDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Get tutor user
    const tutorUser = await User.findById(id).select('-password');
    if (!tutorUser || tutorUser.role !== 'tutor') {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found'
      });
    }

    // Get tutor profile
    const tutorProfile = await Tutor.findOne({ user: id }).lean();

    // Get detailed statistics
    const bookings = await Booking.find({ tutor: id })
      .populate('student', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(10);

    const reviews = await Review.find({ tutor: id })
      .populate('student', 'fullName')
      .sort({ createdAt: -1 })
      .limit(10);

    const stats = {
      totalBookings: await Booking.countDocuments({ tutor: id }),
      completedBookings: await Booking.countDocuments({ tutor: id, status: 'completed' }),
      pendingBookings: await Booking.countDocuments({ tutor: id, status: 'pending' }),
      totalEarnings: await Booking.aggregate([
        { $match: { tutor: new mongoose.Types.ObjectId(id), status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]).then(result => result[0]?.total || 0),
      avgRating: await Review.aggregate([
        { $match: { tutor: new mongoose.Types.ObjectId(id) } },
        { $group: { _id: null, avg: { $avg: '$rating' } } }
      ]).then(result => result[0]?.avg || 0),
      totalReviews: await Review.countDocuments({ tutor: id })
    };

    res.status(200).json({
      success: true,
      data: {
        user: tutorUser,
        profile: tutorProfile || {},
        stats,
        recentBookings: bookings,
        recentReviews: reviews
      }
    });

  } catch (error) {
    console.error('Get tutor details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tutor details',
      error: error.message
    });
  }
};

// @desc    Update tutor profile
// @route   PUT /api/admin/tutors/:id
// @access  Private (Admin only)
const updateTutorProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Separate user data from tutor profile data
    const userFields = ['fullName', 'phone', 'status', 'isVerified'];
    const tutorFields = ['bio', 'experience', 'education', 'subjects', 'hourlyRate', 'availability'];

    const userUpdate = {};
    const tutorUpdate = {};

    Object.keys(updateData).forEach(key => {
      if (userFields.includes(key)) {
        userUpdate[key] = updateData[key];
      } else if (tutorFields.includes(key)) {
        tutorUpdate[key] = updateData[key];
      }
    });

    // Update user data
    if (Object.keys(userUpdate).length > 0) {
      await User.findByIdAndUpdate(id, userUpdate);
    }

    // Update tutor profile
    if (Object.keys(tutorUpdate).length > 0) {
      await Tutor.findOneAndUpdate(
        { user: id },
        { ...tutorUpdate, updatedAt: new Date() },
        { upsert: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Tutor profile updated successfully'
    });

  } catch (error) {
    console.error('Update tutor profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating tutor profile',
      error: error.message
    });
  }
};

// @desc    Bulk tutor actions
// @route   POST /api/admin/tutors/bulk
// @access  Private (Admin only)
const bulkTutorActions = async (req, res) => {
  try {
    const { action, tutorIds } = req.body;

    if (!action || !tutorIds || !Array.isArray(tutorIds) || tutorIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request parameters'
      });
    }

    let result = {};
    let message = '';

    switch (action) {
      case 'approve':
        result = await User.updateMany(
          { _id: { $in: tutorIds }, role: 'tutor' },
          { isVerified: true, status: 'active' }
        );
        await Tutor.updateMany(
          { user: { $in: tutorIds } },
          { isApproved: true, approvalDate: new Date(), approvedBy: req.user._id }
        );
        message = `Đã duyệt ${result.modifiedCount} gia sư`;
        break;

      case 'reject':
        result = await User.updateMany(
          { _id: { $in: tutorIds }, role: 'tutor' },
          { isVerified: false, status: 'inactive' }
        );
        await Tutor.updateMany(
          { user: { $in: tutorIds } },
          { isApproved: false, approvalDate: null }
        );
        message = `Đã từ chối ${result.modifiedCount} gia sư`;
        break;

      case 'suspend':
        result = await User.updateMany(
          { _id: { $in: tutorIds }, role: 'tutor' },
          { status: 'suspended' }
        );
        message = `Đã đình chỉ ${result.modifiedCount} gia sư`;
        break;

      case 'reactivate':
        result = await User.updateMany(
          { _id: { $in: tutorIds }, role: 'tutor' },
          { status: 'active' }
        );
        message = `Đã kích hoạt lại ${result.modifiedCount} gia sư`;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }

    res.status(200).json({
      success: true,
      message,
      data: {
        affectedCount: result.modifiedCount,
        action
      }
    });

  } catch (error) {
    console.error('Bulk tutor actions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing bulk action',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getRecentActivities,
  createUser,
  bulkUserActions,
  getAllTutors,
  approveTutor,
  getTutorDetails,
  updateTutorProfile,
  bulkTutorActions
};