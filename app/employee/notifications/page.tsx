"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { getNotificationsByUserId, markAsRead, deleteNotification, type Notification } from "@/lib/notifications"
import { NotificationCenter } from "@/components/notification-center"

export default function EmployeeNotificationsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    if (!loading && (!user || user.role !== "employee")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      setNotifications(getNotificationsByUserId(user.id))
    }
  }, [user])

  const handleMarkAsRead = (id: string) => {
    markAsRead(id)
    if (user) {
      setNotifications(getNotificationsByUserId(user.id))
    }
  }

  const handleDelete = (id: string) => {
    deleteNotification(id)
    if (user) {
      setNotifications(getNotificationsByUserId(user.id))
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">Stay updated with system and shipment notifications</p>
      </div>

      <NotificationCenter notifications={notifications} onMarkAsRead={handleMarkAsRead} onDelete={handleDelete} />
    </div>
  )
}
