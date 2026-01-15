"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getShipmentById, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { getDocumentsByShipmentId, getDocumentTypeLabel, type Document } from "@/lib/documents"
import { ShipmentTimeline } from "@/components/shipment-timeline"
import { ArrowLeft, PackageIcon, FileText, MapPin, Calendar, Download } from "lucide-react"
import Link from "next/link"

export default function ShipmentDetailsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])

  useEffect(() => {
    if (!loading && (!user || user.role !== "client")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (params.id && typeof params.id === "string") {
      const data = getShipmentById(params.id)
      if (data && user && data.clientId === user.id) {
        setShipment(data)
        const docs = getDocumentsByShipmentId(params.id)
        setDocuments(docs)
      } else {
        router.push("/client")
      }
    }
  }, [params.id, user, router])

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
        <Link href="/client">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{shipment.trackingNumber}</h1>
          <p className="text-muted-foreground">Shipment Details</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Shipment Information</CardTitle>
                  <CardDescription>Track your shipment progress</CardDescription>
                </div>
                <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Shipment Type</p>
                  <p className="font-medium capitalize">{shipment.shipmentType.replace("_", " ")}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Payment Type</p>
                  <p className="font-medium capitalize">{shipment.paymentType}</p>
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
                <div className="space-y-1 pt-4 border-t">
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
                <div className="flex flex-col items-center justify-center py-8">
                  <PackageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-center">No packages scanned yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {shipment.packages.map((pkg) => (
                    <div key={pkg.id} className="flex items-start justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{pkg.trackingNumber}</p>
                        <p className="text-sm text-muted-foreground">{pkg.description}</p>
                        <p className="text-sm text-muted-foreground">
                          Weight: {pkg.weight}kg | Dimensions: {pkg.dimensions}
                        </p>
                        {pkg.location && <p className="text-sm">Location: {pkg.location}</p>}
                      </div>
                      <Badge className={getStatusColor(pkg.status)}>{getStatusLabel(pkg.status)}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>Shipment documentation and certificates</CardDescription>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-center">No documents uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {getDocumentTypeLabel(doc.type)} • {(doc.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {doc.verified && <Badge variant="outline">Verified</Badge>}
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Shipment Progress</CardTitle>
              <CardDescription>Real-time status updates</CardDescription>
            </CardHeader>
            <CardContent>
              <ShipmentTimeline currentStatus={shipment.status} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
