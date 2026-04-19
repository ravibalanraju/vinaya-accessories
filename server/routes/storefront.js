const express = require('express')
const { getStorefrontSettings } = require('../controllers/storefrontController')

const router = express.Router()

router.get('/', getStorefrontSettings)

module.exports = router
