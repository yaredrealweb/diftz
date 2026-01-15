"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getAllShipments, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { getUsersByRole, type User } from "@/lib/auth"
import { Package, Users, DollarSign, CheckCircle, AlertCircle, BarChart3 } from "lucide-react"
import Link from "next/link"

export default function ManagerPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [drivers, setDrivers] = useState<User[]>([])
  const [employees, setEmployees] = useState<User[]>([])

  useEffect(() => {
    if (!loading && (!user || user.role !== "manager")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    setShipments(getAllShipments())
    setDrivers(getUsersByRole("driver"))
    setEmployees(getUsersByRole("employee"))
  }, [])

  const activeShipments = shipments.filter(
    (s) => s.status !== "process_complete" && s.status !== "cancelled" && s.status !== "postponed",
  )
  const deliveredToday = shipments.filter((s) => {
    if (!s.actualDelivery) return false
    return new Date(s.actualDelivery).toDateString() === new Date().toDateString()
  })
  const pendingApproval = shipments.filter((s) => s.status === "pre_shipment_documentation")
  const totalRevenue = shipments
    .filter((s) => s.status === "process_complete")
    .reduce((sum, s) => sum + s.courierFees + s.packageFees, 0)

  const driverPerformance = drivers.map((driver) => {
    const driverShipments = shipments.filter((s) => s.assignedDriverId === driver.id)
    const completed = driverShipments.filter((s) => s.status === "process_complete").length
    const active = driverShipments.filter(
      (s) => s.status !== "process_complete" && s.status !== "cancelled" && s.status !== "postponed",
    ).length

    return {
      ...driver,
      totalShipments: driverShipments.length,
      completed,
      active,
      completionRate: driverShipments.length > 0 ? ((completed / driverShipments.length) * 100).toFixed(1) : "0",
    }
  })

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-3 sm:space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-balance">Manager Dashboard</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">
          Department: {user.department || "Operations"} • Monitor and manage team performance
        </p>
      </div>

      <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium">Active Shipments</CardTitle>
            <Package className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-2xl md:text-3xl font-bold">{activeShipments.length}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Across all drivers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium">Delivered Today</CardTitle>
            <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-2xl md:text-3xl font-bold">{deliveredToday.length}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">
              +{((deliveredToday.length / Math.max(shipments.length, 1)) * 100).toFixed(0)}% completion
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium">Pending Approval</CardTitle>
            <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-2xl md:text-3xl font-bold">{pendingApproval.length}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Requires action</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg sm:text-2xl md:text-3xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Delivered shipments</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-3 sm:space-y-4">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">
            Overview
          </TabsTrigger>
          <TabsTrigger value="drivers" className="text-xs sm:text-sm">
            Driver Performance
          </TabsTrigger>
          <TabsTrigger value="shipments" className="text-xs sm:text-sm">
            Recent Shipments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-3 sm:space-y-4">
          <div className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                  Team Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Active Drivers</p>
                      <p className="text-2xl sm:text-3xl font-bold mt-1">{drivers.filter((d) => d.isActive).length}</p>
                    </div>
                    <Users className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Employees</p>
                      <p className="text-2xl sm:text-3xl font-bold mt-1">
                        {employees.filter((e) => e.isActive).length}
                      </p>
                    </div>
                    <Users className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1 text-xs sm:text-sm">
                      <p className="text-muted-foreground">On-Time Delivery Rate</p>
                      <p className="font-medium">
                        {shipments.length > 0
                          ? (
                              (shipments.filter(
                                (s) => s.actualDelivery && new Date(s.actualDelivery) <= new Date(s.estimatedDelivery),
                              ).length /
                                shipments.filter((s) => s.actualDelivery).length) *
                              100
                            ).toFixed(0)
                          : 0}
                        %
                      </p>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{
                          width: `${shipments.length > 0 ? ((shipments.filter((s) => s.actualDelivery && new Date(s.actualDelivery) <= new Date(s.estimatedDelivery)).length / shipments.filter((s) => s.actualDelivery).length) * 100).toFixed(0) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1 text-xs sm:text-sm">
                      <p className="text-muted-foreground">Average Processing Time</p>
                      <p className="font-medium">2.3 days</p>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: "75%" }} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="drivers" className="space-y-3 sm:space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Driver Performance</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Track driver metrics and assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm">Driver Name</TableHead>
                      <TableHead className="text-xs sm:text-sm">Phone</TableHead>
                      <TableHead className="text-xs sm:text-sm">Active</TableHead>
                      <TableHead className="text-xs sm:text-sm">Completed</TableHead>
                      <TableHead className="text-xs sm:text-sm">Total</TableHead>
                      <TableHead className="text-xs sm:text-sm">Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {driverPerformance.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-xs sm:text-sm text-muted-foreground">
                          No drivers found
                        </TableCell>
                      </TableRow>
                    ) : (
                      driverPerformance.map((driver) => (
                        <TableRow key={driver.id}>
                          <TableCell className="font-medium text-xs sm:text-sm">{driver.name}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{driver.phone}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{driver.active}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{driver.completed}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{driver.totalShipments}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px] sm:text-xs">
                              {driver.completionRate}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shipments" className="space-y-3 sm:space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Recent Shipments</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Latest shipment activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs sm:text-sm">Tracking Number</TableHead>
                      <TableHead className="text-xs sm:text-sm">Client</TableHead>
                      <TableHead className="text-xs sm:text-sm">Status</TableHead>
                      <TableHead className="text-xs sm:text-sm">Driver</TableHead>
                      <TableHead className="text-xs sm:text-sm">Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shipments.slice(0, 10).map((shipment) => (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-medium text-xs sm:text-sm">
                          <Link href={`/manager/shipments/${shipment.id}`} className="hover:underline text-primary">
                            {shipment.trackingNumber}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs sm:text-sm">
                            <p className="font-medium">{shipment.clientName}</p>
                            <p className="text-muted-foreground text-[10px] sm:text-xs">{shipment.clientCompany}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(shipment.status)} text-[10px] sm:text-xs`}>
                            {getStatusLabel(shipment.status)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm">
                          {shipment.assignedDriverName || "Not assigned"}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm">
                          {new Date(shipment.updatedAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
