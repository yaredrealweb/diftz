"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  getAllShipments,
  approveShipment,
  assignDriver,
  updateShipment,
  type Shipment,
  type PaymentType,
  type ReturnFeesResponsible,
} from "@/lib/shipments"
import { Package, AlertCircle, CheckCircle2, XCircle, UserPlus, DollarSign, Truck } from "lucide-react"
import { toast } from "sonner"

export default function EmployeePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  // Order approval dialog
  const [approvalDialog, setApprovalDialog] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Shipment | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")

  // Assignment dialog
  const [assignmentDialog, setAssignmentDialog] = useState(false)
  const [selectedDriverId, setSelectedDriverId] = useState("")
  const [selectedDriverName, setSelectedDriverName] = useState("")

  // Fee management dialog
  const [feeDialog, setFeeDialog] = useState(false)
  const [feeData, setFeeData] = useState({
    courierFees: 0,
    packageFees: 0,
    returnCourierFees: 0,
    returnPackageCost: 0,
    paymentType: "prepaid" as PaymentType,
    returnFeesResponsible: "sender" as ReturnFeesResponsible,
  })

  // Mock driver data
  const availableDrivers = [
    { id: "driver1", name: "Ahmed Hassan", status: "Available", activeDeliveries: 2 },
    { id: "driver2", name: "Mohamed Ali", status: "Available", activeDeliveries: 1 },
    { id: "driver3", name: "Omar Said", status: "On Route", activeDeliveries: 4 },
    { id: "driver4", name: "Ibrahim Yusuf", status: "Available", activeDeliveries: 0 },
  ]

  useEffect(() => {
    if (!loading && (!user || user.role !== "employee")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    loadData()
  }, [refreshKey])

  const loadData = () => {
    setShipments(getAllShipments())
  }

  const handleApproveOrder = async () => {
    if (!selectedOrder || !user) return

    const result = approveShipment(selectedOrder.id, user.id, user.name)
    if (result) {
      toast.success("Order Approved", {
        description: `Shipment ${selectedOrder.trackingNumber} has been approved and moved to next stage.`,
      })
      setApprovalDialog(false)
      setSelectedOrder(null)
      setRefreshKey((k) => k + 1)
    }
  }

  const handleRejectOrder = async () => {
    if (!selectedOrder || !user || !rejectionReason) {
      toast.error("Please provide a rejection reason")
      return
    }

    const result = updateShipment(
      selectedOrder.id,
      {
        status: "cancelled",
        notes: `Rejected: ${rejectionReason}`,
      },
      user.id,
      user.name,
    )

    if (result) {
      toast.success("Order Rejected", {
        description: `Shipment ${selectedOrder.trackingNumber} has been rejected.`,
      })
      setApprovalDialog(false)
      setSelectedOrder(null)
      setRejectionReason("")
      setRefreshKey((k) => k + 1)
    }
  }

  const handleAssignDriver = async () => {
    if (!selectedOrder || !user || !selectedDriverId || !selectedDriverName) {
      toast.error("Please select a driver")
      return
    }

    const result = assignDriver(selectedOrder.id, selectedDriverId, selectedDriverName, user.id, user.name)

    if (result) {
      toast.success("Driver Assigned", {
        description: `${selectedDriverName} has been assigned to shipment ${selectedOrder.trackingNumber}.`,
      })
      setAssignmentDialog(false)
      setSelectedOrder(null)
      setSelectedDriverId("")
      setSelectedDriverName("")
      setRefreshKey((k) => k + 1)
    }
  }

  const handleUpdateFees = async () => {
    if (!selectedOrder || !user) return

    const result = updateShipment(selectedOrder.id, feeData, user.id, user.name)

    if (result) {
      toast.success("Fees Updated", {
        description: `Fee information for ${selectedOrder.trackingNumber} has been updated.`,
      })
      setFeeDialog(false)
      setSelectedOrder(null)
      setRefreshKey((k) => k + 1)
    }
  }

  const filteredShipments = shipments.filter(
    (s) =>
      s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clientName.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const pendingApproval = shipments.filter((s) => s.status === "pre_shipment_documentation")
  const awaitingAssignment = shipments.filter((s) => s.status === "customs_declaration_fz" && !s.assignedDriverId)
  const activeShipments = shipments.filter((s) => s.status !== "process_complete" && s.status !== "cancelled")
  const completedToday = shipments.filter((s) => {
    if (s.status !== "process_complete") return false
    const today = new Date().toDateString()
    return new Date(s.updatedAt).toDateString() === today
  })

  const totalRevenue = shipments
    .filter((s) => s.status === "process_complete")
    .reduce((sum, s) => sum + s.courierFees, 0)

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Employee Dashboard</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          {user.department || "Operations"} Department • Order Management & Workflow Control
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApproval.length}</div>
            <p className="text-xs text-muted-foreground mt-1">New order requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Awaiting Assignment</CardTitle>
            <UserPlus className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{awaitingAssignment.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Ready for driver</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Active Shipments</CardTitle>
            <Package className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeShipments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedToday.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Finished orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground mt-1">Completed orders</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="drivers">Drivers</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Orders awaiting approval</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto"></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drivers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Drivers</CardTitle>
              <CardDescription>Drivers ready for assignment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {availableDrivers.map((driver) => (
                  <Card key={driver.id} className="border-2">
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-sm">{driver.name}</p>
                          <p className="text-xs text-muted-foreground">ID: {driver.id}</p>
                        </div>
                        <Truck className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="space-y-1">
                        <Badge variant={driver.status === "Available" ? "default" : "secondary"} className="text-xs">
                          {driver.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground">Active: {driver.activeDeliveries} deliveries</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
              <CardDescription>Select an order to view details</CardDescription>
            </CardHeader>
            <CardContent>
              {selectedOrder && (
                <div className="space-y-4 py-4">
                  <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium">Tracking Number</Label>
                      <p className="text-sm mt-1">{selectedOrder.trackingNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Client</Label>
                      <p className="text-sm mt-1">{selectedOrder.clientName}</p>
                      <p className="text-xs text-muted-foreground">{selectedOrder.clientCompany}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Shipment Type</Label>
                      <p className="text-sm mt-1 capitalize">{selectedOrder.shipmentType.replace("_", " ")}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Payment Type</Label>
                      <p className="text-sm mt-1 capitalize">{selectedOrder.paymentType}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Origin</Label>
                      <p className="text-sm mt-1">{selectedOrder.origin}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Destination</Label>
                      <p className="text-sm mt-1">{selectedOrder.destination}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={approvalDialog} onOpenChange={setApprovalDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Order Request</DialogTitle>
            <DialogDescription>Review the order details and approve or reject the shipment request</DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Tracking Number</Label>
                  <p className="text-sm mt-1">{selectedOrder.trackingNumber}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Client</Label>
                  <p className="text-sm mt-1">{selectedOrder.clientName}</p>
                  <p className="text-xs text-muted-foreground">{selectedOrder.clientCompany}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Shipment Type</Label>
                  <p className="text-sm mt-1 capitalize">{selectedOrder.shipmentType.replace("_", " ")}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Payment Type</Label>
                  <p className="text-sm mt-1 capitalize">{selectedOrder.paymentType}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Origin</Label>
                  <p className="text-sm mt-1">{selectedOrder.origin}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Destination</Label>
                  <p className="text-sm mt-1">{selectedOrder.destination}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Courier Fees</Label>
                  <p className="text-sm mt-1 font-semibold">${selectedOrder.courierFees.toFixed(2)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Package Fees</Label>
                  <p className="text-sm mt-1 font-semibold">${selectedOrder.packageFees.toFixed(2)}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Rejection Reason (if rejecting)</Label>
                <Textarea
                  placeholder="Enter reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="mt-2"
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setApprovalDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRejectOrder} disabled={!rejectionReason}>
              <XCircle className="h-4 w-4 mr-2" />
              Reject Order
            </Button>
            <Button onClick={handleApproveOrder}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Approve Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={assignmentDialog} onOpenChange={setAssignmentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Driver</DialogTitle>
            <DialogDescription>Select a driver for shipment {selectedOrder?.trackingNumber}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>Select Driver</Label>
              <Select
                value={selectedDriverId}
                onValueChange={(value) => {
                  setSelectedDriverId(value)
                  const driver = availableDrivers.find((d) => d.id === value)
                  if (driver) setSelectedDriverName(driver.name)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a driver" />
                </SelectTrigger>
                <SelectContent>
                  {availableDrivers.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.name} - {driver.status} ({driver.activeDeliveries} active)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedOrder && (
              <div className="rounded-lg border p-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipment:</span>
                  <span className="font-medium">{selectedOrder.trackingNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="capitalize">{selectedOrder.shipmentType.replace("_", " ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">From:</span>
                  <span>{selectedOrder.origin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">To:</span>
                  <span>{selectedOrder.destination}</span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignmentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignDriver} disabled={!selectedDriverId}>
              <UserPlus className="h-4 w-4 mr-2" />
              Assign Driver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={feeDialog} onOpenChange={setFeeDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Shipment Fees</DialogTitle>
            <DialogDescription>
              Update courier fees, package fees, and payment information for {selectedOrder?.trackingNumber}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="courierFees">Courier Fees ($)</Label>
                <p className="text-xs text-muted-foreground mb-2">Fees for your shipping service</p>
                <Input
                  id="courierFees"
                  type="number"
                  step="0.01"
                  value={feeData.courierFees}
                  onChange={(e) => setFeeData({ ...feeData, courierFees: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>

              <div>
                <Label htmlFor="packageFees">Package Fees ($)</Label>
                <p className="text-xs text-muted-foreground mb-2">Money to collect for sender</p>
                <Input
                  id="packageFees"
                  type="number"
                  step="0.01"
                  value={feeData.packageFees}
                  onChange={(e) => setFeeData({ ...feeData, packageFees: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>

              <div>
                <Label htmlFor="returnCourierFees">Return Courier Fees ($)</Label>
                <p className="text-xs text-muted-foreground mb-2">Fees for return service</p>
                <Input
                  id="returnCourierFees"
                  type="number"
                  step="0.01"
                  value={feeData.returnCourierFees}
                  onChange={(e) =>
                    setFeeData({ ...feeData, returnCourierFees: Number.parseFloat(e.target.value) || 0 })
                  }
                />
              </div>

              <div>
                <Label htmlFor="returnPackageCost">Return Package Cost ($)</Label>
                <p className="text-xs text-muted-foreground mb-2">Cost of returned package</p>
                <Input
                  id="returnPackageCost"
                  type="number"
                  step="0.01"
                  value={feeData.returnPackageCost}
                  onChange={(e) =>
                    setFeeData({ ...feeData, returnPackageCost: Number.parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="paymentType">Payment Type</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Prepaid: collected from sender | Postpaid: collected from receiver
              </p>
              <Select
                value={feeData.paymentType}
                onValueChange={(value: PaymentType) => setFeeData({ ...feeData, paymentType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prepaid">Prepaid (Sender Pays)</SelectItem>
                  <SelectItem value="postpaid">Postpaid (Receiver Pays)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="returnFeesResponsible">Return Fees Responsible</Label>
              <p className="text-xs text-muted-foreground mb-2">Who pays for return shipping if needed</p>
              <Select
                value={feeData.returnFeesResponsible}
                onValueChange={(value: ReturnFeesResponsible) =>
                  setFeeData({ ...feeData, returnFeesResponsible: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sender">Sender</SelectItem>
                  <SelectItem value="receiver">Receiver</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-lg bg-muted p-4 space-y-2">
              <h4 className="font-semibold text-sm">Fee Summary</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Courier Fees:</span>
                  <span className="font-medium">${feeData.courierFees.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Package Fees:</span>
                  <span className="font-medium">${feeData.packageFees.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Return Fees:</span>
                  <span className="font-medium">${feeData.returnCourierFees.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 mt-2 flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>${(feeData.courierFees + feeData.packageFees + feeData.returnCourierFees).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFeeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateFees}>
              <DollarSign className="h-4 w-4 mr-2" />
              Update Fees
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
