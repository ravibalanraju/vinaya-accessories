const express = require('express')
const {
  createProduct,
  deleteProduct,
  getAdminOverview,
  updateProduct,
} = require('../controllers/adminController')
const { adminOnly, protect } = require('../middleware/auth')

const router = express.Router()

router.use(protect, adminOnly)
router.get('/overview', getAdminOverview)
router.post('/products', createProduct)
router.put('/products/:id', updateProduct)
router.delete('/products/:id', deleteProduct)

module.exports = router
