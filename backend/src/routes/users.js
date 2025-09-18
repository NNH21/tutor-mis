const express = require('express');
const { body, param } = require('express-validator');
const { User, Tutor } = require('../models');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// @desc    Get user favorites
// @route   GET /api/users/favorites
// @access  Private
router.get('/favorites', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'favorites',
        populate: {
          path: 'user',
          select: 'fullName avatar'
        }
      })
      .populate({
        path: 'favorites',
        populate: {
          path: 'subjects.subject',
          select: 'name icon'
        }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    res.json({
      success: true,
      data: user.favorites
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách yêu thích'
    });
  }
});

// @desc    Add tutor to favorites
// @route   POST /api/users/favorites/:tutorId
// @access  Private
router.post('/favorites/:tutorId', [
  param('tutorId').isMongoId().withMessage('ID gia sư không hợp lệ')
], handleValidationErrors, protect, async (req, res) => {
  try {
    const { tutorId } = req.params;

    // Check if tutor exists
    const tutor = await Tutor.findById(tutorId);
    if (!tutor || !tutor.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy gia sư'
      });
    }

    // Check if already in favorites
    const user = await User.findById(req.user.id);
    if (user.favorites.includes(tutorId)) {
      return res.status(400).json({
        success: false,
        message: 'Gia sư đã có trong danh sách yêu thích'
      });
    }

    // Add to favorites
    user.favorites.push(tutorId);
    await user.save();

    res.json({
      success: true,
      message: 'Đã thêm gia sư vào danh sách yêu thích'
    });

  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi thêm vào yêu thích'
    });
  }
});

// @desc    Remove tutor from favorites
// @route   DELETE /api/users/favorites/:tutorId
// @access  Private
router.delete('/favorites/:tutorId', [
  param('tutorId').isMongoId().withMessage('ID gia sư không hợp lệ')
], handleValidationErrors, protect, async (req, res) => {
  try {
    const { tutorId } = req.params;

    const user = await User.findById(req.user.id);
    
    // Remove from favorites
    user.favorites = user.favorites.filter(fav => fav.toString() !== tutorId);
    await user.save();

    res.json({
      success: true,
      message: 'Đã xóa gia sư khỏi danh sách yêu thích'
    });

  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi xóa khỏi yêu thích'
    });
  }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy thông tin cá nhân'
    });
  }
});

// Placeholder routes - will be implemented later
router.get('/', (req, res) => {
  res.json({ message: 'Users routes - Coming soon' });
});

module.exports = router;