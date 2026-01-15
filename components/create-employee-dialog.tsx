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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createEmployee, type UserRole } from "@/lib/auth"
import { UserPlus, Truck } from "lucide-react"

interface CreateEmployeeDialogProps {
  onEmployeeCreated: () => void
  defaultRole?: UserRole
}

export function CreateEmployeeDialog({ onEmployeeCreated, defaultRole = "employee" }: CreateEmployeeDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: defaultRole,
    department: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    createEmployee(formData)

    setOpen(false)
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: defaultRole,
      department: "",
    })
    onEmployeeCreated()
  }

  const getButtonLabel = () => {
    if (defaultRole === "driver") return "Add Driver"
    return "Add Employee"
  }

  const getButtonIcon = () => {
    if (defaultRole === "driver") return <Truck className="h-4 w-4 mr-2" />
    return <UserPlus className="h-4 w-4 mr-2" />
  }

  const getDialogTitle = () => {
    if (defaultRole === "driver") return "Add New Driver"
    return "Add New Employee"
  }

  const getDialogDescription = () => {
    if (defaultRole === "driver") return "Create a new driver account"
    return "Create a new employee or staff account"
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          {getButtonIcon()}
          {getButtonLabel()}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
          <DialogDescription>{getDialogDescription()}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@diftz.com"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+253 XX XXX XXX"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Employee</SelectItem>
                <SelectItem value="driver">Driver</SelectItem>
                <SelectItem value="warehouse">Warehouse Staff</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="Operations, Logistics, etc."
            />
          </div>

          <Button type="submit" className="w-full">
            Create {defaultRole === "driver" ? "Driver" : "Employee"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
