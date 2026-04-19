const { getActiveStorefrontSettings } = require('../utils/storefrontSettings')

async function getStorefrontSettings(req, res) {
  const payload = await getActiveStorefrontSettings()
  res.json(payload)
}

module.exports = {
  getStorefrontSettings,
}
