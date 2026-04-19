const DEFAULT_OWNER_EMAIL = 'ravibalan79@gmail.com'
const DEFAULT_OWNER_NAME = 'Ravibalan Raju'
const DEFAULT_DEMO_OWNER_PASSWORD = 'Admin@123'

function normalizeEmail(email = '') {
  return email.trim().toLowerCase()
}

function getOwnerEmail() {
  return normalizeEmail(process.env.OWNER_EMAIL || DEFAULT_OWNER_EMAIL)
}

function getOwnerName() {
  return process.env.OWNER_NAME?.trim() || DEFAULT_OWNER_NAME
}

function getOwnerPassword() {
  return process.env.OWNER_PASSWORD?.trim() || ''
}

function getDemoOwnerPassword() {
  return getOwnerPassword() || DEFAULT_DEMO_OWNER_PASSWORD
}

function isOwnerEmail(email = '') {
  return normalizeEmail(email) === getOwnerEmail()
}

module.exports = {
  getOwnerEmail,
  getOwnerName,
  getOwnerPassword,
  getDemoOwnerPassword,
  isOwnerEmail,
}
