"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getShipmentByTracking, getStatusColor, getStatusLabel } from "@/lib/shipments"
import { ShipmentTimeline } from "@/components/shipment-timeline"
import { Search, Package, MapPin, Calendar, Truck, CheckCircle2 } from "lucide-react"

export default function ClientTrackPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [trackingNumber, setTrackingNumber] = useState("")
  const [shipment, setShipment] = useState<any>(null)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (!loading && (!user || user.role !== "client")) {
      router.push("/")
    }
  }, [user, loading, router])

  const handleSearch = () => {
    if (!trackingNumber.trim()) return
    const result = getShipmentByTracking(trackingNumber)
    setShipment(result)
    setSearched(true)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">Track Your Shipment</h1>
          <p className="text-lg text-gray-600">Enter your tracking number to monitor real-time status</p>
        </div>

        {/* Search Card */}
        <Card className="border-2 border-blue-100 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Find Your Shipment</CardTitle>
            <CardDescription>Track your order through every stage of the logistics process</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 flex-col sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-500" />
                <Input
                  placeholder="Enter tracking number (e.g., TRK-001)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-12 h-12 text-base border-blue-200"
                />
              </div>
              <Button
                onClick={handleSearch}
                className="bg-blue-600 hover:bg-blue-700 text-white h-12 px-8 font-semibold"
              >
                Track Shipment
              </Button>
            </div>
          </CardContent>
        </Card>

        {searched && (
          <>
            {shipment ? (
              <>
                {/* Shipment Details Card */}
                <Card className="border-2 shadow-lg">
                  <CardHeader className="pb-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="space-y-2">
                        <CardTitle className="flex items-center gap-3 text-2xl">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <Package className="h-6 w-6 text-blue-600" />
                          </div>
                          {shipment.trackingNumber}
                        </CardTitle>
                        <CardDescription className="text-base">
                          Created on{" "}
                          {new Date(shipment.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </CardDescription>
                      </div>
                      <Badge className={`${getStatusColor(shipment.status)} text-white text-sm py-2 px-4`}>
                        {getStatusLabel(shipment.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Key Info Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Origin */}
                      <div className="bg-gradient-to-br from-blue-50 to-transparent p-4 rounded-lg border border-blue-100">
                        <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-blue-600" />
                          Origin
                        </p>
                        <p className="font-bold text-gray-900">{shipment.origin}</p>
                      </div>

                      {/* Destination */}
                      <div className="bg-gradient-to-br from-blue-50 to-transparent p-4 rounded-lg border border-blue-100">
                        <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                          <Truck className="h-4 w-4 text-blue-600" />
                          Destination
                        </p>
                        <p className="font-bold text-gray-900">{shipment.destination}</p>
                      </div>

                      {/* Estimated Delivery */}
                      <div className="bg-gradient-to-br from-green-50 to-transparent p-4 rounded-lg border border-green-100">
                        <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-green-600" />
                          Estimated Delivery
                        </p>
                        <p className="font-bold text-gray-900">
                          {new Date(shipment.estimatedDelivery).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>

                      {/* Shipment Type */}
                      <div className="bg-gradient-to-br from-purple-50 to-transparent p-4 rounded-lg border border-purple-100">
                        <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-purple-600" />
                          Type
                        </p>
                        <p className="font-bold text-gray-900 capitalize">{shipment.shipmentType.replace("_", " ")}</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <p className="font-semibold text-gray-900">Overall Progress</p>
                        <span className="text-sm font-bold text-blue-600">65%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all"
                          style={{ width: "65%" }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Timeline Card */}
                <Card className="border-2 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-2xl">Shipment Journey</CardTitle>
                    <CardDescription>Track each step of your shipment's journey</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ShipmentTimeline
                      currentStatus={shipment.status}
                      shipmentType={shipment.shipmentType}
                      exitDecision={shipment.exitDecision}
                    />
                  </CardContent>
                </Card>
              </>
            ) : (
              // Not Found State
              <Card className="border-2 border-red-100 shadow-lg">
                <CardContent className="py-16 text-center">
                  <div className="bg-red-50 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Package className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 mb-2">Shipment Not Found</h3>
                  <p className="text-gray-600 mb-6">
                    No shipment found with tracking number{" "}
                    <span className="font-semibold text-blue-600">{trackingNumber}</span>
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setTrackingNumber("")
                      setSearched(false)
                    }}
                    className="border-blue-600 text-blue-600 hover:bg-blue-50"
                  >
                    Try Another Number
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
