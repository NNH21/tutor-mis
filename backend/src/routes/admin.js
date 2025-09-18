const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/admin');
const { protect, requireAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Apply protection and admin requirement to all routes
router.use(protect);
router.use(requireAdmin);

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
router.get('/stats', getDashboardStats);

// @desc    Get recent activities
// @route   GET /api/admin/activities
// @access  Private (Admin only)
router.get('/activities', getRecentActivities);

// User management routes
// @desc    Get all users with pagination and filtering
// @route   GET /api/admin/users
// @access  Private (Admin only)
router.get('/users', getAllUsers);

// @desc    Create new user
// @route   POST /api/admin/users
// @access  Private (Admin only)
router.post('/users', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('fullName')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Full name must be at least 2 characters'),
  body('role')
    .optional()
    .isIn(['student', 'parent', 'tutor', 'admin'])
    .withMessage('Role must be one of: student, parent, tutor, admin'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10,11}$/)
    .withMessage('Phone number must be 10-11 digits'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Status must be one of: active, inactive, suspended'),
  handleValidationErrors
], createUser);

// @desc    Get single user by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
router.get('/users/:id', getUserById);

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (Admin only)
router.put('/users/:id', [
  body('role')
    .optional()
    .isIn(['student', 'parent', 'tutor', 'admin'])
    .withMessage('Role must be one of: student, parent, tutor, admin'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Status must be one of: active, inactive, suspended'),
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('First name cannot be empty'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Last name cannot be empty'),
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Full name must be at least 2 characters'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10,11}$/)
    .withMessage('Phone number must be 10-11 digits'),
  handleValidationErrors
], updateUser);

// @desc    Bulk user actions
// @route   POST /api/admin/users/bulk
// @access  Private (Admin only)
router.post('/users/bulk', [
  body('action')
    .isIn(['delete', 'activate', 'deactivate', 'suspend'])
    .withMessage('Action must be one of: delete, activate, deactivate, suspend'),
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs must be a non-empty array'),
  body('userIds.*')
    .isMongoId()
    .withMessage('Each user ID must be a valid MongoDB ObjectId'),
  handleValidationErrors
], bulkUserActions);

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
router.delete('/users/:id', deleteUser);

// Tutor management routes
// @desc    Get all tutors with filtering
// @route   GET /api/admin/tutors
// @access  Private (Admin only)
router.get('/tutors', getAllTutors);

// @desc    Bulk tutor actions
// @route   POST /api/admin/tutors/bulk
// @access  Private (Admin only)
router.post('/tutors/bulk', [
  body('action')
    .isIn(['approve', 'reject', 'suspend', 'reactivate'])
    .withMessage('Action must be one of: approve, reject, suspend, reactivate'),
  body('tutorIds')
    .isArray({ min: 1 })
    .withMessage('Tutor IDs must be a non-empty array'),
  body('tutorIds.*')
    .isMongoId()
    .withMessage('Each tutor ID must be a valid MongoDB ObjectId'),
  handleValidationErrors
], bulkTutorActions);

// @desc    Get tutor details
// @route   GET /api/admin/tutors/:id
// @access  Private (Admin only)
router.get('/tutors/:id', getTutorDetails);

// @desc    Update tutor profile
// @route   PUT /api/admin/tutors/:id
// @access  Private (Admin only)
router.put('/tutors/:id', [
  body('hourlyRate')
    .optional()
    .isNumeric()
    .withMessage('Hourly rate must be a number'),
  body('subjects')
    .optional()
    .isArray()
    .withMessage('Subjects must be an array'),
  body('experience')
    .optional()
    .isNumeric()
    .withMessage('Experience must be a number'),
  handleValidationErrors
], updateTutorProfile);

// @desc    Approve/reject tutor
// @route   PUT /api/admin/tutors/:id/approve
// @access  Private (Admin only)
router.put('/tutors/:id/approve', [
  body('approved')
    .isBoolean()
    .withMessage('Approved must be a boolean'),
  body('reason')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Reason cannot be empty if provided'),
  handleValidationErrors
], approveTutor);

module.exports = router;