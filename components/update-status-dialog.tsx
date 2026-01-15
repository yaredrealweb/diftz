"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateShipment, type Shipment, type ShipmentStatus, getNextStatuses, getStatusLabel } from "@/lib/shipments"
import { notifyStatusChange } from "@/lib/notifications"
import { RefreshCw } from "lucide-react"
import { useAuth } from "./auth-provider"

interface UpdateStatusDialogProps {
  shipment: Shipment
  onStatusUpdated: () => void
}

export function UpdateStatusDialog({ shipment, onStatusUpdated }: UpdateStatusDialogProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<ShipmentStatus>(shipment.status)
  const [notes, setNotes] = useState("")

  const [customsDeclarationNumber, setCustomsDeclarationNumber] = useState(shipment.customsDeclarationNumber || "")
  const [transitDocumentNumber, setTransitDocumentNumber] = useState(shipment.transitDocumentNumber || "")
  const [newBLNumber, setNewBLNumber] = useState(shipment.newBLNumber || "")
  const [exportDeclarationNumber, setExportDeclarationNumber] = useState(shipment.exportDeclarationNumber || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return

    const updates: any = { status }

    if (notes) {
      updates.notes = notes
    }

    if (status === "arrived_fz_registered" && !shipment.freeZoneEntryDate) {
      updates.freeZoneEntryDate = new Date().toISOString()
    }

    if ((status === "process_complete" || status === "car_enters_domestic") && !shipment.freeZoneExitDate) {
      updates.freeZoneExitDate = new Date().toISOString()
    }

    if (customsDeclarationNumber) updates.customsDeclarationNumber = customsDeclarationNumber
    if (transitDocumentNumber) updates.transitDocumentNumber = transitDocumentNumber
    if (newBLNumber) updates.newBLNumber = newBLNumber
    if (exportDeclarationNumber) updates.exportDeclarationNumber = exportDeclarationNumber

    if (status === "re_export") {
      updates.exitDecision = "re_export"
      updates.shipmentType = "re_export"
    }
    if (status === "local_sale") {
      updates.exitDecision = "local_sale"
      updates.shipmentType = "local_sale"
    }

    if (status === "process_complete") {
      updates.actualDelivery = new Date().toISOString()
    }

    updateShipment(shipment.id, updates, user.id, user.name)

    notifyStatusChange(shipment.id, shipment.trackingNumber, getStatusLabel(status), shipment.clientId)

    setOpen(false)
    setStatus(shipment.status)
    setNotes("")
    onStatusUpdated()
  }

  const availableStatuses = getNextStatuses(shipment.status, shipment.shipmentType)
  const allStatuses = availableStatuses.length > 0 ? availableStatuses : [shipment.status]

  const showCustomsDeclaration = status === "customs_declaration_fz"
  const showTransitDocument = status === "transport_to_fz"
  const showNewBL = status === "new_bl_prepared"
  const showExportDeclaration = status === "customs_clearance_exit_fz"

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Update Status
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Update Shipment Status</DialogTitle>
          <DialogDescription>
            Progress {shipment.trackingNumber} through the Djibouti Free Zone workflow
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status">Next Status</Label>
            <Select value={status} onValueChange={(value) => setStatus(value as ShipmentStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allStatuses.map((s) => (
                  <SelectItem key={s} value={s}>
                    {getStatusLabel(s)}
                  </SelectItem>
                ))}
                <SelectItem value="postponed">Postponed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {showCustomsDeclaration && (
            <div className="space-y-2">
              <Label htmlFor="customsDeclaration">Customs Declaration Number</Label>
              <Input
                id="customsDeclaration"
                value={customsDeclarationNumber}
                onChange={(e) => setCustomsDeclarationNumber(e.target.value)}
                placeholder="Enter customs declaration number"
                required
              />
            </div>
          )}

          {showTransitDocument && (
            <div className="space-y-2">
              <Label htmlFor="transitDocument">Transit Document Number</Label>
              <Input
                id="transitDocument"
                value={transitDocumentNumber}
                onChange={(e) => setTransitDocumentNumber(e.target.value)}
                placeholder="Enter transit document number"
                required
              />
            </div>
          )}

          {showNewBL && (
            <div className="space-y-2">
              <Label htmlFor="newBL">New B/L Number</Label>
              <Input
                id="newBL"
                value={newBLNumber}
                onChange={(e) => setNewBLNumber(e.target.value)}
                placeholder="Enter new bill of lading number"
                required
              />
            </div>
          )}

          {showExportDeclaration && (
            <div className="space-y-2">
              <Label htmlFor="exportDeclaration">Export Declaration Number</Label>
              <Input
                id="exportDeclaration"
                value={exportDeclarationNumber}
                onChange={(e) => setExportDeclarationNumber(e.target.value)}
                placeholder="Enter export declaration number"
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional notes about this status change..."
            />
          </div>

          <Button type="submit" className="w-full">
            Update Status
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
