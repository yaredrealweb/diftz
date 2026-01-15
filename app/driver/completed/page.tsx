"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getShipmentsByDriver, getAllShipments, type Shipment } from "@/lib/shipments"
import { getAllDocuments, type Document } from "@/lib/documents"
import { Search, CheckCircle, TrendingUp, DollarSign, FileText, Download, Eye } from "lucide-react"
import Link from "next/link"

export default function DriverCompletedPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [completedDeliveries, setCompletedDeliveries] = useState<Shipment[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [docSearchQuery, setDocSearchQuery] = useState("")

  useEffect(() => {
    if (!loading && (!user || user.role !== "driver")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      // Get completed deliveries
      const shipments = getShipmentsByDriver(user.id)
      const completed = shipments.filter((s) => s.status === "process_complete")
      setCompletedDeliveries(completed)

      // Get documents for completed deliveries
      const driverShipments = getAllShipments().filter((s) => s.assignedDriverId === user.id)
      const shipmentIds = driverShipments.map((s) => s.trackingNumber)
      const allDocs = getAllDocuments()
      const driverDocs = allDocs.filter((d) => shipmentIds.includes(d.shipmentId))
      driverDocs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
      setDocuments(driverDocs)
    }
  }, [user])

  const filteredDeliveries = completedDeliveries.filter((s) =>
    s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const filteredDocuments = documents.filter(
    (d) =>
      d.name.toLowerCase().includes(docSearchQuery.toLowerCase()) ||
      d.type.toLowerCase().includes(docSearchQuery.toLowerCase()) ||
      d.shipmentId.toLowerCase().includes(docSearchQuery.toLowerCase()),
  )

  const totalCollected = completedDeliveries.reduce((sum, s) => sum + (s.collectedAmount || 0), 0)

  const completedToday = completedDeliveries.filter((s) => {
    if (!s.actualDelivery) return false
    return new Date(s.actualDelivery).toDateString() === new Date().toDateString()
  }).length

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
        <h1 className="text-3xl font-bold">Completed Deliveries</h1>
        <p className="text-muted-foreground">View your delivery history, earnings, and documents</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedDeliveries.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedToday}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                completedDeliveries.filter((s) => {
                  if (!s.actualDelivery) return false
                  const weekAgo = new Date()
                  weekAgo.setDate(weekAgo.getDate() - 7)
                  return new Date(s.actualDelivery) >= weekAgo
                }).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCollected.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="deliveries" className="space-y-4">
        <TabsList>
          <TabsTrigger value="deliveries">Delivery History</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="deliveries">
          <Card>
            <CardHeader>
              <CardTitle>Completed Deliveries</CardTitle>
              <CardDescription>All your completed deliveries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by tracking number..."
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
                      <TableHead>Destination</TableHead>
                      <TableHead>Delivered</TableHead>
                      <TableHead>Amount Collected</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDeliveries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground">
                          No completed deliveries found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDeliveries.map((shipment) => (
                        <TableRow key={shipment.id}>
                          <TableCell className="font-medium font-mono">{shipment.trackingNumber}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{shipment.clientName}</p>
                              <p className="text-sm text-muted-foreground">{shipment.clientCompany}</p>
                            </div>
                          </TableCell>
                          <TableCell>{shipment.destination}</TableCell>
                          <TableCell>
                            {shipment.actualDelivery ? new Date(shipment.actualDelivery).toLocaleDateString() : "N/A"}
                          </TableCell>
                          <TableCell>
                            {shipment.collectedAmount ? (
                              <Badge variant="outline">${shipment.collectedAmount}</Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Link href={`/driver/shipments/${shipment.id}`}>
                              <Button variant="ghost" size="sm">
                                View
                              </Button>
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Document Library</CardTitle>
              <CardDescription>Access documents for your deliveries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex gap-4 mb-4">
                  <Card className="flex-1">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{documents.length}</div>
                    </CardContent>
                  </Card>
                  <Card className="flex-1">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Verified</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{documents.filter((d) => d.verified).length}</div>
                    </CardContent>
                  </Card>
                  <Card className="flex-1">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">This Week</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {
                          documents.filter((d) => {
                            const created = new Date(d.uploadedAt)
                            const weekAgo = new Date()
                            weekAgo.setDate(weekAgo.getDate() - 7)
                            return created >= weekAgo
                          }).length
                        }
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                    value={docSearchQuery}
                    onChange={(e) => setDocSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">Document</TableHead>
                      <TableHead className="min-w-[120px]">Type</TableHead>
                      <TableHead className="min-w-[100px]">Shipment</TableHead>
                      <TableHead className="min-w-[80px]">Status</TableHead>
                      <TableHead className="min-w-[100px]">Date</TableHead>
                      <TableHead className="min-w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDocuments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          {docSearchQuery
                            ? "No documents found matching your search"
                            : "No documents available for your deliveries"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDocuments.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <span className="font-medium text-sm truncate max-w-[200px]">{doc.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize text-sm">{doc.type.replace(/_/g, " ")}</TableCell>
                          <TableCell className="font-mono text-xs">{doc.shipmentId}</TableCell>
                          <TableCell>
                            <Badge variant={doc.verified ? "default" : "secondary"} className="text-xs">
                              {doc.verified ? "Verified" : "Pending"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs whitespace-nowrap">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" title="View document">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8" title="Download document">
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
