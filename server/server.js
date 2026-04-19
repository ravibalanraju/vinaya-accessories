require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const morgan = require('morgan')
const connectDB = require('./config/db')
const { errorHandler, notFound } = require('./middleware/error')
const seedOwnerUser = require('./utils/seedOwnerUser')

const authRoutes = require('./routes/auth')
const productRoutes = require('./routes/products')
const orderRoutes = require('./routes/orders')
const cartRoutes = require('./routes/cart')
const adminRoutes = require('./routes/admin')
const storefrontRoutes = require('./routes/storefront')

const app = express()
const PORT = process.env.PORT || 5000
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim())
  : ['http://localhost:5173']

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
        return
      }

      callback(new Error('Origin not allowed by CORS.'))
    },
  }),
)
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

app.get('/', (req, res) => {
  res.json({
    message: 'Vinaya accessories API is running.',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'demo',
  })
})

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'demo',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/storefront', storefrontRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/admin', adminRoutes)

app.use(notFound)
app.use(errorHandler)

async function startServer() {
  const isDatabaseConnected = await connectDB()

  if (isDatabaseConnected) {
    await seedOwnerUser()
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`)
  })
}

startServer()
