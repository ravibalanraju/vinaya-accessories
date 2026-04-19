const User = require('../models/User')
const {
  getOwnerEmail,
  getOwnerName,
  getOwnerPassword,
} = require('./ownerConfig')

async function seedOwnerUser() {
  const ownerPassword = getOwnerPassword()

  if (!ownerPassword) {
    console.log('OWNER_PASSWORD not configured. Skipping owner account seed.')
    return
  }

  const ownerEmail = getOwnerEmail()
  const existingUser = await User.findOne({ email: ownerEmail })

  if (!existingUser) {
    await User.create({
      name: getOwnerName(),
      email: ownerEmail,
      password: ownerPassword,
      isAdmin: true,
    })
    console.log(`Owner account seeded for ${ownerEmail}.`)
    return
  }

  if (!existingUser.isAdmin) {
    existingUser.isAdmin = true
    await existingUser.save()
    console.log(`Owner account updated with admin access for ${ownerEmail}.`)
  }
}

module.exports = seedOwnerUser
