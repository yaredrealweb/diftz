"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getShipmentById, getShipmentsByDriver, type Shipment } from "@/lib/shipments"
import { Map, Navigation, MapPin, Clock, Truck } from "lucide-react"

export default function DriverRoutePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const shipmentId = searchParams.get("shipment")
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null)
  const [allShipments, setAllShipments] = useState<Shipment[]>([])

  useEffect(() => {
    if (!loading && (!user || user.role !== "driver")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      const shipments = getShipmentsByDriver(user.id)
      const active = shipments.filter((s) => s.status !== "process_complete" && s.status !== "cancelled")
      setAllShipments(active)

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
      <div>
        <h1 className="text-3xl font-bold">Route Map</h1>
        <p className="text-muted-foreground">Navigate to your delivery locations</p>
      </div>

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
              <CardDescription>{allShipments.length} stops</CardDescription>
            </CardHeader>
            <CardContent>
              {allShipments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No deliveries scheduled</p>
              ) : (
                <div className="space-y-2">
                  {allShipments.map((shipment, index) => (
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
                <span className="font-medium">0/{allShipments.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
