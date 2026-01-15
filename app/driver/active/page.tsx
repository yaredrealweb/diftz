"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getShipmentById, getShipmentsByDriver, type Shipment } from "@/lib/shipments"
import { Truck, MapPin, Phone, Package, Map, Navigation, Clock } from "lucide-react"
import Link from "next/link"

export default function DriverActivePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const shipmentId = searchParams.get("shipment")
  const [activeDeliveries, setActiveDeliveries] = useState<Shipment[]>([])
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null)

  useEffect(() => {
    if (!loading && (!user || user.role !== "driver")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      const shipments = getShipmentsByDriver(user.id)
      const active = shipments.filter(
        (s) =>
          s.status === "assigned_to_driver" ||
          s.status === "driver_confirmed" ||
          s.status === "picked_up" ||
          s.status === "in_transit" ||
          s.status === "out_for_delivery",
      )
      setActiveDeliveries(active)

      if (shipmentId) {
        const shipment = getShipmentById(shipmentId)
        setSelectedShipment(shipment)
      } else if (active.length > 0) {
        setSelectedShipment(active[0])
      }
    }
  }, [user, shipmentId])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Active Deliveries</h1>
          <p className="text-muted-foreground">Your current delivery assignments and routes</p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          {activeDeliveries.length} Active
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDeliveries.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">In Transit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeDeliveries.filter((s) => s.status === "in_transit" || s.status === "out_for_delivery").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Pickup</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeDeliveries.filter((s) => s.status === "assigned_to_driver").length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Deliveries List</TabsTrigger>
          <TabsTrigger value="map">Route Map</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {activeDeliveries.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Truck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Active Deliveries</h3>
                <p className="text-muted-foreground">You don't have any active deliveries at the moment.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {activeDeliveries.map((shipment) => (
                <Card key={shipment.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Package className="h-5 w-5" />
                          {shipment.trackingNumber}
                        </CardTitle>
                        <CardDescription className="mt-1">{shipment.clientCompany}</CardDescription>
                      </div>
                      <Badge className="bg-blue-100 text-blue-900">{shipment.status.replace(/_/g, " ")}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground">Pickup</p>
                            <p className="font-medium">{shipment.origin}</p>
                            <p className="text-sm">{shipment.senderAddress}</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 mt-1 text-primary" />
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground">Delivery</p>
                            <p className="font-medium">{shipment.destination}</p>
                            <p className="text-sm">{shipment.receiverAddress}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Receiver</p>
                          <p className="font-medium">{shipment.receiverName}</p>
                          <p className="text-sm">{shipment.receiverPhone}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Packages</p>
                          <p className="font-medium">{shipment.packages.length} package(s)</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Link href={`/driver/shipments/${shipment.id}`} className="flex-1">
                        <Button className="w-full">View Details</Button>
                      </Link>
                      <Button variant="outline" onClick={() => setSelectedShipment(shipment)}>
                        <MapPin className="h-4 w-4 mr-2" />
                        View Route
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="map" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Map className="h-5 w-5" />
                    Route Map
                  </CardTitle>
                  <CardDescription>Interactive delivery route navigation</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Map className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Map integration would display here</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Google Maps / OpenStreetMap integration for real-time navigation
                      </p>
                    </div>
                  </div>

                  {selectedShipment && (
                    <div className="mt-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold">
                          A
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Pickup Location</p>
                          <p className="font-medium">{selectedShipment.origin}</p>
                          <p className="text-sm">{selectedShipment.senderAddress}</p>
                        </div>
                      </div>

                      <div className="ml-4 border-l-2 border-dashed border-muted h-6"></div>

                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-full bg-red-500 flex items-center justify-center text-white font-bold">
                          B
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Delivery Location</p>
                          <p className="font-medium">{selectedShipment.destination}</p>
                          <p className="text-sm">{selectedShipment.receiverAddress}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button className="flex-1">
                          <Navigation className="h-4 w-4 mr-2" />
                          Start Navigation
                        </Button>
                        <Button variant="outline">
                          <MapPin className="h-4 w-4 mr-2" />
                          Share Location
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Today's Deliveries
                  </CardTitle>
                  <CardDescription>{activeDeliveries.length} stops</CardDescription>
                </CardHeader>
                <CardContent>
                  {activeDeliveries.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No deliveries scheduled</p>
                  ) : (
                    <div className="space-y-2">
                      {activeDeliveries.map((shipment, index) => (
                        <button
                          key={shipment.id}
                          onClick={() => setSelectedShipment(shipment)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            selectedShipment?.id === shipment.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-sm">
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{shipment.trackingNumber}</p>
                              <p className="text-xs text-muted-foreground truncate">{shipment.destination}</p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {shipment.packages.length} pkg
                            </Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Route Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Distance</span>
                    <span className="font-medium">24.5 km</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Est. Time</span>
                    <span className="font-medium">2h 15m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Completed</span>
                    <span className="font-medium">0/{activeDeliveries.length}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
