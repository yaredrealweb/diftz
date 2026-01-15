"use client"

import { useState, useEffect } from "react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { assignDriver, type Shipment } from "@/lib/shipments"
import { getUsersByRole, type User } from "@/lib/auth"
import { notifyDriverAssigned } from "@/lib/notifications"
import { useAuth } from "./auth-provider"
import { UserPlus } from "lucide-react"

interface AssignDriverDialogProps {
  shipment: Shipment
  onAssigned: () => void
}

export function AssignDriverDialog({ shipment, onAssigned }: AssignDriverDialogProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [drivers, setDrivers] = useState<User[]>([])
  const [selectedDriverId, setSelectedDriverId] = useState("")

  useEffect(() => {
    const allDrivers = getUsersByRole("driver")
    setDrivers(allDrivers)
  }, [open])

  const handleAssign = () => {
    if (!user || !selectedDriverId) return

    const driver = drivers.find((d) => d.id === selectedDriverId)
    if (!driver) return

    // Workflow step 6: Assign order to driver/employee
    const updated = assignDriver(shipment.id, driver.id, driver.name, user.id, user.name)

    if (updated) {
      // Workflow step 7: Send live, push, SMS, email notifications to driver
      notifyDriverAssigned(driver.id, shipment.id, shipment.trackingNumber)

      setOpen(false)
      setSelectedDriverId("")
      onAssigned()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm">
          <UserPlus className="h-4 w-4 mr-2" />
          Assign Driver
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Driver to Shipment</DialogTitle>
          <DialogDescription>Select a driver to handle shipment {shipment.trackingNumber}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="driver">Select Driver</Label>
            <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a driver" />
              </SelectTrigger>
              <SelectContent>
                {drivers.map((driver) => (
                  <SelectItem key={driver.id} value={driver.id}>
                    {driver.name} - {driver.phone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={!selectedDriverId}>
            Assign & Notify
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
