"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { confirmDriverReceipt, postponeShipment, updateShipment, type Shipment } from "@/lib/shipments"
import { notifyStatusChange } from "@/lib/notifications"
import { useAuth } from "./auth-provider"
import { CheckCircle, Clock, Package, XCircle } from "lucide-react"

interface DriverActionsDialogProps {
  shipment: Shipment
  onUpdated: () => void
}

export function DriverActionsDialog({ shipment, onUpdated }: DriverActionsDialogProps) {
  const { user } = useAuth()
  const [openConfirm, setOpenConfirm] = useState(false)
  const [openPostpone, setOpenPostpone] = useState(false)
  const [openDeliver, setOpenDeliver] = useState(false)
  const [collectedAmount, setCollectedAmount] = useState(0)
  const [postponeReason, setPostponeReason] = useState("")

  const handleConfirmReceipt = () => {
    if (!user) return

    // Workflow step 8: Driver confirms receipt from sender
    const totalToCollect =
      shipment.paymentType === "prepaid" ? shipment.packageFees : shipment.courierFees + shipment.packageFees

    confirmDriverReceipt(shipment.id, user.id, user.name, collectedAmount)
    notifyStatusChange(shipment.id, shipment.trackingNumber, "Driver Confirmed Receipt", shipment.clientId)

    setOpenConfirm(false)
    setCollectedAmount(0)
    onUpdated()
  }

  const handlePostpone = () => {
    if (!user) return

    // Workflow step 9: Postpone action
    postponeShipment(shipment.id, user.id, user.name, postponeReason)
    notifyStatusChange(shipment.id, shipment.trackingNumber, "Postponed", shipment.clientId)

    setOpenPostpone(false)
    setPostponeReason("")
    onUpdated()
  }

  const handleDeliver = () => {
    if (!user) return

    updateShipment(
      shipment.id,
      {
        status: "process_complete",
        actualDelivery: new Date().toISOString(),
      },
      user.id,
      user.name,
    )
    notifyStatusChange(shipment.id, shipment.trackingNumber, "Process Complete - Delivered", shipment.clientId)

    setOpenDeliver(false)
    onUpdated()
  }

  const handleDiscard = () => {
    if (!user) return

    // Workflow step 9: Discard/Cancel action
    updateShipment(
      shipment.id,
      {
        status: "cancelled",
      },
      user.id,
      user.name,
    )
    notifyStatusChange(shipment.id, shipment.trackingNumber, "Cancelled", shipment.clientId)

    onUpdated()
  }

  return (
    <div className="flex flex-wrap gap-2">
      {/* Confirm Receipt Dialog */}
      <Dialog open={openConfirm} onOpenChange={setOpenConfirm}>
        <DialogTrigger asChild>
          <Button variant="default" size="sm">
            <CheckCircle className="h-4 w-4 mr-2" />
            Confirm Receipt
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Package Receipt</DialogTitle>
            <DialogDescription>Confirm receipt from sender and enter collected amount</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Receiver Address</Label>
              <p className="text-sm">{shipment.receiverAddress}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="collectedAmount">Collected Amount (USD)</Label>
              <Input
                id="collectedAmount"
                type="number"
                min="0"
                step="0.01"
                value={collectedAmount}
                onChange={(e) => setCollectedAmount(Number.parseFloat(e.target.value) || 0)}
                placeholder="Amount collected from sender/receiver"
              />
              <p className="text-xs text-muted-foreground">
                Expected: $
                {shipment.paymentType === "prepaid"
                  ? shipment.packageFees
                  : shipment.courierFees + shipment.packageFees}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmReceipt}>Confirm Receipt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Postpone Dialog */}
      <Dialog open={openPostpone} onOpenChange={setOpenPostpone}>
        <DialogTrigger asChild>
          <Button variant="secondary" size="sm">
            <Clock className="h-4 w-4 mr-2" />
            Postpone
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Postpone Shipment</DialogTitle>
            <DialogDescription>Postpone this shipment and provide a reason</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Postponement</Label>
              <Textarea
                id="reason"
                value={postponeReason}
                onChange={(e) => setPostponeReason(e.target.value)}
                placeholder="e.g., Receiver not available, address incorrect..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenPostpone(false)}>
              Cancel
            </Button>
            <Button onClick={handlePostpone}>Postpone Shipment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deliver Dialog */}
      <Dialog open={openDeliver} onOpenChange={setOpenDeliver}>
        <DialogTrigger asChild>
          <Button variant="default" size="sm">
            <Package className="h-4 w-4 mr-2" />
            Mark Delivered
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delivery</DialogTitle>
            <DialogDescription>Mark this shipment as successfully delivered</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm">
              Confirm that shipment <strong>{shipment.trackingNumber}</strong> has been delivered to{" "}
              <strong>{shipment.receiverName}</strong>
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDeliver(false)}>
              Cancel
            </Button>
            <Button onClick={handleDeliver}>Confirm Delivery</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discard Button */}
      <Button variant="destructive" size="sm" onClick={handleDiscard}>
        <XCircle className="h-4 w-4 mr-2" />
        Discard
      </Button>
    </div>
  )
}
