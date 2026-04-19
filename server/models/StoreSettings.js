const mongoose = require('mongoose')

const infoCardSchema = new mongoose.Schema(
  {
    title: String,
    copy: String,
  },
  { _id: false },
)

const lookbookShotSchema = new mongoose.Schema(
  {
    image: String,
    title: String,
    copy: String,
  },
  { _id: false },
)

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'primary',
    },
    brandName: {
      type: String,
      default: '',
    },
    brandTagline: {
      type: String,
      default: '',
    },
    heroEyebrow: {
      type: String,
      default: '',
    },
    heroTitle: {
      type: String,
      default: '',
    },
    heroLead: {
      type: String,
      default: '',
    },
    announcementText: {
      type: String,
      default: '',
    },
    footerHeading: {
      type: String,
      default: '',
    },
    footerCopy: {
      type: String,
      default: '',
    },
    supportEmail: {
      type: String,
      default: '',
    },
    supportPhone: {
      type: String,
      default: '',
    },
    supportLocation: {
      type: String,
      default: '',
    },
    featuredSectionTitle: {
      type: String,
      default: '',
    },
    featuredSectionDescription: {
      type: String,
      default: '',
    },
    collectionCards: {
      type: [infoCardSchema],
      default: [],
    },
    serviceCards: {
      type: [String],
      default: [],
    },
    lookbookShots: {
      type: [lookbookShotSchema],
      default: [],
    },
  },
  { timestamps: true },
)

module.exports =
  mongoose.models.StoreSettings ||
  mongoose.model('StoreSettings', storeSettingsSchema)
