"use client"

export interface NotificationPreference {
  userId: string
  emailNotifications: boolean
  smsNotifications: boolean
  webNotifications: boolean
  notificationTypes: {
    newOrder: boolean
    orderApproved: boolean
    driverAssigned: boolean
    shipmentUpdate: boolean
    systemAlert: boolean
    teamMessage: boolean
  }
  smsPhoneNumber?: string
  emailAddress?: string
  quietHours?: {
    enabled: boolean
    startTime: string
    endTime: string
  }
}

const PREFERENCES_KEY = "logistics_notification_preferences"

export function getDefaultPreferences(userId: string): NotificationPreference {
  return {
    userId,
    emailNotifications: true,
    smsNotifications: false,
    webNotifications: true,
    notificationTypes: {
      newOrder: true,
      orderApproved: true,
      driverAssigned: true,
      shipmentUpdate: true,
      systemAlert: true,
      teamMessage: true,
    },
    quietHours: {
      enabled: false,
      startTime: "22:00",
      endTime: "08:00",
    },
  }
}

export function getUserPreferences(userId: string): NotificationPreference {
  if (typeof window === "undefined") return getDefaultPreferences(userId)

  const preferences = localStorage.getItem(`${PREFERENCES_KEY}_${userId}`)
  if (!preferences) {
    const defaultPrefs = getDefaultPreferences(userId)
    saveUserPreferences(defaultPrefs)
    return defaultPrefs
  }
  return JSON.parse(preferences)
}

export function saveUserPreferences(preferences: NotificationPreference): void {
  if (typeof window === "undefined") return

  localStorage.setItem(`${PREFERENCES_KEY}_${preferences.userId}`, JSON.stringify(preferences))
}

export function updateUserPreferences(
  userId: string,
  updates: Partial<NotificationPreference>,
): NotificationPreference {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const current = getUserPreferences(userId)
  const updated = { ...current, ...updates, userId }
  saveUserPreferences(updated)
  return updated
}

export function shouldSendNotification(
  userId: string,
  notificationType: keyof NotificationPreference["notificationTypes"],
): boolean {
  const prefs = getUserPreferences(userId)

  if (!prefs.notificationTypes[notificationType]) {
    return false
  }

  if (prefs.quietHours?.enabled) {
    const now = new Date()
    const currentTime = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0")
    const startTime = prefs.quietHours.startTime
    const endTime = prefs.quietHours.endTime

    if (startTime < endTime) {
      if (currentTime >= startTime && currentTime < endTime) {
        return false
      }
    } else {
      if (currentTime >= startTime || currentTime < endTime) {
        return false
      }
    }
  }

  return true
}
