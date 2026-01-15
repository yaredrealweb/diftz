"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { getAllShipments, getStatusLabel, getStatusColor } from "@/lib/shipments"
import { Package, TrendingUp, Calendar, Download, Clock, Activity, CheckCircle, AlertTriangle } from "lucide-react"

export default function WarehouseReportsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [reportPeriod, setReportPeriod] = useState<"today" | "week" | "month">("today")

  useEffect(() => {
    if (!loading && (!user || user.role !== "warehouse")) {
      router.push("/")
    }
  }, [user, loading, router])

  const shipments = getAllShipments()

  // Calculate statistics based on period
  const now = new Date()
  const getDateRange = () => {
    switch (reportPeriod) {
      case "today":
        return { start: new Date(now.setHours(0, 0, 0, 0)), end: new Date(now.setHours(23, 59, 59, 999)) }
      case "week":
        const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        return { start: weekStart, end: now }
      case "month":
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        return { start: monthStart, end: now }
    }
  }

  const dateRange = getDateRange()
  const periodShipments = shipments.filter((s) => {
    const shipmentDate = new Date(s.updatedAt)
    return shipmentDate >= dateRange.start && shipmentDate <= dateRange.end
  })

  // Warehouse-specific metrics
  const inWarehouse = shipments.filter(
    (s) =>
      s.status !== "process_complete" &&
      s.status !== "cancelled" &&
      s.status !== "shipping_to_destination" &&
      s.status !== "postponed",
  )

  const processedInPeriod = periodShipments.length
  const totalPackages = inWarehouse.reduce((sum, s) => sum + s.packages.length, 0)
  const scannedPackages = inWarehouse.reduce((sum, s) => sum + s.packages.filter((p) => p.scannedAt).length, 0)
  const avgProcessingTime = "1.8h" // Placeholder
  const efficiency = totalPackages > 0 ? Math.round((scannedPackages / totalPackages) * 100) : 0

  // Status breakdown
  const statusBreakdown = inWarehouse.reduce(
    (acc, s) => {
      acc[s.status] = (acc[s.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  // Recent activity
  const recentActivity = [...periodShipments]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10)

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Warehouse Reports</h1>
          <p className="text-muted-foreground">Performance metrics and operational analytics</p>
        </div>
        <div className="flex gap-2">
          <Select value={reportPeriod} onValueChange={(value: any) => setReportPeriod(value)}>
            <SelectTrigger className="w-[150px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">Last 7 Days</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Processed</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{processedInPeriod}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {reportPeriod === "today" ? "Today" : reportPeriod === "week" ? "This week" : "This month"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Efficiency Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{efficiency}%</div>
            <p className="text-xs text-muted-foreground mt-1">Package scan completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Processing</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgProcessingTime}</div>
            <p className="text-xs text-muted-foreground mt-1">Per shipment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Storage</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inWarehouse.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Current inventory</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="status">Status Breakdown</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Warehouse Operations Summary</CardTitle>
                <CardDescription>Current operational metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Active Shipments</span>
                  <span className="text-2xl font-bold">{inWarehouse.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Packages</span>
                  <span className="text-2xl font-bold">{totalPackages}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Scanned Packages</span>
                  <span className="text-2xl font-bold">{scannedPackages}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Scan Completion</span>
                  <span className="text-2xl font-bold">{efficiency}%</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Period Performance</CardTitle>
                <CardDescription>
                  {reportPeriod === "today" ? "Today's" : reportPeriod === "week" ? "This week's" : "This month's"}{" "}
                  statistics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Shipments Processed</span>
                  <span className="text-2xl font-bold">{processedInPeriod}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average Processing Time</span>
                  <span className="text-2xl font-bold">{avgProcessingTime}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Throughput Rate</span>
                  <span className="text-2xl font-bold">
                    {reportPeriod === "today"
                      ? `${processedInPeriod}/day`
                      : reportPeriod === "week"
                        ? `${Math.round(processedInPeriod / 7)}/day`
                        : `${Math.round(processedInPeriod / 30)}/day`}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Efficiency Score</span>
                  <Badge variant={efficiency >= 90 ? "default" : efficiency >= 70 ? "secondary" : "destructive"}>
                    {efficiency >= 90 ? "Excellent" : efficiency >= 70 ? "Good" : "Needs Improvement"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="status" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
              <CardDescription>Breakdown of shipments by current status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(statusBreakdown).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(status as any)}>{getStatusLabel(status as any)}</Badge>
                      <span className="text-sm text-muted-foreground">shipments</span>
                    </div>
                    <span className="text-xl font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest shipment updates and changes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tracking Number</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentActivity.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No recent activity for selected period
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentActivity.map((shipment) => (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-mono">{shipment.trackingNumber}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{shipment.clientName}</p>
                            <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(shipment.updatedAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">96.5%</div>
                <p className="text-xs text-muted-foreground mt-1">Accuracy rating</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">On-Time Rate</CardTitle>
                <Clock className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">94.2%</div>
                <p className="text-xs text-muted-foreground mt-1">Processing timeliness</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">2.1%</div>
                <p className="text-xs text-muted-foreground mt-1">Incidents per shipment</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>Historical performance data and insights</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Performance trend charts and detailed analytics will be displayed here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
