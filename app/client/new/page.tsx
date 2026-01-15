"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CreateShipmentDialog } from "@/components/create-shipment-dialog"
import { Package, ArrowRight } from "lucide-react"

export default function ClientNewShipmentPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "client")) {
      router.push("/")
    }
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-3 sm:space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-balance">Create New Shipment</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">
          Submit a new shipment request for processing
        </p>
      </div>

      <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="cursor-pointer hover:border-primary transition-colors">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Import Shipment</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Goods entering Djibouti</CardDescription>
          </CardHeader>
          <CardContent>
            <Package className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary" />
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary transition-colors">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Export Shipment</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Goods leaving Djibouti</CardDescription>
          </CardHeader>
          <CardContent>
            <Package className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary" />
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary transition-colors">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Transit Shipment</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Goods passing through</CardDescription>
          </CardHeader>
          <CardContent>
            <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Quick Shipment Creation</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Use the form below to create a new shipment</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-6 md:py-8">
          <CreateShipmentDialog onShipmentCreated={() => router.push("/client")} />
        </CardContent>
      </Card>
    </div>
  )
}
