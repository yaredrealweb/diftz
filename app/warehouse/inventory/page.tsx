"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getAllShipments, getStatusLabel, getStatusColor } from "@/lib/shipments"
import { Search, Package, WarehouseIcon, TrendingUp, Filter, Eye, ArrowUpDown } from "lucide-react"
import Link from "next/link"

export default function WarehouseInventoryPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"tracking" | "date" | "packages">("date")

  useEffect(() => {
    if (!loading && (!user || user.role !== "warehouse")) {
      router.push("/")
    }
  }, [user, loading, router])

  const shipments = getAllShipments()

  const inWarehouse = shipments.filter(
    (s) =>
      s.status !== "process_complete" &&
      s.status !== "cancelled" &&
      s.status !== "shipping_to_destination" &&
      s.status !== "djibouti_customs_confirms_exit" &&
      s.status !== "postponed",
  )

  const totalPackages = inWarehouse.reduce((sum, s) => sum + s.packages.length, 0)
  const scannedPackages = inWarehouse.reduce((sum, s) => sum + s.packages.filter((p) => p.scannedAt).length, 0)

  // Apply filters
  let filteredShipments = inWarehouse.filter((s) => {
    const matchesSearch =
      s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientCompany.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || s.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Apply sorting
  filteredShipments = [...filteredShipments].sort((a, b) => {
    switch (sortBy) {
      case "tracking":
        return a.trackingNumber.localeCompare(b.trackingNumber)
      case "packages":
        return b.packages.length - a.packages.length
      case "date":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
  })

  // Calculate stats by status
  const statusCounts = inWarehouse.reduce(
    (acc, s) => {
      acc[s.status] = (acc[s.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Warehouse Inventory</h1>
        <p className="text-muted-foreground">Monitor and manage all shipments in warehouse storage</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Shipments</CardTitle>
            <WarehouseIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inWarehouse.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently stored</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Packages</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPackages}</div>
            <p className="text-xs text-muted-foreground mt-1">Individual packages</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Processed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scannedPackages}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalPackages > 0 ? `${Math.round((scannedPackages / totalPackages) * 100)}% scanned` : "No packages"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">In Transit to FZ</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts["transport_to_fz"] || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">En route shipments</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Management</CardTitle>
          <CardDescription>Real-time view of all shipments in warehouse storage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking number, client name, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[220px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="arrived_fz_registered">Arrived at FZ</SelectItem>
                <SelectItem value="transport_to_fz">In Transit to FZ</SelectItem>
                <SelectItem value="temporary_storage">Temporary Storage</SelectItem>
                <SelectItem value="vehicle_stored_duty_free">Duty Free Storage</SelectItem>
                <SelectItem value="customs_declaration_fz">Customs Declaration</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-full md:w-[180px]">
                <ArrowUpDown className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date (Newest)</SelectItem>
                <SelectItem value="tracking">Tracking Number</SelectItem>
                <SelectItem value="packages">Package Count</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tracking Number</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Packages</TableHead>
                  <TableHead>Processed</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Storage Location</TableHead>
                  <TableHead>Date Received</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      {searchQuery || statusFilter !== "all"
                        ? "No shipments found matching your filters"
                        : "No shipments in inventory"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShipments.map((shipment) => {
                    const scannedCount = shipment.packages.filter((p) => p.scannedAt).length
                    const allScanned = scannedCount === shipment.packages.length

                    return (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-medium font-mono">{shipment.trackingNumber}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{shipment.clientName}</p>
                            <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{shipment.packages.length}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={allScanned ? "default" : "secondary"}>
                            {scannedCount}/{shipment.packages.length}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {shipment.packages[0]?.location || "Main Warehouse"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(shipment.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell>
                          <Link href={`/warehouse/shipments/${shipment.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>
              Showing {filteredShipments.length} of {inWarehouse.length} shipments in inventory
            </p>
            <p>{totalPackages} total packages</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
