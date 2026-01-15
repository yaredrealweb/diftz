"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Users, Package, TrendingUp, DollarSign, AlertTriangle, Shield, CheckCircle2 } from "lucide-react"
import { getAllShipments } from "@/lib/shipments"
import { getAllUsers } from "@/lib/auth"
import { getAllAuditLogs } from "@/lib/audit"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

export default function OwnerDashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "owner")) {
      router.push("/")
    }
  }, [user, loading, router])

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

  const totalRevenue = shipments.reduce((acc, s) => acc + s.courierFees, 0)
  const activeShipments = shipments.filter(
    (s) => s.status !== "process_complete" && s.status !== "cancelled" && s.status !== "postponed",
  ).length
  const completedShipments = shipments.filter((s) => s.status === "process_complete").length
  const recentAuditLogs = auditLogs.slice(0, 10)
  const systemHealth = 98.5

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Owner Dashboard</h1>
        <p className="text-sm md:text-base text-muted-foreground">Complete system overview and analytics</p>
      </div>

      <div className="grid gap-3 md:gap-4 grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-[10px] md:text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +12.5% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium">Active Shipments</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{activeShipments}</div>
            <p className="text-[10px] md:text-xs text-muted-foreground">{completedShipments} completed today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium">System Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{users.length}</div>
            <p className="text-[10px] md:text-xs text-muted-foreground">
              {users.filter((u) => u.role === "admin").length} admins, {users.filter((u) => u.role === "driver").length}{" "}
              drivers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs md:text-sm font-medium">System Health</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{systemHealth}%</div>
            <Progress value={systemHealth} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
              <Activity className="h-5 w-5" />
              Recent Activity
            </CardTitle>
            <CardDescription className="text-sm">Latest system changes and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAuditLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                  <div className="mt-1 flex-shrink-0">
                    {log.action === "created" ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : log.action === "updated" ? (
                      <Activity className="h-4 w-4 text-blue-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate">
                        {log.userName}
                        <Badge variant="outline" className="ml-2 text-xs capitalize">
                          {log.userRole}
                        </Badge>
                      </p>
                      <p className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {log.action} {log.entityType} #{log.entityId}
                    </p>
                    {Object.keys(log.changes).length > 0 && (
                      <p className="text-xs text-muted-foreground truncate">
                        Changed: {Object.keys(log.changes).join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">User Activity Summary</CardTitle>
            <CardDescription className="text-sm">Actions by role in the last 24 hours</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Admins</span>
                  <span className="text-sm text-muted-foreground">
                    {auditLogs.filter((l) => l.userRole === "admin").length} actions
                  </span>
                </div>
                <Progress value={45} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Employees</span>
                  <span className="text-sm text-muted-foreground">
                    {auditLogs.filter((l) => l.userRole === "employee").length} actions
                  </span>
                </div>
                <Progress value={30} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Drivers</span>
                  <span className="text-sm text-muted-foreground">
                    {auditLogs.filter((l) => l.userRole === "driver").length} actions
                  </span>
                </div>
                <Progress value={20} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Warehouse Staff</span>
                  <span className="text-sm text-muted-foreground">
                    {auditLogs.filter((l) => l.userRole === "warehouse").length} actions
                  </span>
                </div>
                <Progress value={15} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
