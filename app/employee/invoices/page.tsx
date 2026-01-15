"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getAllShipments, type Shipment } from "@/lib/shipments"
import {
  getAllInvoices,
  createInvoice,
  sendInvoice,
  downloadInvoicePDF,
  updateInvoiceStatus,
  type Invoice,
} from "@/lib/invoices"
import { FileText, Send, Download, Plus, DollarSign, CheckCircle2, Clock } from "lucide-react"
import { toast } from "sonner"

export default function InvoicesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [createDialog, setCreateDialog] = useState(false)
  const [detailsDialog, setDetailsDialog] = useState(false)
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!loading && (!user || user.role !== "employee")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    loadData()
  }, [refreshKey])

  const loadData = () => {
    setInvoices(getAllInvoices())
    setShipments(getAllShipments())
  }

  const handleCreateInvoice = () => {
    if (!selectedShipment || !user) return

    const newInvoice = createInvoice(selectedShipment, user.id)
    toast.success("Invoice Created", {
      description: `Invoice ${newInvoice.invoiceNumber} created for shipment ${selectedShipment.trackingNumber}`,
    })
    setCreateDialog(false)
    setSelectedShipment(null)
    setRefreshKey((k) => k + 1)
  }

  const handleSendInvoice = (invoice: Invoice) => {
    const result = sendInvoice(invoice.id)
    if (result.success) {
      toast.success("Invoice Sent", {
        description: result.message,
      })
      setRefreshKey((k) => k + 1)
    }
  }

  const handleDownloadInvoice = (invoice: Invoice) => {
    downloadInvoicePDF(invoice)
    toast.success("Downloaded", {
      description: `Invoice ${invoice.invoiceNumber} downloaded`,
    })
  }

  const handleMarkAsPaid = (invoiceId: string) => {
    updateInvoiceStatus(invoiceId, "paid")
    toast.success("Updated", {
      description: "Invoice marked as paid",
    })
    setRefreshKey((k) => k + 1)
  }

  const filteredInvoices = invoices.filter(
    (i) =>
      i.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.clientCompany.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const totalRevenue = invoices.reduce((sum, i) => sum + i.totalFees, 0)
  const paidInvoices = invoices.filter((i) => i.status === "paid").length
  const pendingInvoices = invoices.filter((i) => i.status === "sent" || i.status === "draft").length

  const getStatusColor = (status: Invoice["status"]) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800"
      case "sent":
        return "bg-blue-100 text-blue-800"
      case "draft":
        return "bg-gray-100 text-gray-800"
      case "overdue":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const availableShipments = shipments.filter((s) => {
    const hasInvoice = invoices.some((i) => i.shipmentId === s.id)
    return !hasInvoice && s.status !== "cancelled"
  })

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Invoices</h1>
          <p className="text-sm md:text-base text-muted-foreground">Generate and manage invoices for shipments</p>
        </div>
        <Button onClick={() => setCreateDialog(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          New Invoice
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground mt-1">All invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paidInvoices}</div>
            <p className="text-xs text-muted-foreground mt-1">Completed payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingInvoices}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting payment</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-2">
        <Input
          placeholder="Search invoices by number, client name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
      </div>

      {/* Invoices List */}
      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>All generated invoices and their status</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No invoices yet. Create one to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Invoice Number</th>
                    <th className="text-left py-3 px-4 font-medium">Client</th>
                    <th className="text-left py-3 px-4 font-medium">Shipment</th>
                    <th className="text-right py-3 px-4 font-medium">Amount</th>
                    <th className="text-left py-3 px-4 font-medium">Status</th>
                    <th className="text-left py-3 px-4 font-medium">Due Date</th>
                    <th className="text-center py-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          onClick={() => {
                            setSelectedInvoice(invoice)
                            setDetailsDialog(true)
                          }}
                          className="font-medium text-primary hover:underline"
                        >
                          {invoice.invoiceNumber}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{invoice.clientName}</p>
                          <p className="text-xs text-muted-foreground">{invoice.clientCompany}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs">{invoice.shipment.trackingNumber}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">${invoice.totalFees.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(invoice.status)} variant="outline">
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-xs">{new Date(invoice.dueDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1 justify-center">
                          {invoice.status !== "paid" && (
                            <>
                              {invoice.status === "draft" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleSendInvoice(invoice)}
                                  title="Send invoice"
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              )}
                              {invoice.status === "sent" && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleMarkAsPaid(invoice.id)}
                                  title="Mark as paid"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                              )}
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDownloadInvoice(invoice)}
                            title="Download PDF"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Invoice Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Invoice</DialogTitle>
            <DialogDescription>Select a shipment to generate an invoice</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {availableShipments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No shipments available for invoicing</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {availableShipments.map((shipment) => (
                  <div
                    key={shipment.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedShipment?.id === shipment.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedShipment(shipment)}
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-sm font-medium">Tracking</p>
                        <p className="text-xs text-muted-foreground">{shipment.trackingNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Client</p>
                        <p className="text-xs text-muted-foreground">{shipment.clientName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Route</p>
                        <p className="text-xs text-muted-foreground">
                          {shipment.origin} → {shipment.destination}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Total Fees</p>
                        <p className="text-xs font-semibold text-emerald-600">
                          $
                          {(
                            shipment.courierFees + (shipment.paymentType === "postpaid" ? shipment.packageFees : 0)
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateInvoice} disabled={!selectedShipment}>
              <Plus className="h-4 w-4 mr-2" />
              Create Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invoice Details Dialog */}
      <Dialog open={detailsDialog} onOpenChange={setDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedInvoice?.invoiceNumber}</DialogTitle>
            <DialogDescription>Invoice details and actions</DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Client</p>
                  <p className="font-medium">{selectedInvoice.clientName}</p>
                  <p className="text-xs text-muted-foreground">{selectedInvoice.clientCompany}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={getStatusColor(selectedInvoice.status)} variant="outline" className="mt-1">
                    {selectedInvoice.status.charAt(0).toUpperCase() + selectedInvoice.status.slice(1)}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Issue Date</p>
                  <p className="font-medium">{new Date(selectedInvoice.issueDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Due Date</p>
                  <p className="font-medium">{new Date(selectedInvoice.dueDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-3">Charges</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Courier Fees</span>
                    <span>${selectedInvoice.courierFees.toFixed(2)}</span>
                  </div>
                  {selectedInvoice.packageFees > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Package Fees</span>
                      <span>${selectedInvoice.packageFees.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span>Total</span>
                    <span>${selectedInvoice.totalFees.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground mb-2">Shipment</p>
                <p className="text-sm font-medium">{selectedInvoice.shipment.trackingNumber}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedInvoice.shipment.origin} → {selectedInvoice.shipment.destination}
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialog(false)}>
              Close
            </Button>
            {selectedInvoice && selectedInvoice.status === "draft" && (
              <Button onClick={() => handleSendInvoice(selectedInvoice)} className="gap-2">
                <Send className="h-4 w-4" />
                Send Invoice
              </Button>
            )}
            {selectedInvoice && (
              <Button onClick={() => handleDownloadInvoice(selectedInvoice)} variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
