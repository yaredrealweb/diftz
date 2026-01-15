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
import { createDocument, type DocumentType } from "@/lib/documents"
import { createNotification } from "@/lib/notifications"
import { Upload } from "lucide-react"

interface UploadDocumentDialogProps {
  shipmentId: string
  clientId: string
  userName: string
  onDocumentUploaded: () => void
}

export function UploadDocumentDialog({
  shipmentId,
  clientId,
  userName,
  onDocumentUploaded,
}: UploadDocumentDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "commercial_invoice" as DocumentType,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    createDocument({
      shipmentId,
      type: formData.type,
      name: formData.name,
      uploadedBy: userName,
      url: `/documents/${Date.now()}-${formData.name}`,
      size: Math.floor(Math.random() * 500000) + 50000,
      verified: false,
    })

    createNotification({
      userId: clientId,
      type: "info",
      title: "Document Uploaded",
      message: `${formData.name} has been uploaded to your shipment.`,
      shipmentId,
    })

    setOpen(false)
    setFormData({
      name: "",
      type: "commercial_invoice",
    })
    onDocumentUploaded()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="h-4 w-4 mr-2" />
          Upload Document
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogDescription>Add a document to this shipment</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Document Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Commercial Invoice.pdf"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Document Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value as DocumentType })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="commercial_invoice">Commercial Invoice</SelectItem>
                <SelectItem value="packing_list">Packing List</SelectItem>
                <SelectItem value="bill_of_lading">Bill of Lading</SelectItem>
                <SelectItem value="certificate_of_origin">Certificate of Origin</SelectItem>
                <SelectItem value="customs_declaration">Customs Declaration</SelectItem>
                <SelectItem value="free_zone_permit">Free Zone Permit</SelectItem>
                <SelectItem value="delivery_note">Delivery Note</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="p-4 border-2 border-dashed rounded-lg text-center">
            <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Click or drag file to upload</p>
            <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX, JPG, PNG (Max 10MB)</p>
          </div>
          <Button type="submit" className="w-full">
            Upload Document
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
