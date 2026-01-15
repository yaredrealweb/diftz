"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { getShipmentsByClientId, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { Package, Search, MapPin, Calendar } from "lucide-react"
import Link from "next/link"

export default function ClientPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (!loading && (!user || user.role !== "client")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      const userShipments = getShipmentsByClientId(user.id)
      setShipments(userShipments)
    }
  }, [user])

  const filteredShipments = shipments.filter((s) => s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()))

  const pendingShipments = filteredShipments.filter((s) => s.status === "pre_shipment_documentation")
  const activeShipments = pendingShipments.length > 0 ? pendingShipments : []
  const deliveredShipments = pendingShipments.filter((s) => s.status === "process_complete")

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <>
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 md:space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-balance">My Shipments</h1>
          <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">
            Track your shipments in real-time
          </p>
        </div>

        <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Active Shipments</CardTitle>
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold">{activeShipments.length}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Active now</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Delivered</CardTitle>
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold">{deliveredShipments.length}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 md:pb-3 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium">Total Shipments</CardTitle>
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold">{pendingShipments.length}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Pending</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg md:text-xl">Track Shipment</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Search by tracking number</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter tracking number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3 md:space-y-4">
          <h2 className="text-base sm:text-lg md:text-xl font-semibold">Your Shipments</h2>
          {pendingShipments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8 md:py-12">
                <Package className="h-10 w-10 md:h-12 md:w-12 text-muted-foreground mb-3 md:mb-4" />
                <p className="text-xs sm:text-sm md:text-base text-muted-foreground text-center">
                  {searchQuery ? "No shipments found matching your search" : "You don't have any shipments yet"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {pendingShipments.map((shipment) => (
                <Card key={shipment.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-sm sm:text-base truncate">{shipment.trackingNumber}</CardTitle>
                        <CardDescription className="text-xs sm:text-sm truncate">
                          {shipment.clientCompany}
                        </CardDescription>
                      </div>
                      <Badge className={`${getStatusColor(shipment.status)} text-[10px] sm:text-xs whitespace-nowrap`}>
                        {getStatusLabel(shipment.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start gap-2 text-xs sm:text-sm">
                        <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{shipment.origin}</p>
                          <p className="text-muted-foreground truncate text-[10px] sm:text-xs">
                            → {shipment.destination}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs sm:text-sm">
                        <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                        <p className="text-muted-foreground text-[10px] sm:text-xs">
                          Est. delivery: {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Link href={`/client/shipments/${shipment.id}`} className="block">
                      <Button className="w-full bg-transparent text-xs sm:text-sm h-8 sm:h-9" variant="outline">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
