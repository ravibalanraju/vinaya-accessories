const express = require('express')
const { getCart, saveCart } = require('../controllers/cartController')
const { protect } = require('../middleware/auth')

const router = express.Router()

router.route('/').get(protect, getCart).post(protect, saveCart)

module.exports = router
