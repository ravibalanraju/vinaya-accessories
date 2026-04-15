const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')

const savedCartItemSchema = new mongoose.Schema(
  {
    productId: String,
    slug: String,
    name: String,
    price: Number,
    image: String,
    collection: String,
    quantity: {
      type: Number,
      default: 1,
    },
  },
  {
    _id: false,
    suppressReservedKeysWarning: true,
  },
)

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    savedCart: {
      type: [savedCartItemSchema],
      default: [],
    },
  },
  { timestamps: true },
)

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    next()
    return
  }

  this.password = await bcrypt.hash(this.password, 10)
  next()
})

userSchema.methods.matchPassword = async function matchPassword(password) {
  return bcrypt.compare(password, this.password)
}

module.exports = mongoose.models.User || mongoose.model('User', userSchema)
