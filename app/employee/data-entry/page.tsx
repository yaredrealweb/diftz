"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { getAllShipments, getStatusColor, getStatusLabel, type Shipment } from "@/lib/shipments"
import { Search, Ship, Building, FileText, Package } from "lucide-react"
import {
  ExporterDataTemplate,
  PortAuthorityTemplate,
  CustomsTemplate,
  TransportationTemplate,
  FreeZoneTemplate,
} from "@/components/data-entry-templates"

export default function EmployeeDataEntryPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<string>("")

  useEffect(() => {
    if (!loading && (!user || user.role !== "employee")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    setShipments(getAllShipments())
  }, [refreshKey])

  const handleTemplateComplete = () => {
    setIsDialogOpen(false)
    setSelectedShipment(null)
    setSelectedTemplate("")
    setRefreshKey((k) => k + 1)
  }

  const filteredShipments = shipments.filter(
    (s) =>
      s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientName.toLowerCase().includes(searchQuery.toLowerCase()),
  )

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
        <h1 className="text-3xl font-bold">Data Entry Templates</h1>
        <p className="text-muted-foreground">
          Enter external actor data from exporters, customs, port authority, and transportation providers
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Ship className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Exporter (China)</CardTitle>
            </div>
            <CardDescription>Enter export documentation from China</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              • Bill of Lading
              <br />• Commercial Invoice
              <br />• Certificate of Origin
              <br />• Vehicle Inspection Certificate
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Port Authority</CardTitle>
            </div>
            <CardDescription>Record port arrival and discharge data</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              • Arrival Date & Time
              <br />• Vessel Information
              <br />• Discharge Permit
              <br />• Cargo Release Number
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Customs & Free Zone</CardTitle>
            </div>
            <CardDescription>Enter customs clearance and FZ permits</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              • ASYCUDA Declaration
              <br />• Customs Inspection
              <br />• Duty Assessment
              <br />• Free Zone Permit
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Transportation</CardTitle>
            </div>
            <CardDescription>Record transport from port to FZ</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              • Transport Company
              <br />• Driver & Vehicle
              <br />• Transit Documents
              <br />• Departure & Arrival Times
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Free Zone Authority</CardTitle>
            </div>
            <CardDescription>Enter FZ registration and processing</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              • FZ Registration Number
              <br />• Storage Location
              <br />• Processing Type
              <br />• Exit Documentation
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Shipment for Data Entry</CardTitle>
          <CardDescription>Choose a shipment to enter external actor data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking number or client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tracking Number</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No shipments found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShipments.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-medium">{shipment.trackingNumber}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{shipment.clientName}</p>
                          <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(shipment.status)}>{getStatusLabel(shipment.status)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog
                          open={isDialogOpen && selectedShipment?.id === shipment.id}
                          onOpenChange={(open) => {
                            if (!open) {
                              setIsDialogOpen(false)
                              setSelectedShipment(null)
                              setSelectedTemplate("")
                            }
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => {
                                setSelectedShipment(shipment)
                                setIsDialogOpen(true)
                              }}
                            >
                              <FileText className="h-4 w-4 mr-1" />
                              Enter Data
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Data Entry Templates</DialogTitle>
                              <DialogDescription>
                                Select which external actor data you want to enter for {shipment.trackingNumber}
                              </DialogDescription>
                            </DialogHeader>

                            {!selectedTemplate && (
                              <div className="grid gap-3 py-4">
                                <Button
                                  variant="outline"
                                  className="justify-start h-auto py-3 bg-transparent"
                                  onClick={() => setSelectedTemplate("exporter")}
                                >
                                  <Ship className="h-5 w-5 mr-3" />
                                  <div className="text-left">
                                    <p className="font-semibold">Exporter (China)</p>
                                    <p className="text-sm text-muted-foreground">
                                      Bill of Lading, Commercial Invoice, Certificates
                                    </p>
                                  </div>
                                </Button>

                                <Button
                                  variant="outline"
                                  className="justify-start h-auto py-3 bg-transparent"
                                  onClick={() => setSelectedTemplate("port")}
                                >
                                  <Building className="h-5 w-5 mr-3" />
                                  <div className="text-left">
                                    <p className="font-semibold">Port Authority</p>
                                    <p className="text-sm text-muted-foreground">
                                      Arrival, Discharge Permit, Cargo Release
                                    </p>
                                  </div>
                                </Button>

                                <Button
                                  variant="outline"
                                  className="justify-start h-auto py-3 bg-transparent"
                                  onClick={() => setSelectedTemplate("customs")}
                                >
                                  <FileText className="h-5 w-5 mr-3" />
                                  <div className="text-left">
                                    <p className="font-semibold">Customs & Free Zone Entry</p>
                                    <p className="text-sm text-muted-foreground">
                                      ASYCUDA, Customs Declaration, FZ Permit
                                    </p>
                                  </div>
                                </Button>

                                <Button
                                  variant="outline"
                                  className="justify-start h-auto py-3 bg-transparent"
                                  onClick={() => setSelectedTemplate("transportation")}
                                >
                                  <Package className="h-5 w-5 mr-3" />
                                  <div className="text-left">
                                    <p className="font-semibold">Transportation</p>
                                    <p className="text-sm text-muted-foreground">
                                      Transport Company, Driver, Transit Documents
                                    </p>
                                  </div>
                                </Button>

                                <Button
                                  variant="outline"
                                  className="justify-start h-auto py-3 bg-transparent"
                                  onClick={() => setSelectedTemplate("freezone")}
                                >
                                  <Building className="h-5 w-5 mr-3" />
                                  <div className="text-left">
                                    <p className="font-semibold">Free Zone Authority</p>
                                    <p className="text-sm text-muted-foreground">
                                      FZ Registration, Storage, Processing Type
                                    </p>
                                  </div>
                                </Button>
                              </div>
                            )}

                            {selectedTemplate === "exporter" && selectedShipment && (
                              <ExporterDataTemplate shipment={selectedShipment} onComplete={handleTemplateComplete} />
                            )}

                            {selectedTemplate === "port" && selectedShipment && (
                              <PortAuthorityTemplate shipment={selectedShipment} onComplete={handleTemplateComplete} />
                            )}

                            {selectedTemplate === "customs" && selectedShipment && (
                              <CustomsTemplate shipment={selectedShipment} onComplete={handleTemplateComplete} />
                            )}

                            {selectedTemplate === "transportation" && selectedShipment && (
                              <TransportationTemplate shipment={selectedShipment} onComplete={handleTemplateComplete} />
                            )}

                            {selectedTemplate === "freezone" && selectedShipment && (
                              <FreeZoneTemplate shipment={selectedShipment} onComplete={handleTemplateComplete} />
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
