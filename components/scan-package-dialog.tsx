"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateShipment, type Shipment, type ShipmentStatus, type Package } from "@/lib/shipments"
import { createNotification } from "@/lib/notifications"
import { useAuth } from "./auth-provider"

interface ScanPackageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  shipment?: Shipment
  onPackageScanned?: () => void
}

export function ScanPackageDialog({ open, onOpenChange, shipment, onPackageScanned }: ScanPackageDialogProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    trackingNumber: "",
    shipmentId: "",
    description: "",
    weight: "",
    dimensions: "",
    location: "",
    status: "in_transit" as ShipmentStatus,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return
    if (!shipment && !formData.shipmentId) {
      alert("Please select a shipment")
      return
    }

    const targetShipment = shipment || ({ id: formData.shipmentId } as Shipment)
    if (!targetShipment.id) return

    const newPackage: Package = {
      id: Date.now().toString(),
      trackingNumber: formData.trackingNumber,
      description: formData.description,
      weight: Number.parseFloat(formData.weight),
      dimensions: formData.dimensions,
      status: formData.status,
      scannedAt: new Date().toISOString(),
      location: formData.location,
    }

    const currentShipment = shipment
    const updatedPackages = currentShipment ? [...(currentShipment.packages || []), newPackage] : [newPackage]

    updateShipment(
      targetShipment.id,
      {
        packages: updatedPackages,
        status: formData.status,
      },
      user.id,
      user.name,
    )

    if (currentShipment) {
      createNotification({
        userId: currentShipment.clientId,
        type: "info",
        title: "Package Scanned",
        message: `Package ${formData.trackingNumber} has been scanned at ${formData.location}.`,
        shipmentId: currentShipment.id,
      })
    }

    onOpenChange(false)
    setFormData({
      trackingNumber: "",
      shipmentId: "",
      description: "",
      weight: "",
      dimensions: "",
      location: "",
      status: "in_transit",
    })
    onPackageScanned?.()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Scan New Package</DialogTitle>
          <DialogDescription>
            {shipment ? `Add a package to shipment ${shipment.trackingNumber}` : "Add a new package to warehouse"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="trackingNumber">Package Tracking Number</Label>
            <Input
              id="trackingNumber"
              value={formData.trackingNumber}
              onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
              placeholder="PKG-12345678"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Electronics, Clothing, etc."
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dimensions">Dimensions (cm)</Label>
              <Input
                id="dimensions"
                value={formData.dimensions}
                onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                placeholder="50x40x30"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Current Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Warehouse Bay A3"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value as ShipmentStatus })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_transit">In Transit</SelectItem>
                <SelectItem value="customs_clearance">Customs Clearance</SelectItem>
                <SelectItem value="free_zone">Free Zone</SelectItem>
                <SelectItem value="ready_for_pickup">Ready for Pickup</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full">
            Scan Package
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
