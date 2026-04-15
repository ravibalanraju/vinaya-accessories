const mongoose = require('mongoose')

async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.log('MongoDB not configured. Starting in demo mode.')
    return false
  }

  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('MongoDB connected successfully.')
    return true
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    console.log('Continuing in demo mode.')
    return false
  }
}

module.exports = connectDB
