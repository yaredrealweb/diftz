"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { getAllShipments } from "@/lib/shipments"
import { getAllUsers } from "@/lib/auth"
import {
  DollarSign,
  TrendingUp,
  Package,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  TrendingDown,
  BarChart3,
} from "lucide-react"

export default function OwnerAnalyticsPage() {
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

  // Revenue calculations
  const completedShipments = shipments.filter((s) => s.status === "process_complete")
  const totalRevenue = completedShipments.reduce((acc, s) => acc + s.courierFees + s.packageFees, 0)
  const avgRevenue = completedShipments.length > 0 ? totalRevenue / completedShipments.length : 0

  // This month calculations
  const now = new Date()
  const thisMonth = now.getMonth()
  const thisYear = now.getFullYear()
  const thisMonthShipments = shipments.filter((s) => {
    const date = new Date(s.createdAt)
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear
  })
  const thisMonthRevenue = thisMonthShipments
    .filter((s) => s.status === "process_complete")
    .reduce((acc, s) => acc + s.courierFees + s.packageFees, 0)

  // Last month calculations
  const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1
  const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear
  const lastMonthShipments = shipments.filter((s) => {
    const date = new Date(s.createdAt)
    return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear
  })
  const lastMonthRevenue = lastMonthShipments
    .filter((s) => s.status === "process_complete")
    .reduce((acc, s) => acc + s.courierFees + s.packageFees, 0)

  const revenueGrowth = lastMonthRevenue > 0 ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0

  // Shipment stats
  const activeShipments = shipments.filter(
    (s) => s.status !== "process_complete" && s.status !== "cancelled" && s.status !== "postponed",
  )
  const cancelledShipments = shipments.filter((s) => s.status === "cancelled")
  const postponedShipments = shipments.filter((s) => s.status === "postponed")

  // Completion rate
  const completionRate = shipments.length > 0 ? (completedShipments.length / shipments.length) * 100 : 0

  // User stats
  const clientUsers = users.filter((u) => u.role === "client")
  const staffUsers = users.filter((u) => u.role !== "client")

  // Shipment type breakdown
  const reExportCount = shipments.filter((s) => s.shipmentType === "re_export").length
  const localSaleCount = shipments.filter((s) => s.shipmentType === "local_sale").length

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Comprehensive business insights and performance metrics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {revenueGrowth >= 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-green-500">+{revenueGrowth.toFixed(1)}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500" />
                  <span className="text-red-500">{revenueGrowth.toFixed(1)}%</span>
                </>
              )}
              <span>from last month</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Month Revenue</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${thisMonthRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{thisMonthShipments.length} shipments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Shipment Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${avgRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Per completed shipment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(1)}%</div>
            <Progress value={completionRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Shipment Overview</CardTitle>
            <CardDescription>Current shipment status distribution</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Active</span>
              </div>
              <span className="text-2xl font-bold">{activeShipments.length}</span>
            </div>
            <Progress value={(activeShipments.length / shipments.length) * 100} />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Completed</span>
              </div>
              <span className="text-2xl font-bold">{completedShipments.length}</span>
            </div>
            <Progress value={(completedShipments.length / shipments.length) * 100} className="bg-green-100" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium">Postponed</span>
              </div>
              <span className="text-2xl font-bold">{postponedShipments.length}</span>
            </div>
            <Progress value={(postponedShipments.length / shipments.length) * 100} className="bg-yellow-100" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm font-medium">Cancelled</span>
              </div>
              <span className="text-2xl font-bold">{cancelledShipments.length}</span>
            </div>
            <Progress value={(cancelledShipments.length / shipments.length) * 100} className="bg-red-100" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shipment Type Breakdown</CardTitle>
            <CardDescription>Distribution of shipment types</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Re-Export</span>
                <span className="text-2xl font-bold">{reExportCount}</span>
              </div>
              <Progress value={(reExportCount / shipments.length) * 100} />
              <p className="text-xs text-muted-foreground mt-1">
                {((reExportCount / shipments.length) * 100).toFixed(1)}% of total
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Local Sale</span>
                <span className="text-2xl font-bold">{localSaleCount}</span>
              </div>
              <Progress value={(localSaleCount / shipments.length) * 100} />
              <p className="text-xs text-muted-foreground mt-1">
                {((localSaleCount / shipments.length) * 100).toFixed(1)}% of total
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Statistics</CardTitle>
            <CardDescription>Platform user distribution</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Total Users</span>
              </div>
              <span className="text-2xl font-bold">{users.length}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Clients</span>
              <span className="text-lg font-bold">{clientUsers.length}</span>
            </div>
            <Progress value={(clientUsers.length / users.length) * 100} />

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Staff</span>
              <span className="text-lg font-bold">{staffUsers.length}</span>
            </div>
            <Progress value={(staffUsers.length / users.length) * 100} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Performance</CardTitle>
            <CardDescription>Current month vs last month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">This Month</span>
                <span className="text-lg font-bold">${thisMonthRevenue.toFixed(2)}</span>
              </div>
              <p className="text-xs text-muted-foreground">{thisMonthShipments.length} shipments created</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Last Month</span>
                <span className="text-lg font-bold">${lastMonthRevenue.toFixed(2)}</span>
              </div>
              <p className="text-xs text-muted-foreground">{lastMonthShipments.length} shipments created</p>
            </div>

            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Growth</span>
                <span className={`text-lg font-bold ${revenueGrowth >= 0 ? "text-green-500" : "text-red-500"}`}>
                  {revenueGrowth >= 0 ? "+" : ""}
                  {revenueGrowth.toFixed(1)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
