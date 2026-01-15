"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getAllShipments } from "@/lib/shipments"
import { getAllUsers } from "@/lib/auth"
import { getAllAuditLogs } from "@/lib/audit"
import { Download, TrendingUp, Users, Package, Activity } from "lucide-react"

export default function OwnerReportsPage() {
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

  const generateReport = (reportType: string) => {
    alert(`Generating ${reportType} report... This would trigger a download in a production system.`)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Generate and download comprehensive business reports</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Shipment Reports
            </CardTitle>
            <CardDescription>Detailed shipment analytics and tracking reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">All Shipments Report</p>
                <p className="text-sm text-muted-foreground">Complete list of all shipments</p>
              </div>
              <Button onClick={() => generateReport("All Shipments")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Active Shipments</p>
                <p className="text-sm text-muted-foreground">Currently in-transit shipments</p>
              </div>
              <Button onClick={() => generateReport("Active Shipments")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Completed Shipments</p>
                <p className="text-sm text-muted-foreground">Successfully delivered shipments</p>
              </div>
              <Button onClick={() => generateReport("Completed Shipments")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Problem Shipments</p>
                <p className="text-sm text-muted-foreground">Postponed and cancelled shipments</p>
              </div>
              <Button onClick={() => generateReport("Problem Shipments")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Financial Reports
            </CardTitle>
            <CardDescription>Revenue and financial performance reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Revenue Summary</p>
                <p className="text-sm text-muted-foreground">Total revenue and trends</p>
              </div>
              <Button onClick={() => generateReport("Revenue Summary")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Monthly Financial Report</p>
                <p className="text-sm text-muted-foreground">Current month breakdown</p>
              </div>
              <Button onClick={() => generateReport("Monthly Financial")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Client Revenue Report</p>
                <p className="text-sm text-muted-foreground">Revenue by client</p>
              </div>
              <Button onClick={() => generateReport("Client Revenue")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Yearly Financial Report</p>
                <p className="text-sm text-muted-foreground">Annual performance summary</p>
              </div>
              <Button onClick={() => generateReport("Yearly Financial")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Reports
            </CardTitle>
            <CardDescription>User and team performance reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">All Users Report</p>
                <p className="text-sm text-muted-foreground">Complete user directory</p>
              </div>
              <Button onClick={() => generateReport("All Users")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Staff Performance</p>
                <p className="text-sm text-muted-foreground">Employee activity metrics</p>
              </div>
              <Button onClick={() => generateReport("Staff Performance")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Client Directory</p>
                <p className="text-sm text-muted-foreground">All client accounts</p>
              </div>
              <Button onClick={() => generateReport("Client Directory")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Driver Performance</p>
                <p className="text-sm text-muted-foreground">Driver deliveries and metrics</p>
              </div>
              <Button onClick={() => generateReport("Driver Performance")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Reports
            </CardTitle>
            <CardDescription>Audit logs and system activity reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Full Audit Log</p>
                <p className="text-sm text-muted-foreground">Complete system activity history</p>
              </div>
              <Button onClick={() => generateReport("Full Audit Log")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Security Audit</p>
                <p className="text-sm text-muted-foreground">Security-related events</p>
              </div>
              <Button onClick={() => generateReport("Security Audit")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">System Health Report</p>
                <p className="text-sm text-muted-foreground">Performance metrics</p>
              </div>
              <Button onClick={() => generateReport("System Health")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Activity Summary</p>
                <p className="text-sm text-muted-foreground">Daily activity breakdown</p>
              </div>
              <Button onClick={() => generateReport("Activity Summary")} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
