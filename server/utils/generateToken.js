const jwt = require('jsonwebtoken')

function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      isAdmin: Boolean(user.isAdmin),
      source: user.source || 'db',
    },
    process.env.JWT_SECRET || 'vinaya-dev-secret',
    { expiresIn: '30d' },
  )
}

module.exports = generateToken
