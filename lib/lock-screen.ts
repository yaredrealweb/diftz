"use client"

const LOCK_SCREEN_KEY = "logistics_lock_screen"
const LOCKED_USER_KEY = "logistics_locked_user"

export function lockScreen(userId?: string) {
  if (typeof window === "undefined") return
  localStorage.setItem(LOCK_SCREEN_KEY, "true")
  if (userId) {
    localStorage.setItem(LOCKED_USER_KEY, userId)
  }
  window.location.href = "/"
}

export function isScreenLocked(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem(LOCK_SCREEN_KEY) === "true"
}

export function unlockScreen() {
  if (typeof window === "undefined") return
  localStorage.removeItem(LOCK_SCREEN_KEY)
}

export function getLockedUserId(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(LOCKED_USER_KEY)
}

export function clearLockData() {
  if (typeof window === "undefined") return
  localStorage.removeItem(LOCK_SCREEN_KEY)
  localStorage.removeItem(LOCKED_USER_KEY)
}
