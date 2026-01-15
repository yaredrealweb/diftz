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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { approveShipment, type Shipment } from "@/lib/shipments"
import { notifyOrderApproved } from "@/lib/notifications"
import { useAuth } from "./auth-provider"
import { CheckCircle } from "lucide-react"

interface ApproveShipmentDialogProps {
  shipment: Shipment
  onApproved: () => void
}

export function ApproveShipmentDialog({ shipment, onApproved }: ApproveShipmentDialogProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState("")

  const handleApprove = () => {
    if (!user) return

    // Workflow step 3: Approve the order
    const updated = approveShipment(shipment.id, user.id, user.name)

    if (updated) {
      // Workflow step 4: Notify receiver (client)
      // Workflow step 5: Notify responsible employee for assignment
      notifyOrderApproved(shipment.id, shipment.trackingNumber, shipment.clientId)

      setOpen(false)
      setNotes("")
      onApproved()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm">
          <CheckCircle className="h-4 w-4 mr-2" />
          Approve Order
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve Shipment Order</DialogTitle>
          <DialogDescription>
            Approve shipment {shipment.trackingNumber} to move forward with assignment
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="notes">Approval Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this approval..."
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleApprove}>Approve & Notify</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
