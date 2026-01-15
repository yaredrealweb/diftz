"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getShipmentById, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { ScanPackageDialog } from "@/components/scan-package-dialog"
import { UpdateStatusDialog } from "@/components/update-status-dialog"
import { ArrowLeft, PackageIcon, MapPin, Calendar } from "lucide-react"
import Link from "next/link"

export default function WarehouseShipmentPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!loading && (!user || user.role !== "warehouse")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (params.id && typeof params.id === "string") {
      const data = getShipmentById(params.id)
      if (data) {
        setShipment(data)
      } else {
        router.push("/warehouse")
      }
    }
  }, [params.id, router, refreshKey])

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1)
  }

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
        <Link href="/warehouse">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{shipment.trackingNumber}</h1>
          <p className="text-muted-foreground">Manage shipment and packages</p>
        </div>
        <div className="flex items-center gap-2">
          <UpdateStatusDialog shipment={shipment} onStatusUpdated={handleRefresh} />
          <ScanPackageDialog shipment={shipment} onPackageScanned={handleRefresh} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Shipment Information</CardTitle>
              <CardDescription>Client and route details</CardDescription>
            </div>
            <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Client</p>
              <p className="font-medium">{shipment.clientName}</p>
              <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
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
          {shipment.notes && (
            <div className="mt-4 space-y-1">
              <p className="text-sm text-muted-foreground">Notes</p>
              <p className="text-sm">{shipment.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Packages</CardTitle>
          <CardDescription>{shipment.packages.length} package(s) in this shipment</CardDescription>
        </CardHeader>
        <CardContent>
          {shipment.packages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <PackageIcon className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center mb-4">No packages scanned yet</p>
              <ScanPackageDialog shipment={shipment} onPackageScanned={handleRefresh} />
            </div>
          ) : (
            <div className="space-y-4">
              {shipment.packages.map((pkg) => (
                <div key={pkg.id} className="flex items-start justify-between p-4 border rounded-lg">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{pkg.trackingNumber}</p>
                      <Badge className={getStatusColor(pkg.status)}>{getStatusLabel(pkg.status)}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{pkg.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <p>
                        <span className="text-muted-foreground">Weight:</span> {pkg.weight}kg
                      </p>
                      <p>
                        <span className="text-muted-foreground">Dimensions:</span> {pkg.dimensions}
                      </p>
                    </div>
                    {pkg.location && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Location:</span> {pkg.location}
                      </p>
                    )}
                    {pkg.scannedAt && (
                      <p className="text-xs text-muted-foreground">
                        Scanned: {new Date(pkg.scannedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
