"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createShipment, type ShipmentType, type PaymentType, type ReturnFeesResponsible } from "@/lib/shipments"
import { getAllUsers, type User } from "@/lib/auth"
import { notifyNewOrder } from "@/lib/notifications"
import { Plus } from "lucide-react"
import { useAuth } from "./auth-provider"

interface CreateShipmentDialogProps {
  onShipmentCreated: () => void
}

export function CreateShipmentDialog({ onShipmentCreated }: CreateShipmentDialogProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [clients, setClients] = useState<User[]>([])
  const [formData, setFormData] = useState({
    clientId: "",
    origin: "China",
    destination: "Djibouti Free Zone",
    senderAddress: "",
    receiverAddress: "",
    receiverName: "",
    receiverPhone: "",
    estimatedDelivery: "",
    notes: "",
    shipmentType: "re_export" as ShipmentType,
    paymentType: "prepaid" as PaymentType,
    courierFees: 0,
    packageFees: 0,
    returnCourierFees: 0,
    returnPackageCost: 0,
    returnFeesResponsible: "sender" as ReturnFeesResponsible,
    vehicleDescription: "",
  })

  useEffect(() => {
    const users = getAllUsers().filter((u) => u.role === "client")
    setClients(users)
  }, [open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const client = clients.find((c) => c.id === formData.clientId)
    if (!client || !user) return

    const trackingNumber = `DIFTZ-${Date.now().toString().slice(-8)}`

    const shipment = createShipment({
      trackingNumber,
      clientId: formData.clientId,
      clientName: client.name,
      clientCompany: client.company || "",
      origin: formData.origin,
      destination: formData.destination,
      senderAddress: formData.senderAddress,
      receiverAddress: formData.receiverAddress,
      receiverName: formData.receiverName,
      receiverPhone: formData.receiverPhone,
      status: "pre_shipment_documentation",
      shipmentType: formData.shipmentType,
      paymentType: formData.paymentType,
      packages: [],
      estimatedDelivery: formData.estimatedDelivery,
      notes: formData.notes,
      courierFees: formData.courierFees,
      packageFees: formData.packageFees,
      returnCourierFees: formData.returnCourierFees,
      returnPackageCost: formData.returnPackageCost,
      returnFeesResponsible: formData.returnFeesResponsible,
      createdBy: user.id,
      vehicleDescription: formData.vehicleDescription,
    })

    notifyNewOrder(shipment.id, trackingNumber)

    setOpen(false)
    setFormData({
      clientId: "",
      origin: "China",
      destination: "Djibouti Free Zone",
      senderAddress: "",
      receiverAddress: "",
      receiverName: "",
      receiverPhone: "",
      estimatedDelivery: "",
      notes: "",
      shipmentType: "re_export",
      paymentType: "prepaid",
      courierFees: 0,
      packageFees: 0,
      returnCourierFees: 0,
      returnPackageCost: 0,
      returnFeesResponsible: "sender",
      vehicleDescription: "",
    })
    onShipmentCreated()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Shipment
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Shipment</DialogTitle>
          <DialogDescription>Register a new vehicle shipment for Djibouti Free Zone processing</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client">Client</Label>
            <Select value={formData.clientId} onValueChange={(value) => setFormData({ ...formData, clientId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name} - {client.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vehicleDescription">Vehicle Description</Label>
            <Input
              id="vehicleDescription"
              value={formData.vehicleDescription}
              onChange={(e) => setFormData({ ...formData, vehicleDescription: e.target.value })}
              placeholder="e.g., 2024 Toyota Land Cruiser - White"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="shipmentType">Intended Exit Route</Label>
            <Select
              value={formData.shipmentType}
              onValueChange={(value: ShipmentType) => setFormData({ ...formData, shipmentType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select exit route" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="re_export">Re-export - For international delivery</SelectItem>
                <SelectItem value="local_sale">Local Sale - Domestic market (rare)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="origin">Origin</Label>
              <Input
                id="origin"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                placeholder="e.g., Shanghai, China"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Final Destination</Label>
              <Input
                id="destination"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                placeholder="e.g., Nairobi, Kenya"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="senderAddress">Sender Address (China)</Label>
              <Input
                id="senderAddress"
                value={formData.senderAddress}
                onChange={(e) => setFormData({ ...formData, senderAddress: e.target.value })}
                placeholder="Full sender address in China"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiverAddress">Receiver Address</Label>
              <Input
                id="receiverAddress"
                value={formData.receiverAddress}
                onChange={(e) => setFormData({ ...formData, receiverAddress: e.target.value })}
                placeholder="Full receiver address"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="receiverName">Receiver Name</Label>
              <Input
                id="receiverName"
                value={formData.receiverName}
                onChange={(e) => setFormData({ ...formData, receiverName: e.target.value })}
                placeholder="Receiver full name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiverPhone">Receiver Phone</Label>
              <Input
                id="receiverPhone"
                value={formData.receiverPhone}
                onChange={(e) => setFormData({ ...formData, receiverPhone: e.target.value })}
                placeholder="+254 XXX XXX XXX"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentType">Payment Type</Label>
            <Select
              value={formData.paymentType}
              onValueChange={(value: PaymentType) => setFormData({ ...formData, paymentType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select payment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="prepaid">Prepaid - Sender pays shipping fees</SelectItem>
                <SelectItem value="postpaid">Postpaid - Receiver pays shipping fees</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="courierFees">Courier Fees (USD)</Label>
              <Input
                id="courierFees"
                type="number"
                min="0"
                step="0.01"
                value={formData.courierFees}
                onChange={(e) => setFormData({ ...formData, courierFees: Number.parseFloat(e.target.value) || 0 })}
                placeholder="Shipping fees"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="packageFees">Package Fees (USD)</Label>
              <Input
                id="packageFees"
                type="number"
                min="0"
                step="0.01"
                value={formData.packageFees}
                onChange={(e) => setFormData({ ...formData, packageFees: Number.parseFloat(e.target.value) || 0 })}
                placeholder="Package value to collect"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedDelivery">Estimated Delivery</Label>
            <Input
              id="estimatedDelivery"
              type="date"
              value={formData.estimatedDelivery}
              onChange={(e) => setFormData({ ...formData, estimatedDelivery: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional information about the shipment..."
            />
          </div>
          <Button type="submit" className="w-full">
            Create Shipment
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
