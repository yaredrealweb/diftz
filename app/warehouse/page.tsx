"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { getAllShipments, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { Package, Search, TrendingUp, AlertCircle, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function WarehousePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!loading && (!user || user.role !== "warehouse")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    const allShipments = getAllShipments()
    setShipments(allShipments)
  }, [refreshKey])

  const filteredShipments = shipments.filter(
    (s) =>
      s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientName.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const activeShipments = shipments.filter(
    (s) => s.status !== "process_complete" && s.status !== "cancelled" && s.status !== "postponed",
  )
  const todayScanned = shipments.reduce((acc, s) => {
    const today = new Date().toDateString()
    const scannedToday = s.packages.filter((p) => {
      if (!p.scannedAt) return false
      return new Date(p.scannedAt).toDateString() === today
    })
    return acc + scannedToday.length
  }, 0)
  const pendingPickup = shipments.filter((s) => s.status === "arrived_fz_registered").length

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <>
      <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Warehouse Operations</h1>
          <p className="text-sm md:text-base text-muted-foreground">Scan packages and manage shipments in real-time</p>
        </div>

        <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          <Card className="relative overflow-hidden border-border/50 hover:border-primary/50 transition-colors duration-200">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-foreground/80">Active Shipments</CardTitle>
              <div className="p-2 rounded-lg bg-primary/20">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{activeShipments.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Currently being processed</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-border/50 hover:border-accent/50 transition-colors duration-200">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-foreground/80">Scanned Today</CardTitle>
              <div className="p-2 rounded-lg bg-accent/20">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{todayScanned}</div>
              <p className="text-xs text-muted-foreground mt-1">Packages scanned</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-border/50 hover:border-destructive/50 transition-colors duration-200">
            <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-foreground/80">Pending Pickup</CardTitle>
              <div className="p-2 rounded-lg bg-destructive/20">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{pendingPickup}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting pickup</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Shipments</CardTitle>
                <CardDescription>Search and manage all shipments</CardDescription>
              </div>
              <Link href="/warehouse/shipments">
                <Button className="gap-2 bg-primary hover:bg-primary/90" size="sm">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking number or client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 bg-input/70 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
              />
            </div>

            <div className="rounded-lg border border-border/50 overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="border-border/50">
                    <TableHead className="font-semibold text-foreground">Tracking</TableHead>
                    <TableHead className="font-semibold text-foreground">Client</TableHead>
                    <TableHead className="font-semibold text-foreground">Status</TableHead>
                    <TableHead className="font-semibold text-foreground">Packages</TableHead>
                    <TableHead className="font-semibold text-foreground">Delivery</TableHead>
                    <TableHead className="font-semibold text-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShipments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No shipments found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredShipments.map((shipment) => (
                      <TableRow
                        key={shipment.id}
                        className="border-border/50 hover:bg-muted/40 transition-colors duration-150"
                      >
                        <TableCell className="font-semibold text-foreground">{shipment.trackingNumber}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{shipment.clientName}</p>
                            <p className="text-xs text-muted-foreground">{shipment.clientCompany}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(shipment.status)} text-xs font-medium`}>
                            {getStatusLabel(shipment.status)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-foreground font-medium">{shipment.packages.length}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Link href={`/warehouse/shipments/${shipment.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 gap-1 text-primary hover:text-primary hover:bg-primary/10"
                            >
                              Manage
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
