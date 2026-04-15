const express = require('express')
const { createOrder, getMyOrders } = require('../controllers/orderController')
const { protect } = require('../middleware/auth')

const router = express.Router()

router.route('/').post(protect, createOrder)
router.route('/mine').get(protect, getMyOrders)

module.exports = router
