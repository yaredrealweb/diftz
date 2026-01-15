"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getAllShipments, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { Search, Package, FileDown } from "lucide-react"
import Link from "next/link"

export default function ManagerShipmentsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")

  useEffect(() => {
    if (!loading && (!user || user.role !== "manager")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    setShipments(getAllShipments())
  }, [])

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch =
      shipment.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.destination.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || shipment.status === statusFilter
    const matchesType = typeFilter === "all" || shipment.shipmentType === typeFilter

    return matchesSearch && matchesStatus && matchesType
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
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-balance">All Shipments</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">
          Manage and monitor all shipment activities
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Shipments Overview</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Search and filter shipments across all drivers and employees
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4">
            <div className="relative flex-1 order-2 sm:order-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tracking..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 text-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[160px] md:w-[200px] text-sm order-3 sm:order-2">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pre_shipment_documentation">Pre-Shipment</SelectItem>
                <SelectItem value="dispatched_to_customs">Dispatched</SelectItem>
                <SelectItem value="in_transit">In Transit</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="process_complete">Completed</SelectItem>
                <SelectItem value="postponed">Postponed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[160px] md:w-[200px] text-sm order-4 sm:order-3">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="air_freight">Air Freight</SelectItem>
                <SelectItem value="sea_freight">Sea Freight</SelectItem>
                <SelectItem value="road_transport">Road Transport</SelectItem>
                <SelectItem value="express">Express</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" className="sm:order-4 bg-transparent">
              <FileDown className="h-4 w-4" />
            </Button>
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs sm:text-sm">Tracking</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden sm:table-cell">Client</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden md:table-cell">Type</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden lg:table-cell">Route</TableHead>
                  <TableHead className="text-xs sm:text-sm">Status</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden sm:table-cell">Driver</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden lg:table-cell">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 sm:py-8">
                      <Package className="h-8 w-8 sm:h-10 sm:w-10 mx-auto mb-2 opacity-50" />
                      <p className="text-xs sm:text-sm text-muted-foreground">No shipments found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShipments.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-medium text-xs sm:text-sm">
                        <Link
                          href={`/manager/shipments/${shipment.id}`}
                          className="hover:underline text-primary line-clamp-1"
                        >
                          {shipment.trackingNumber}
                        </Link>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="text-xs sm:text-sm">
                          <p className="font-medium line-clamp-1">{shipment.clientName}</p>
                          <p className="text-muted-foreground text-[10px] sm:text-xs line-clamp-1">
                            {shipment.clientCompany}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline" className="capitalize text-[10px] sm:text-xs">
                          {shipment.shipmentType.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-xs sm:text-sm">
                        <div>
                          <p>{shipment.origin}</p>
                          <p className="text-muted-foreground text-[10px]">→ {shipment.destination}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(shipment.status)} text-[10px] sm:text-xs`}>
                          {getStatusLabel(shipment.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-xs sm:text-sm line-clamp-1">
                        {shipment.assignedDriverName || "Unassigned"}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-xs sm:text-sm">
                        {new Date(shipment.updatedAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground">
            <p>
              Showing {filteredShipments.length} of {shipments.length} shipments
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
