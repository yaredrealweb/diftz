"use client"

import { getUsersByDepartment, getUsersByRole } from "./auth"
import { getDepartmentsForNewOrders, getDepartmentsForApprovedOrders } from "./departments"

export type NotificationType = "info" | "success" | "warning" | "alert" | "shipment" | "team" | "system"

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  createdAt: string
  shipmentId?: string
  actionRequired?: boolean
}

const NOTIFICATIONS_KEY = "logistics_notifications"

export function getAllNotifications(): Notification[] {
  if (typeof window === "undefined") return []

  const data = localStorage.getItem(NOTIFICATIONS_KEY)
  return data ? JSON.parse(data) : []
}

export function getNotificationsByUserId(userId: string): Notification[] {
  const notifications = getAllNotifications()
  return notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function createNotification(data: Omit<Notification, "id" | "createdAt" | "read">): Notification {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const notifications = getAllNotifications()

  const newNotification: Notification = {
    ...data,
    id: Date.now().toString(),
    read: false,
    createdAt: new Date().toISOString(),
  }

  notifications.push(newNotification)
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))

  return newNotification
}

export function markAsRead(id: string): void {
  if (typeof window === "undefined") return

  const notifications = getAllNotifications()
  const index = notifications.findIndex((n) => n.id === id)

  if (index !== -1) {
    notifications[index].read = true
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
  }
}

export function markAllAsRead(userId: string): void {
  if (typeof window === "undefined") return

  const notifications = getAllNotifications()
  const updated = notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n))

  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated))
}

export function getUnreadCount(userId: string): number {
  const notifications = getNotificationsByUserId(userId)
  return notifications.filter((n) => !n.read).length
}

export function deleteNotification(id: string): void {
  if (typeof window === "undefined") return

  const notifications = getAllNotifications()
  const filtered = notifications.filter((n) => n.id !== id)

  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(filtered))
}

export function getNotifications(userId: string): Notification[] {
  return getNotificationsByUserId(userId)
}

export function notifyNewOrder(shipmentId: string, trackingNumber: string): void {
  if (typeof window === "undefined") return

  const departments = getDepartmentsForNewOrders()

  departments.forEach((dept) => {
    const users = getUsersByDepartment(dept.name.toLowerCase())

    users.forEach((user) => {
      createNotification({
        userId: user.id,
        type: "info",
        title: "New Order Request",
        message: `New order ${trackingNumber} requires approval`,
        shipmentId,
        actionRequired: true,
      })
    })
  })

  const managers = getUsersByRole("manager")
  managers.forEach((manager) => {
    createNotification({
      userId: manager.id,
      type: "info",
      title: "New Order Request",
      message: `New order ${trackingNumber} requires approval`,
      shipmentId,
      actionRequired: true,
    })
  })
}

export function notifyOrderApproved(shipmentId: string, trackingNumber: string, clientId: string): void {
  if (typeof window === "undefined") return

  createNotification({
    userId: clientId,
    type: "success",
    title: "Order Approved",
    message: `Your order ${trackingNumber} has been approved`,
    shipmentId,
  })

  const departments = getDepartmentsForApprovedOrders()

  departments.forEach((dept) => {
    const users = getUsersByDepartment(dept.name.toLowerCase())

    users.forEach((user) => {
      createNotification({
        userId: user.id,
        type: "info",
        title: "Order Ready for Assignment",
        message: `Order ${trackingNumber} needs driver assignment`,
        shipmentId,
        actionRequired: true,
      })
    })
  })
}

export function notifyDriverAssigned(driverId: string, shipmentId: string, trackingNumber: string): void {
  if (typeof window === "undefined") return

  createNotification({
    userId: driverId,
    type: "alert",
    title: "New Assignment",
    message: `You have been assigned to shipment ${trackingNumber}`,
    shipmentId,
    actionRequired: true,
  })
}

export function notifyStatusChange(shipmentId: string, trackingNumber: string, status: string, clientId: string): void {
  if (typeof window === "undefined") return

  createNotification({
    userId: clientId,
    type: "info",
    title: "Shipment Update",
    message: `Shipment ${trackingNumber} status changed to ${status}`,
    shipmentId,
  })
}
