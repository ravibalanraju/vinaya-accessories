const express = require('express')
const {
  getFeaturedProducts,
  getProductById,
  getProducts,
} = require('../controllers/productController')

const router = express.Router()

router.get('/', getProducts)
router.get('/featured', getFeaturedProducts)
router.get('/:id', getProductById)

module.exports = router
