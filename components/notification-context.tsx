"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { useAuth } from "@/components/auth-provider"
import { getNotificationsByUserId, markAsRead, type Notification } from "@/lib/notifications"
import { getUnreadCount } from "@/lib/notifications"

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markAsRead: (id: string) => void
  refreshNotifications: () => void
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  unreadCount: 0,
  markAsRead: () => {},
  refreshNotifications: () => {},
})

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshNotifications = useCallback(() => {
    if (user) {
      const userNotifications = getNotificationsByUserId(user.id)
      const count = getUnreadCount(user.id)
      setNotifications(userNotifications)
      setUnreadCount(count)
    }
  }, [user])

  const handleMarkAsRead = useCallback(
    (id: string) => {
      markAsRead(id)
      refreshNotifications()
    },
    [refreshNotifications],
  )

  useEffect(() => {
    refreshNotifications()
    const interval = setInterval(refreshNotifications, 5000) // Poll every 5 seconds
    return () => clearInterval(interval)
  }, [refreshNotifications])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead: handleMarkAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}
