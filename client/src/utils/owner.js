export const OWNER_EMAIL =
  (import.meta.env.VITE_OWNER_EMAIL || 'ravibalan79@gmail.com').trim().toLowerCase()

export function isOwnerAdmin(userInfo) {
  return Boolean(
    userInfo?.isAdmin &&
      userInfo?.email &&
      userInfo.email.trim().toLowerCase() === OWNER_EMAIL,
  )
}
