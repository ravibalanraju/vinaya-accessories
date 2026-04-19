const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const User = require('../models/User')
const { demoUsers } = require('../data/demoStore')
const { isOwnerEmail } = require('../utils/ownerConfig')

function stripPassword(user) {
  const sourceUser = user.toObject ? user.toObject() : { ...user }
  const { password, ...safeUser } = sourceUser
  return safeUser
}

async function protect(req, res, next) {
  const authHeader = req.headers.authorization || ''

  if (!authHeader.startsWith('Bearer ')) {
    res.status(401)
    throw new Error('Not authorized. Please sign in first.')
  }

  const token = authHeader.split(' ')[1]
  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'vinaya-dev-secret')

  let user = null

  if (
    decoded.source !== 'demo' &&
    mongoose.connection.readyState === 1 &&
    mongoose.isValidObjectId(decoded.id)
  ) {
    const dbUser = await User.findById(decoded.id).select('-password')

    if (dbUser) {
      user = {
        ...dbUser.toObject(),
        source: 'db',
      }
    }
  }

  if (!user) {
    const demoUser = demoUsers.find((item) => item._id === decoded.id)

    if (demoUser) {
      user = {
        ...stripPassword(demoUser),
        source: 'demo',
      }
    }
  }

  if (!user) {
    res.status(401)
    throw new Error('Not authorized. User was not found.')
  }

  req.user = user
  next()
}

function adminOnly(req, res, next) {
  if (!req.user?.isAdmin || !isOwnerEmail(req.user.email)) {
    res.status(403)
    throw new Error('Owner admin access required.')
  }

  next()
}

module.exports = {
  protect,
  adminOnly,
}
