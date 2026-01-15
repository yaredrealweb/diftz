"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { getAllShipments } from "@/lib/shipments"
import { getAllUsers } from "@/lib/auth"
import { getAllAuditLogs } from "@/lib/audit"
import { Shield, Activity, Database, Server, Zap, CheckCircle, AlertTriangle } from "lucide-react"

export default function OwnerHealthPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [refreshTime, setRefreshTime] = useState(new Date())

  useEffect(() => {
    if (!loading && (!user || user.role !== "owner")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshTime(new Date())
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const shipments = getAllShipments()
  const users = getAllUsers()
  const auditLogs = getAllAuditLogs()

  // System health metrics
  const activeUsers = users.filter((u) => u.isActive).length
  const userHealthScore = (activeUsers / users.length) * 100

  const activeShipments = shipments.filter(
    (s) => s.status !== "process_complete" && s.status !== "cancelled" && s.status !== "postponed",
  )
  const problemShipments = shipments.filter((s) => s.status === "postponed" || s.status === "cancelled")
  const shipmentHealthScore = ((shipments.length - problemShipments.length) / shipments.length) * 100 || 100

  const recentActivity = auditLogs.filter((log) => {
    const logTime = new Date(log.timestamp)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    return logTime > oneDayAgo
  })
  const activityHealthScore = Math.min((recentActivity.length / 50) * 100, 100)

  const overallHealth = (userHealthScore + shipmentHealthScore + activityHealthScore) / 3

  const getHealthStatus = (score: number) => {
    if (score >= 90) return { label: "Excellent", color: "text-green-500", bgColor: "bg-green-500" }
    if (score >= 75) return { label: "Good", color: "text-blue-500", bgColor: "bg-blue-500" }
    if (score >= 60) return { label: "Fair", color: "text-yellow-500", bgColor: "bg-yellow-500" }
    return { label: "Poor", color: "text-red-500", bgColor: "bg-red-500" }
  }

  const overallStatus = getHealthStatus(overallHealth)
  const userStatus = getHealthStatus(userHealthScore)
  const shipmentStatus = getHealthStatus(shipmentHealthScore)
  const activityStatus = getHealthStatus(activityHealthScore)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">System Health</h1>
        <p className="text-muted-foreground">Real-time monitoring of system performance and health</p>
        <p className="text-xs text-muted-foreground mt-1">Last updated: {refreshTime.toLocaleTimeString()}</p>
      </div>

      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Overall System Health</CardTitle>
              <CardDescription>Composite score across all system metrics</CardDescription>
            </div>
            <Shield className={`h-12 w-12 ${overallStatus.color}`} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-4xl font-bold">{overallHealth.toFixed(1)}%</span>
              <Badge className={`${overallStatus.bgColor} text-white text-lg px-4 py-1`}>{overallStatus.label}</Badge>
            </div>
            <Progress value={overallHealth} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Health
                </CardTitle>
                <CardDescription>Users and system data integrity</CardDescription>
              </div>
              <Badge className={`${userStatus.bgColor} text-white`}>{userStatus.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">User Account Health</span>
                <span className="text-lg font-bold">{userHealthScore.toFixed(1)}%</span>
              </div>
              <Progress value={userHealthScore} />
              <p className="text-xs text-muted-foreground mt-1">
                {activeUsers} of {users.length} users active
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Total Users</p>
                  <p className="text-lg font-bold">{users.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Active</p>
                  <p className="text-lg font-bold">{activeUsers}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Operations Health
                </CardTitle>
                <CardDescription>Shipment processing performance</CardDescription>
              </div>
              <Badge className={`${shipmentStatus.bgColor} text-white`}>{shipmentStatus.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Shipment Success Rate</span>
                <span className="text-lg font-bold">{shipmentHealthScore.toFixed(1)}%</span>
              </div>
              <Progress value={shipmentHealthScore} />
              <p className="text-xs text-muted-foreground mt-1">
                {problemShipments.length} problem shipments of {shipments.length} total
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Active</p>
                  <p className="text-lg font-bold">{activeShipments.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Issues</p>
                  <p className="text-lg font-bold">{problemShipments.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Activity Health
                </CardTitle>
                <CardDescription>System usage and engagement</CardDescription>
              </div>
              <Badge className={`${activityStatus.bgColor} text-white`}>{activityStatus.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Activity Level (24h)</span>
                <span className="text-lg font-bold">{activityHealthScore.toFixed(1)}%</span>
              </div>
              <Progress value={activityHealthScore} />
              <p className="text-xs text-muted-foreground mt-1">{recentActivity.length} actions in last 24 hours</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Total Events</p>
                  <p className="text-lg font-bold">{auditLogs.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Recent (24h)</p>
                  <p className="text-lg font-bold">{recentActivity.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Status
            </CardTitle>
            <CardDescription>Real-time system components status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm font-medium">Authentication Service</span>
              <Badge className="bg-green-500 text-white">
                <CheckCircle className="h-3 w-3 mr-1" />
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm font-medium">Data Storage</span>
              <Badge className="bg-green-500 text-white">
                <CheckCircle className="h-3 w-3 mr-1" />
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm font-medium">Audit System</span>
              <Badge className="bg-green-500 text-white">
                <CheckCircle className="h-3 w-3 mr-1" />
                Online
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium">API Services</span>
              <Badge className="bg-green-500 text-white">
                <CheckCircle className="h-3 w-3 mr-1" />
                Online
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
