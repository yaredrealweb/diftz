"use client"

import { getUserPreferences } from "./notification-preferences"

export interface SMSNotification {
  phoneNumber: string
  message: string
  priority: "high" | "normal"
}

export interface EmailNotification {
  to: string
  subject: string
  body: string
  html?: string
}

export async function sendSMSNotification(notification: SMSNotification): Promise<boolean> {
  // This would integrate with Clickatell or similar SMS provider
  // For demo purposes, we'll log to localStorage
  if (typeof window === "undefined") return false

  const smsLog = localStorage.getItem("sms_notifications") || "[]"
  const logs = JSON.parse(smsLog)
  logs.push({
    ...notification,
    sentAt: new Date().toISOString(),
  })
  localStorage.setItem("sms_notifications", JSON.stringify(logs))
  return true
}

export async function sendEmailNotification(notification: EmailNotification): Promise<boolean> {
  // This would integrate with an email provider like SendGrid or Mailgun
  // For demo purposes, we'll log to localStorage
  if (typeof window === "undefined") return false

  const emailLog = localStorage.getItem("email_notifications") || "[]"
  const logs = JSON.parse(emailLog)
  logs.push({
    ...notification,
    sentAt: new Date().toISOString(),
  })
  localStorage.setItem("email_notifications", JSON.stringify(logs))
  return true
}

export async function sendWebNotification(userId: string, title: string, body: string): Promise<void> {
  // Browser notification API
  if (typeof window === "undefined" || !("Notification" in window)) return

  if (Notification.permission === "granted") {
    new Notification(title, {
      body,
      icon: "/icon.svg",
    })
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        new Notification(title, {
          body,
          icon: "/icon.svg",
        })
      }
    })
  }
}

export async function notifyUser(
  userId: string,
  title: string,
  message: string,
  notificationType: "newOrder" | "orderApproved" | "driverAssigned" | "shipmentUpdate" | "systemAlert" | "teamMessage",
  metadata?: Record<string, any>,
): Promise<void> {
  if (typeof window === "undefined") return

  const prefs = getUserPreferences(userId)

  // Send web notification
  if (prefs.webNotifications) {
    await sendWebNotification(userId, title, message)
  }

  // Send email notification
  if (prefs.emailNotifications && prefs.emailAddress) {
    await sendEmailNotification({
      to: prefs.emailAddress,
      subject: title,
      body: message,
    })
  }

  // Send SMS notification for high priority alerts
  if (prefs.smsNotifications && prefs.smsPhoneNumber && notificationType === "driverAssigned") {
    await sendSMSNotification({
      phoneNumber: prefs.smsPhoneNumber,
      message: `${title}: ${message}`,
      priority: "high",
    })
  }
}
