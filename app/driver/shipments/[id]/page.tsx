"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getShipmentById, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { DriverActionsDialog } from "@/components/driver-actions-dialog"
import { ArrowLeft, MapPin, DollarSign } from "lucide-react"
import Link from "next/link"

export default function DriverShipmentDetailsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!loading && (!user || user.role !== "driver")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    const data = getShipmentById(params.id as string)
    if (data && user && data.assignedDriverId === user.id) {
      setShipment(data)
    } else {
      router.push("/driver")
    }
  }, [params.id, user, router, refreshKey])

  if (loading || !user || !shipment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/driver">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{shipment.trackingNumber}</h1>
          <p className="text-muted-foreground">Shipment Details</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Shipment Information</CardTitle>
              <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
            </div>
            <CardDescription>Complete shipment details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Type</p>
              <p className="font-medium capitalize">{shipment.shipmentType.replace("_", " ")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-medium">{shipment.clientName}</p>
              <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Origin</p>
                <p className="font-medium">{shipment.origin}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Destination</p>
                <p className="font-medium">{shipment.destination}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Est. Delivery</p>
              <p className="font-medium">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</p>
            </div>
            {shipment.notes && (
              <div>
                <p className="text-sm text-muted-foreground">Notes</p>
                <p className="text-sm">{shipment.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Receiver Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{shipment.receiverName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{shipment.receiverPhone}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Delivery Address</p>
              <p className="font-medium">{shipment.receiverAddress}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Payment & Fees
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Payment Type</p>
              <p className="font-medium capitalize">{shipment.paymentType}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Courier Fees</p>
                <p className="font-medium">${shipment.courierFees.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Package Fees</p>
                <p className="font-medium">${shipment.packageFees.toFixed(2)}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Amount to Collect from {shipment.paymentType === "prepaid" ? "Sender" : "Receiver"}
              </p>
              <p className="font-bold text-lg">
                $
                {shipment.paymentType === "prepaid"
                  ? shipment.packageFees.toFixed(2)
                  : (shipment.courierFees + shipment.packageFees).toFixed(2)}
              </p>
            </div>
            {shipment.collectedAmount !== undefined && (
              <div>
                <p className="text-sm text-muted-foreground">Collected Amount</p>
                <p className="font-medium text-green-600">${shipment.collectedAmount.toFixed(2)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Driver Actions</CardTitle>
            <CardDescription>Update shipment status</CardDescription>
          </CardHeader>
          <CardContent>
            <DriverActionsDialog shipment={shipment} onUpdated={() => setRefreshKey((k) => k + 1)} />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
