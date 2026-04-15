const express = require('express')
const {
  getUserProfile,
  loginUser,
  registerUser,
} = require('../controllers/authController')
const { protect } = require('../middleware/auth')

const router = express.Router()

router.post('/login', loginUser)
router.post('/register', registerUser)
router.get('/profile', protect, getUserProfile)

module.exports = router
