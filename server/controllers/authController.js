const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const User = require('../models/User')
const { demoUsers } = require('../data/demoStore')
const generateToken = require('../utils/generateToken')

function sanitizeUser(user) {
  const sourceUser = user.toObject ? user.toObject() : { ...user }
  const { password, ...safeUser } = sourceUser
  return safeUser
}

function buildAuthPayload(user, source) {
  const safeUser = sanitizeUser(user)

  return {
    ...safeUser,
    source,
    token: generateToken({
      _id: safeUser._id,
      isAdmin: safeUser.isAdmin,
      source,
    }),
  }
}

function normalizeEmail(email = '') {
  return email.trim().toLowerCase()
}

async function registerUser(req, res) {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    res.status(400)
    throw new Error('Name, email, and password are required.')
  }

  const normalizedEmail = normalizeEmail(email)

  let existingUser = null

  if (mongoose.connection.readyState === 1) {
    existingUser = await User.findOne({ email: normalizedEmail })
  }

  if (!existingUser) {
    existingUser = demoUsers.find((item) => item.email === normalizedEmail)
  }

  if (existingUser) {
    res.status(400)
    throw new Error('An account with that email already exists.')
  }

  if (mongoose.connection.readyState === 1) {
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    })

    res.status(201).json(buildAuthPayload(user, 'db'))
    return
  }

  const user = {
    _id: `demo-user-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password: bcrypt.hashSync(password, 10),
    isAdmin: false,
    source: 'demo',
    savedCart: [],
    createdAt: new Date().toISOString(),
  }

  demoUsers.push(user)

  res.status(201).json(buildAuthPayload(user, 'demo'))
}

async function loginUser(req, res) {
  const { email, password } = req.body

  if (!email || !password) {
    res.status(400)
    throw new Error('Email and password are required.')
  }

  const normalizedEmail = normalizeEmail(email)

  if (mongoose.connection.readyState === 1) {
    const dbUser = await User.findOne({ email: normalizedEmail })

    if (dbUser && (await dbUser.matchPassword(password))) {
      res.json(buildAuthPayload(dbUser, 'db'))
      return
    }
  }

  const demoUser = demoUsers.find((item) => item.email === normalizedEmail)

  if (demoUser && (await bcrypt.compare(password, demoUser.password))) {
    res.json(buildAuthPayload(demoUser, 'demo'))
    return
  }

  res.status(401)
  throw new Error('Invalid email or password.')
}

async function getUserProfile(req, res) {
  res.json({
    ...req.user,
    source: req.user.source || 'demo',
  })
}

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
}
