const express = require('express')
const {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getAdminDashboard,
  getAdminOverview,
  updateCategory,
  updateOrderStatus,
  updateProduct,
  updateStorefrontSettings,
} = require('../controllers/adminController')
const { adminOnly, protect } = require('../middleware/auth')

const router = express.Router()

router.use(protect, adminOnly)
router.get('/dashboard', getAdminDashboard)
router.get('/overview', getAdminOverview)
router.post('/products', createProduct)
router.put('/products/:id', updateProduct)
router.delete('/products/:id', deleteProduct)
router.post('/categories', createCategory)
router.put('/categories/:id', updateCategory)
router.delete('/categories/:id', deleteCategory)
router.patch('/orders/:id/status', updateOrderStatus)
router.put('/storefront', updateStorefrontSettings)

module.exports = router
