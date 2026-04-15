const CART_KEY = 'vinaya-cart'
const USER_KEY = 'vinaya-user'

function readJSON(key, fallback) {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage issues and keep the UI usable.
  }
}

export function loadCartState() {
  return readJSON(CART_KEY, [])
}

export function saveCartState(items) {
  writeJSON(CART_KEY, items)
}

export function loadUserState() {
  return readJSON(USER_KEY, null)
}

export function saveUserState(userInfo) {
  writeJSON(USER_KEY, userInfo)
}

export function clearUserState() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(USER_KEY)
}
