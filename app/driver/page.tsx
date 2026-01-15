"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getShipmentsByDriver, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { Package, TrendingUp, Clock, ArrowRight, MapPin, Phone } from "lucide-react"
import Link from "next/link"

export default function DriverPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!loading && (!user || user.role !== "driver")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      const driverShipments = getShipmentsByDriver(user.id)
      setShipments(driverShipments)
    }
  }, [user, refreshKey])

  const activeShipments = shipments.filter((s) => s.status !== "process_complete" && s.status !== "cancelled")
  const completedToday = shipments.filter((s) => {
    if (!s.actualDelivery) return false
    return new Date(s.actualDelivery).toDateString() === new Date().toDateString()
  })
  const pendingPickup = shipments.filter((s) => s.status === "transport_to_fz").length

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
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Driver Dashboard</h1>
          <p className="text-sm md:text-base text-muted-foreground">Manage your deliveries and pickups</p>
        </div>

        <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          <Card className="relative overflow-hidden border-border/50 hover:border-primary/50 transition-colors duration-200">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-foreground/80">Active Assignments</CardTitle>
              <div className="p-2 rounded-lg bg-primary/20">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{activeShipments.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Ready for delivery</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-border/50 hover:border-accent/50 transition-colors duration-200">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-foreground/80">Completed Today</CardTitle>
              <div className="p-2 rounded-lg bg-accent/20">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{completedToday.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully delivered</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-border/50 hover:border-secondary/50 transition-colors duration-200">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
              <CardTitle className="text-sm font-semibold text-foreground/80">Pending Pickup</CardTitle>
              <div className="p-2 rounded-lg bg-secondary/20">
                <Clock className="h-5 w-5 text-secondary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{pendingPickup}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting collection</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">My Assignments</CardTitle>
                <CardDescription>Shipments assigned to you</CardDescription>
              </div>
              <Link href="/driver/active">
                <Button className="gap-2 bg-primary hover:bg-primary/90" size="sm">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {activeShipments.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground font-medium">No active assignments</p>
              </div>
            ) : (
              <div className="grid gap-3 md:gap-4">
                {activeShipments.slice(0, 3).map((shipment) => (
                  <Card
                    key={shipment.id}
                    className="border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-200 group cursor-pointer"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <CardTitle className="text-base font-semibold truncate">{shipment.trackingNumber}</CardTitle>
                          <CardDescription className="text-sm mt-1">{shipment.clientCompany}</CardDescription>
                        </div>
                        <Badge className={`${getStatusColor(shipment.status)} text-xs font-medium whitespace-nowrap`}>
                          {getStatusLabel(shipment.status)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs font-medium uppercase">Type</p>
                          <p className="font-semibold text-foreground mt-1 capitalize">
                            {shipment.shipmentType.replace("_", " ")}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs font-medium uppercase">Payment</p>
                          <p className="font-semibold text-foreground mt-1 capitalize">{shipment.paymentType}</p>
                        </div>
                      </div>

                      <div className="bg-muted/40 rounded-lg p-3 space-y-2">
                        <div className="flex gap-2 items-start">
                          <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-muted-foreground text-xs font-medium">Receiver</p>
                            <p className="font-semibold text-foreground text-sm">{shipment.receiverName}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2">{shipment.receiverAddress}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <Phone className="h-4 w-4 text-primary" />
                          <p className="text-sm font-medium text-foreground">{shipment.receiverPhone}</p>
                        </div>
                      </div>

                      <Link href={`/driver/active`} className="block">
                        <Button className="w-full bg-primary hover:bg-primary/90 gap-2 group/btn">
                          View Details & Take Action
                          <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
