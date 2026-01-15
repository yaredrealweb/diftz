"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Package, Filter, Eye, Scan } from "lucide-react"
import Link from "next/link"
import { getAllShipments, type Shipment } from "@/lib/shipments"
import { ScanPackageDialog } from "@/components/scan-package-dialog"
import { UpdateStatusDialog } from "@/components/update-status-dialog"

export default function WarehouseShipmentsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [filteredShipments, setFilteredShipments] = useState<Shipment[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null)
  const [showScanDialog, setShowScanDialog] = useState(false)
  const [showStatusDialog, setShowStatusDialog] = useState(false)

  useEffect(() => {
    if (!loading && (!user || user.role !== "warehouse")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    const allShipments = getAllShipments()
    setShipments(allShipments)
    setFilteredShipments(allShipments)
  }, [])

  useEffect(() => {
    let filtered = shipments

    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.receiverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.clientName.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((s) => s.status === statusFilter)
    }

    setFilteredShipments(filtered)
  }, [searchTerm, statusFilter, shipments])

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500",
      approved: "bg-blue-500",
      "in-warehouse": "bg-purple-500",
      "in-transit": "bg-cyan-500",
      delivered: "bg-green-500",
      cancelled: "bg-red-500",
    }
    return colors[status] || "bg-gray-500"
  }

  const handleScanComplete = () => {
    // Refresh shipments after scanning
    const allShipments = getAllShipments()
    setShipments(allShipments)
    setFilteredShipments(allShipments)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Warehouse Shipments</h1>
        <p className="text-muted-foreground">Manage and track all shipments in the warehouse</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">In Warehouse</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shipments.filter((s) => s.status === "in-warehouse").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Ready for Dispatch</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shipments.filter((s) => s.status === "approved").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">In Transit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shipments.filter((s) => s.status === "in-transit").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                shipments.filter((s) => {
                  const today = new Date().toDateString()
                  return new Date(s.createdAt).toDateString() === today
                }).length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle>All Shipments</CardTitle>
              <CardDescription>Search and filter warehouse shipments</CardDescription>
            </div>
            <Button onClick={() => setShowScanDialog(true)}>
              <Scan className="mr-2 h-4 w-4" />
              Scan Package
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking number, sender, or recipient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="in-warehouse">In Warehouse</SelectItem>
                <SelectItem value="in-transit">In Transit</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tracking #</TableHead>
                  <TableHead>Sender</TableHead>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      No shipments found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShipments.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-mono font-medium">{shipment.trackingNumber}</TableCell>
                      <TableCell>{shipment.clientName}</TableCell>
                      <TableCell>{shipment.receiverName}</TableCell>
                      <TableCell className="capitalize">{shipment.shipmentType}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          <div className={`w-2 h-2 rounded-full mr-2 ${getStatusColor(shipment.status)}`} />
                          {shipment.status.replace("-", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(shipment.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedShipment(shipment)
                              setShowStatusDialog(true)
                            }}
                          >
                            Update
                          </Button>
                          <Link href={`/warehouse/shipments/${shipment.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ScanPackageDialog open={showScanDialog} onOpenChange={setShowScanDialog} onPackageScanned={handleScanComplete} />
      {selectedShipment && (
        <UpdateStatusDialog open={showStatusDialog} onOpenChange={setShowStatusDialog} shipment={selectedShipment} />
      )}
    </div>
  )
}
