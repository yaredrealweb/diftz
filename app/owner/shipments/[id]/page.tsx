"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getShipmentById, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { Package, MapPin, User, DollarSign, Truck, History } from "lucide-react"
import Link from "next/link"
import { use } from "react"

export default function OwnerShipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipment, setShipment] = useState<Shipment | null>(null)

  useEffect(() => {
    if (!loading && (!user || user.role !== "owner")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    const data = getShipmentById(resolvedParams.id)
    setShipment(data)
  }, [resolvedParams.id])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!shipment) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Shipment not found</p>
            <Link href="/owner/shipments">
              <Button className="mt-4">Back to Shipments</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{shipment.trackingNumber}</h1>
          <p className="text-muted-foreground">Shipment details and tracking</p>
        </div>
        <Link href="/owner/shipments">
          <Button variant="outline">Back to List</Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Shipment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Shipment Type</p>
              <p className="capitalize">{shipment.shipmentType.replace("_", " ")}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Payment Type</p>
              <p className="capitalize">{shipment.paymentType}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Packages</p>
              <p>{shipment.packages.length} packages</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Route Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Origin</p>
              <p>{shipment.origin}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Destination</p>
              <p>{shipment.destination}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Estimated Delivery</p>
              <p>{new Date(shipment.estimatedDelivery).toLocaleDateString()}</p>
            </div>
            {shipment.actualDelivery && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Actual Delivery</p>
                <p>{new Date(shipment.actualDelivery).toLocaleDateString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Client Name</p>
              <p>{shipment.clientName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Company</p>
              <p>{shipment.clientCompany}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Receiver</p>
              <p>{shipment.receiverName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Receiver Phone</p>
              <p>{shipment.receiverPhone}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Financial Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Courier Fees</p>
              <p>${shipment.courierFees.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Package Fees</p>
              <p>${shipment.packageFees.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total</p>
              <p className="text-lg font-bold">${(shipment.courierFees + shipment.packageFees).toFixed(2)}</p>
            </div>
            {shipment.collectedAmount && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Collected Amount</p>
                <p>${shipment.collectedAmount.toFixed(2)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {shipment.assignedDriverName && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Assigned Driver
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{shipment.assignedDriverName}</p>
            </CardContent>
          </Card>
        )}

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Status History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {shipment.statusHistory.map((entry, index) => (
                <div key={index} className="flex items-start gap-3 pb-3 border-b last:border-0">
                  <div className="mt-1">
                    <Badge className={getStatusColor(entry.status)}>{getStatusLabel(entry.status)}</Badge>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{entry.userName}</p>
                      <p className="text-xs text-muted-foreground">{new Date(entry.timestamp).toLocaleString()}</p>
                    </div>
                    {entry.notes && <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
