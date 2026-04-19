const mongoose = require('mongoose')
const StoreSettings = require('../models/StoreSettings')
const { demoStorefrontSettings } = require('../data/demoStore')

function readSource(value) {
  return value?.toObject ? value.toObject() : { ...value }
}

function sanitizeString(value, fallback = '') {
  if (typeof value !== 'string') {
    return fallback
  }

  const trimmed = value.trim()
  return trimmed || fallback
}

function normalizeStringList(items, fallback = [], limit = 6) {
  const source = Array.isArray(items) ? items : fallback
  const normalized = source
    .map((item) => sanitizeString(item))
    .filter(Boolean)
    .slice(0, limit)

  return normalized.length
    ? normalized
    : fallback.map((item) => sanitizeString(item)).filter(Boolean).slice(0, limit)
}

function normalizeInfoCards(items, fallback = []) {
  const source = Array.isArray(items) ? items : fallback
  const normalized = source
    .map((card, index) => {
      const fallbackCard = fallback[index] || { title: '', copy: '' }

      return {
        title: sanitizeString(card?.title, fallbackCard.title),
        copy: sanitizeString(card?.copy, fallbackCard.copy),
      }
    })
    .filter((card) => card.title || card.copy)
    .slice(0, 3)

  return normalized.length
    ? normalized
    : fallback
        .map((card) => ({
          title: sanitizeString(card.title),
          copy: sanitizeString(card.copy),
        }))
        .filter((card) => card.title || card.copy)
        .slice(0, 3)
}

function normalizeLookbookShots(items, fallback = []) {
  const source = Array.isArray(items) ? items : fallback
  const normalized = source
    .map((shot, index) => {
      const fallbackShot = fallback[index] || { image: '', title: '', copy: '' }

      return {
        image: sanitizeString(shot?.image, fallbackShot.image),
        title: sanitizeString(shot?.title, fallbackShot.title),
        copy: sanitizeString(shot?.copy, fallbackShot.copy),
      }
    })
    .filter((shot) => shot.image || shot.title || shot.copy)
    .slice(0, 3)

  return normalized.length
    ? normalized
    : fallback
        .map((shot) => ({
          image: sanitizeString(shot.image),
          title: sanitizeString(shot.title),
          copy: sanitizeString(shot.copy),
        }))
        .filter((shot) => shot.image || shot.title || shot.copy)
        .slice(0, 3)
}

function normalizeStorefrontSettings(settings = {}) {
  const fallback = readSource(demoStorefrontSettings)
  const source = readSource(settings)

  return {
    key: 'primary',
    brandName: sanitizeString(source.brandName, fallback.brandName),
    brandTagline: sanitizeString(source.brandTagline, fallback.brandTagline),
    heroEyebrow: sanitizeString(source.heroEyebrow, fallback.heroEyebrow),
    heroTitle: sanitizeString(source.heroTitle, fallback.heroTitle),
    heroLead: sanitizeString(source.heroLead, fallback.heroLead),
    announcementText: sanitizeString(
      source.announcementText,
      fallback.announcementText,
    ),
    footerHeading: sanitizeString(source.footerHeading, fallback.footerHeading),
    footerCopy: sanitizeString(source.footerCopy, fallback.footerCopy),
    supportEmail: sanitizeString(source.supportEmail, fallback.supportEmail),
    supportPhone: sanitizeString(source.supportPhone, fallback.supportPhone),
    supportLocation: sanitizeString(
      source.supportLocation,
      fallback.supportLocation,
    ),
    featuredSectionTitle: sanitizeString(
      source.featuredSectionTitle,
      fallback.featuredSectionTitle,
    ),
    featuredSectionDescription: sanitizeString(
      source.featuredSectionDescription,
      fallback.featuredSectionDescription,
    ),
    collectionCards: normalizeInfoCards(
      source.collectionCards,
      fallback.collectionCards,
    ),
    serviceCards: normalizeStringList(
      source.serviceCards,
      fallback.serviceCards,
      6,
    ),
    lookbookShots: normalizeLookbookShots(
      source.lookbookShots,
      fallback.lookbookShots,
    ),
  }
}

function buildStorefrontPayload(body = {}) {
  return normalizeStorefrontSettings(body)
}

async function getActiveStorefrontSettings() {
  if (mongoose.connection.readyState === 1) {
    const settings = await StoreSettings.findOne({ key: 'primary' })

    if (settings) {
      return {
        settings: normalizeStorefrontSettings(settings),
        source: 'database',
      }
    }
  }

  return {
    settings: normalizeStorefrontSettings(demoStorefrontSettings),
    source: 'demo',
  }
}

module.exports = {
  buildStorefrontPayload,
  getActiveStorefrontSettings,
  normalizeStorefrontSettings,
}
