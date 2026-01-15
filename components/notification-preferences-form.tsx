"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { getUserPreferences, updateUserPreferences, type NotificationPreference } from "@/lib/notification-preferences"
import { Bell, Mail, MessageSquare, Clock } from "lucide-react"

interface NotificationPreferencesFormProps {
  userId: string
}

export function NotificationPreferencesForm({ userId }: NotificationPreferencesFormProps) {
  const { toast } = useToast()
  const [preferences, setPreferences] = useState<NotificationPreference | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const prefs = getUserPreferences(userId)
    setPreferences(prefs)
  }, [userId])

  const handleSave = () => {
    if (!preferences) return

    setIsSaving(true)
    try {
      updateUserPreferences(userId, preferences)
      toast({
        title: "Success",
        description: "Notification preferences saved successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save preferences",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (!preferences) {
    return (
      <div className="flex items-center justify-center p-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Notification Channels */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Channels
          </CardTitle>
          <CardDescription>Choose how you want to receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Notifications
              </Label>
              <p className="text-sm text-muted-foreground">Receive updates via email</p>
            </div>
            <Switch
              checked={preferences.emailNotifications}
              onCheckedChange={(checked) => setPreferences({ ...preferences, emailNotifications: checked })}
            />
          </div>

          {preferences.emailNotifications && (
            <div className="space-y-2 ml-4 border-l-2 border-muted pl-4">
              <Label htmlFor="email-address">Email Address</Label>
              <Input
                id="email-address"
                type="email"
                placeholder="your@email.com"
                value={preferences.emailAddress || ""}
                onChange={(e) => setPreferences({ ...preferences, emailAddress: e.target.value })}
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                SMS Notifications
              </Label>
              <p className="text-sm text-muted-foreground">Receive critical alerts via SMS</p>
            </div>
            <Switch
              checked={preferences.smsNotifications}
              onCheckedChange={(checked) => setPreferences({ ...preferences, smsNotifications: checked })}
            />
          </div>

          {preferences.smsNotifications && (
            <div className="space-y-2 ml-4 border-l-2 border-muted pl-4">
              <Label htmlFor="phone-number">Phone Number</Label>
              <Input
                id="phone-number"
                placeholder="+253 XX XX XX XX"
                value={preferences.smsPhoneNumber || ""}
                onChange={(e) => setPreferences({ ...preferences, smsPhoneNumber: e.target.value })}
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Web Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive notifications in the app</p>
            </div>
            <Switch
              checked={preferences.webNotifications}
              onCheckedChange={(checked) => setPreferences({ ...preferences, webNotifications: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Types</CardTitle>
          <CardDescription>Choose which types of notifications to receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>New Order Requests</Label>
              <p className="text-sm text-muted-foreground">Notifications for newly created orders</p>
            </div>
            <Switch
              checked={preferences.notificationTypes.newOrder}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  notificationTypes: { ...preferences.notificationTypes, newOrder: checked },
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Order Approvals</Label>
              <p className="text-sm text-muted-foreground">Notifications when orders are approved</p>
            </div>
            <Switch
              checked={preferences.notificationTypes.orderApproved}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  notificationTypes: { ...preferences.notificationTypes, orderApproved: checked },
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Driver Assignments</Label>
              <p className="text-sm text-muted-foreground">Notifications when you are assigned a shipment</p>
            </div>
            <Switch
              checked={preferences.notificationTypes.driverAssigned}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  notificationTypes: { ...preferences.notificationTypes, driverAssigned: checked },
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Shipment Updates</Label>
              <p className="text-sm text-muted-foreground">Notifications for shipment status changes</p>
            </div>
            <Switch
              checked={preferences.notificationTypes.shipmentUpdate}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  notificationTypes: { ...preferences.notificationTypes, shipmentUpdate: checked },
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>System Alerts</Label>
              <p className="text-sm text-muted-foreground">Critical system and security alerts</p>
            </div>
            <Switch
              checked={preferences.notificationTypes.systemAlert}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  notificationTypes: { ...preferences.notificationTypes, systemAlert: checked },
                })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Team Messages</Label>
              <p className="text-sm text-muted-foreground">Messages and updates from your team</p>
            </div>
            <Switch
              checked={preferences.notificationTypes.teamMessage}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  notificationTypes: { ...preferences.notificationTypes, teamMessage: checked },
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Quiet Hours
          </CardTitle>
          <CardDescription>Set a time window when you don't want to receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Enable Quiet Hours</Label>
            <Switch
              checked={preferences.quietHours?.enabled || false}
              onCheckedChange={(checked) =>
                setPreferences({
                  ...preferences,
                  quietHours: { ...preferences.quietHours, enabled: checked },
                })
              }
            />
          </div>

          {preferences.quietHours?.enabled && (
            <div className="space-y-4 border-l-2 border-muted pl-4 ml-2">
              <div className="space-y-2">
                <Label htmlFor="start-time">Start Time</Label>
                <Input
                  id="start-time"
                  type="time"
                  value={preferences.quietHours.startTime}
                  onChange={(e) =>
                    setPreferences({
                      ...preferences,
                      quietHours: { ...preferences.quietHours, startTime: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-time">End Time</Label>
                <Input
                  id="end-time"
                  type="time"
                  value={preferences.quietHours.endTime}
                  onChange={(e) =>
                    setPreferences({
                      ...preferences,
                      quietHours: { ...preferences.quietHours, endTime: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={isSaving} size="lg">
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </div>
  )
}
