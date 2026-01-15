"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getShipmentById, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { ShipmentTimeline } from "@/components/shipment-timeline"
import { ArrowLeft, MapPin, Calendar, DollarSign, User } from "lucide-react"
import Link from "next/link"

export default function ManagerShipmentDetailsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [shipment, setShipment] = useState<Shipment | null>(null)

  useEffect(() => {
    if (!loading && (!user || user.role !== "manager")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (params.id && typeof params.id === "string") {
      const data = getShipmentById(params.id)
      if (data) {
        setShipment(data)
      } else {
        router.push("/manager")
      }
    }
  }, [params.id, router])

  if (loading || !user || !shipment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/manager">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{shipment.trackingNumber}</h1>
          <p className="text-muted-foreground">Shipment Overview</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Shipment Information</CardTitle>
                  <CardDescription>Complete shipment details</CardDescription>
                </div>
                <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Client</p>
                  <p className="font-medium">{shipment.clientName}</p>
                  <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium capitalize">{shipment.shipmentType.replace("_", " ")}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Origin</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{shipment.origin}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Destination</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{shipment.destination}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</p>
                  </div>
                </div>
                {shipment.actualDelivery && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Actual Delivery</p>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{new Date(shipment.actualDelivery).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}
              </div>
              {shipment.assignedDriverName && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Assigned Driver</p>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{shipment.assignedDriverName}</p>
                  </div>
                </div>
              )}
              {shipment.notes && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="text-sm">{shipment.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Financial Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Courier Fees</p>
                  <p className="font-medium">${shipment.courierFees.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Package Fees</p>
                  <p className="font-medium">${shipment.packageFees.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Payment Type</p>
                  <p className="font-medium capitalize">{shipment.paymentType}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="font-bold text-lg">${(shipment.courierFees + shipment.packageFees).toFixed(2)}</p>
                </div>
                {shipment.collectedAmount !== undefined && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Collected Amount</p>
                    <p className="font-medium text-green-600">${shipment.collectedAmount.toFixed(2)}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status History</CardTitle>
              <CardDescription>Complete shipment timeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shipment.statusHistory.map((entry, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      {index < shipment.statusHistory.length - 1 && (
                        <div className="w-0.5 h-full bg-border min-h-[2rem]" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="font-medium">{getStatusLabel(entry.status)}</p>
                      <p className="text-sm text-muted-foreground">
                        by {entry.userName} • {new Date(entry.timestamp).toLocaleString()}
                      </p>
                      {entry.notes && <p className="text-sm mt-1">{entry.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Shipment Progress</CardTitle>
              <CardDescription>Visual timeline</CardDescription>
            </CardHeader>
            <CardContent>
              <ShipmentTimeline currentStatus={shipment.status} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
