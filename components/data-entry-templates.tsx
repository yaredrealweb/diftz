"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { updateShipment, type Shipment } from "@/lib/shipments"
import { uploadDocument } from "@/lib/documents"
import { useAuth } from "@/components/auth-provider"

interface DataEntryTemplateProps {
  shipment: Shipment
  onComplete: () => void
}

export function ExporterDataTemplate({ shipment, onComplete }: DataEntryTemplateProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    billOfLading: "",
    commercialInvoice: "",
    certificateOfOrigin: "",
    vehicleInspectionCert: "",
    packingList: "",
    exporterName: "",
    exporterCompany: "",
    exportDeclarationNumber: "",
  })

  const addDocumentFromNumber = (documentType: string, documentNumber: string) => {
    if (!user || !documentNumber.trim()) return

    const documentMap: { [key: string]: { type: any; label: string } } = {
      billOfLading: { type: "bill_of_lading", label: "Bill of Lading" },
      commercialInvoice: { type: "commercial_invoice", label: "Commercial Invoice" },
      certificateOfOrigin: { type: "certificate_of_origin", label: "Certificate of Origin" },
      vehicleInspectionCert: { type: "vehicle_inspection", label: "Vehicle Inspection Certificate" },
      packingList: { type: "packing_list", label: "Packing List" },
    }

    const doc = documentMap[documentType]
    if (doc) {
      uploadDocument({
        shipmentId: shipment.id,
        type: doc.type,
        name: `${doc.label} - ${documentNumber}`,
        documentNumber,
        uploadedBy: user.id,
        uploadedByName: user.name,
        status: "verified",
      })
    }
  }

  const handleSubmit = () => {
    if (!user) return

    // Upload documents
    addDocumentFromNumber("billOfLading", formData.billOfLading)
    addDocumentFromNumber("commercialInvoice", formData.commercialInvoice)
    addDocumentFromNumber("certificateOfOrigin", formData.certificateOfOrigin)
    addDocumentFromNumber("vehicleInspectionCert", formData.vehicleInspectionCert)
    addDocumentFromNumber("packingList", formData.packingList)

    // Update shipment with exporter details
    updateShipment(shipment.id, {
      exporterName: formData.exporterName,
      exporterCompany: formData.exporterCompany,
      exportDeclarationNumber: formData.exportDeclarationNumber,
    })

    onComplete()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Exporter Documentation (China)</CardTitle>
        <CardDescription>Enter export documentation received from China exporter</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Exporter Name</Label>
            <Input
              value={formData.exporterName}
              onChange={(e) => setFormData({ ...formData, exporterName: e.target.value })}
              placeholder="Enter exporter name"
            />
          </div>
          <div className="space-y-2">
            <Label>Exporter Company</Label>
            <Input
              value={formData.exporterCompany}
              onChange={(e) => setFormData({ ...formData, exporterCompany: e.target.value })}
              placeholder="Enter company name"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Bill of Lading Number</Label>
          <div className="flex gap-2">
            <Input
              value={formData.billOfLading}
              onChange={(e) => setFormData({ ...formData, billOfLading: e.target.value })}
              placeholder="B/L-XXXX-XXXXXX"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addDocumentFromNumber("billOfLading", formData.billOfLading)}
              disabled={!formData.billOfLading.trim()}
              className="shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Commercial Invoice Number</Label>
          <div className="flex gap-2">
            <Input
              value={formData.commercialInvoice}
              onChange={(e) => setFormData({ ...formData, commercialInvoice: e.target.value })}
              placeholder="INV-XXXX-XXXXXX"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addDocumentFromNumber("commercialInvoice", formData.commercialInvoice)}
              disabled={!formData.commercialInvoice.trim()}
              className="shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Certificate of Origin Number</Label>
          <div className="flex gap-2">
            <Input
              value={formData.certificateOfOrigin}
              onChange={(e) => setFormData({ ...formData, certificateOfOrigin: e.target.value })}
              placeholder="COO-XXXX-XXXXXX"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addDocumentFromNumber("certificateOfOrigin", formData.certificateOfOrigin)}
              disabled={!formData.certificateOfOrigin.trim()}
              className="shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Vehicle Inspection Certificate</Label>
          <div className="flex gap-2">
            <Input
              value={formData.vehicleInspectionCert}
              onChange={(e) => setFormData({ ...formData, vehicleInspectionCert: e.target.value })}
              placeholder="VIC-XXXX-XXXXXX"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addDocumentFromNumber("vehicleInspectionCert", formData.vehicleInspectionCert)}
              disabled={!formData.vehicleInspectionCert.trim()}
              className="shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Export Declaration Number</Label>
          <Input
            value={formData.exportDeclarationNumber}
            onChange={(e) => setFormData({ ...formData, exportDeclarationNumber: e.target.value })}
            placeholder="EXP-DECL-XXXXXX"
          />
        </div>

        <Button onClick={handleSubmit} className="w-full">
          Submit Exporter Data
        </Button>
      </CardContent>
    </Card>
  )
}

export function PortAuthorityTemplate({ shipment, onComplete }: DataEntryTemplateProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    arrivalDate: "",
    berthNumber: "",
    vesselName: "",
    dischargePermitNumber: "",
    cargoReleaseNumber: "",
  })

  const handleSubmit = () => {
    if (!user) return

    updateShipment(shipment.id, {
      portArrivalDate: formData.arrivalDate,
      berthNumber: formData.berthNumber,
      vesselName: formData.vesselName,
      dischargePermitNumber: formData.dischargePermitNumber,
      cargoReleaseNumber: formData.cargoReleaseNumber,
    })

    onComplete()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Port Authority Data</CardTitle>
        <CardDescription>Enter port arrival and discharge information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Arrival Date at Djibouti Port</Label>
          <Input
            type="datetime-local"
            value={formData.arrivalDate}
            onChange={(e) => setFormData({ ...formData, arrivalDate: e.target.value })}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Vessel Name</Label>
            <Input
              value={formData.vesselName}
              onChange={(e) => setFormData({ ...formData, vesselName: e.target.value })}
              placeholder="MV SHIP NAME"
            />
          </div>
          <div className="space-y-2">
            <Label>Berth Number</Label>
            <Input
              value={formData.berthNumber}
              onChange={(e) => setFormData({ ...formData, berthNumber: e.target.value })}
              placeholder="BERTH-XX"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Discharge Permit Number</Label>
          <Input
            value={formData.dischargePermitNumber}
            onChange={(e) => setFormData({ ...formData, dischargePermitNumber: e.target.value })}
            placeholder="DP-XXXX-XXXXXX"
          />
        </div>

        <div className="space-y-2">
          <Label>Cargo Release Number</Label>
          <Input
            value={formData.cargoReleaseNumber}
            onChange={(e) => setFormData({ ...formData, cargoReleaseNumber: e.target.value })}
            placeholder="CR-XXXX-XXXXXX"
          />
        </div>

        <Button onClick={handleSubmit} className="w-full">
          Submit Port Authority Data
        </Button>
      </CardContent>
    </Card>
  )
}

export function CustomsTemplate({ shipment, onComplete }: DataEntryTemplateProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    customsDeclarationNumber: "",
    asycudaNumber: "",
    customsOfficerName: "",
    inspectionDate: "",
    dutyAssessment: "",
    freeZonePermitNumber: "",
    freeZoneEntryDate: "",
  })

  const addDocumentFromNumber = (documentType: string, documentNumber: string) => {
    if (!user || !documentNumber.trim()) return

    const documentMap: { [key: string]: { type: any; label: string } } = {
      customsDeclaration: { type: "customs_declaration", label: "Customs Declaration" },
      freeZonePermit: { type: "free_zone_permit", label: "Free Zone Permit" },
    }

    const doc = documentMap[documentType]
    if (doc) {
      uploadDocument({
        shipmentId: shipment.id,
        type: doc.type,
        name: `${doc.label} - ${documentNumber}`,
        documentNumber,
        uploadedBy: user.id,
        uploadedByName: user.name,
        status: "verified",
      })
    }
  }

  const handleSubmit = () => {
    if (!user) return

    // Upload documents
    addDocumentFromNumber("customsDeclaration", formData.customsDeclarationNumber)
    addDocumentFromNumber("freeZonePermit", formData.freeZonePermitNumber)

    // Update shipment with customs details
    updateShipment(shipment.id, {
      customsDeclarationNumber: formData.customsDeclarationNumber,
      asycudaNumber: formData.asycudaNumber,
      customsOfficerName: formData.customsOfficerName,
      customsInspectionDate: formData.inspectionDate,
      dutyAssessment: formData.dutyAssessment,
      freeZonePermitNumber: formData.freeZonePermitNumber,
      freeZoneEntryDate: formData.freeZoneEntryDate,
    })

    onComplete()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customs & Free Zone Entry</CardTitle>
        <CardDescription>Enter customs clearance and Free Zone permit data</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>ASYCUDA Declaration Number</Label>
          <Input
            value={formData.asycudaNumber}
            onChange={(e) => setFormData({ ...formData, asycudaNumber: e.target.value })}
            placeholder="ASYCUDA-XXXX-XXXXXX"
          />
        </div>

        <div className="space-y-2">
          <Label>Customs Declaration Number</Label>
          <div className="flex gap-2">
            <Input
              value={formData.customsDeclarationNumber}
              onChange={(e) => setFormData({ ...formData, customsDeclarationNumber: e.target.value })}
              placeholder="CD-XXXX-XXXXXX"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addDocumentFromNumber("customsDeclaration", formData.customsDeclarationNumber)}
              disabled={!formData.customsDeclarationNumber.trim()}
              className="shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Customs Officer Name</Label>
            <Input
              value={formData.customsOfficerName}
              onChange={(e) => setFormData({ ...formData, customsOfficerName: e.target.value })}
              placeholder="Officer name"
            />
          </div>
          <div className="space-y-2">
            <Label>Inspection Date</Label>
            <Input
              type="date"
              value={formData.inspectionDate}
              onChange={(e) => setFormData({ ...formData, inspectionDate: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Duty Assessment</Label>
          <Input
            value={formData.dutyAssessment}
            onChange={(e) => setFormData({ ...formData, dutyAssessment: e.target.value })}
            placeholder="Enter duty amount or 'DUTY FREE'"
          />
        </div>

        <div className="space-y-2">
          <Label>Free Zone Permit Number</Label>
          <div className="flex gap-2">
            <Input
              value={formData.freeZonePermitNumber}
              onChange={(e) => setFormData({ ...formData, freeZonePermitNumber: e.target.value })}
              placeholder="FZP-XXXX-XXXXXX"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => addDocumentFromNumber("freeZonePermit", formData.freeZonePermitNumber)}
              disabled={!formData.freeZonePermitNumber.trim()}
              className="shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Free Zone Entry Date</Label>
          <Input
            type="datetime-local"
            value={formData.freeZoneEntryDate}
            onChange={(e) => setFormData({ ...formData, freeZoneEntryDate: e.target.value })}
          />
        </div>

        <Button onClick={handleSubmit} className="w-full">
          Submit Customs Data
        </Button>
      </CardContent>
    </Card>
  )
}

export function TransportationTemplate({ shipment, onComplete }: DataEntryTemplateProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    transportCompany: "",
    driverName: "",
    vehicleNumber: "",
    transitDocumentNumber: "",
    departureTime: "",
    arrivalTime: "",
  })

  const handleSubmit = () => {
    if (!user) return

    updateShipment(shipment.id, {
      transportCompany: formData.transportCompany,
      transportDriverName: formData.driverName,
      transportVehicleNumber: formData.vehicleNumber,
      transitDocumentNumber: formData.transitDocumentNumber,
      transportDepartureTime: formData.departureTime,
      transportArrivalTime: formData.arrivalTime,
    })

    onComplete()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transportation Data</CardTitle>
        <CardDescription>Enter transportation details from port to Free Zone</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Transport Company</Label>
          <Input
            value={formData.transportCompany}
            onChange={(e) => setFormData({ ...formData, transportCompany: e.target.value })}
            placeholder="Company name"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Driver Name</Label>
            <Input
              value={formData.driverName}
              onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
              placeholder="Driver name"
            />
          </div>
          <div className="space-y-2">
            <Label>Vehicle Number</Label>
            <Input
              value={formData.vehicleNumber}
              onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
              placeholder="TRUCK-XXXX"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Transit Document Number</Label>
          <Input
            value={formData.transitDocumentNumber}
            onChange={(e) => setFormData({ ...formData, transitDocumentNumber: e.target.value })}
            placeholder="TD-XXXX-XXXXXX"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Departure Time (from Port)</Label>
            <Input
              type="datetime-local"
              value={formData.departureTime}
              onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Arrival Time (at Free Zone)</Label>
            <Input
              type="datetime-local"
              value={formData.arrivalTime}
              onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
            />
          </div>
        </div>

        <Button onClick={handleSubmit} className="w-full">
          Submit Transportation Data
        </Button>
      </CardContent>
    </Card>
  )
}

export function FreeZoneTemplate({ shipment, onComplete }: DataEntryTemplateProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    registrationNumber: "",
    storageLocation: "",
    storageStartDate: "",
    inspectorName: "",
    processingType: "",
    exitDate: "",
    exitDocumentNumber: "",
  })

  const handleSubmit = () => {
    if (!user) return

    updateShipment(shipment.id, {
      fzRegistrationNumber: formData.registrationNumber,
      fzStorageLocation: formData.storageLocation,
      fzStorageStartDate: formData.storageStartDate,
      fzInspectorName: formData.inspectorName,
      fzProcessingType: formData.processingType,
      fzExitDate: formData.exitDate,
      fzExitDocumentNumber: formData.exitDocumentNumber,
    })

    onComplete()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Free Zone Authority Data</CardTitle>
        <CardDescription>Enter Free Zone registration and processing information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Free Zone Registration Number</Label>
          <Input
            value={formData.registrationNumber}
            onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
            placeholder="FZ-REG-XXXX-XXXXXX"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Storage Location</Label>
            <Input
              value={formData.storageLocation}
              onChange={(e) => setFormData({ ...formData, storageLocation: e.target.value })}
              placeholder="Warehouse A, Bay 12"
            />
          </div>
          <div className="space-y-2">
            <Label>Storage Start Date</Label>
            <Input
              type="date"
              value={formData.storageStartDate}
              onChange={(e) => setFormData({ ...formData, storageStartDate: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Inspector Name</Label>
          <Input
            value={formData.inspectorName}
            onChange={(e) => setFormData({ ...formData, inspectorName: e.target.value })}
            placeholder="FZ Inspector name"
          />
        </div>

        <div className="space-y-2">
          <Label>Processing Type</Label>
          <Select
            value={formData.processingType}
            onValueChange={(v) => setFormData({ ...formData, processingType: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select processing type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="temporary_storage">Temporary Storage Only</SelectItem>
              <SelectItem value="re_export">Re-export Processing</SelectItem>
              <SelectItem value="local_sale">Local Sale Processing</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Exit Date (if applicable)</Label>
            <Input
              type="date"
              value={formData.exitDate}
              onChange={(e) => setFormData({ ...formData, exitDate: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Exit Document Number</Label>
            <Input
              value={formData.exitDocumentNumber}
              onChange={(e) => setFormData({ ...formData, exitDocumentNumber: e.target.value })}
              placeholder="FZ-EXIT-XXXX-XXXXXX"
            />
          </div>
        </div>

        <Button onClick={handleSubmit} className="w-full">
          Submit Free Zone Data
        </Button>
      </CardContent>
    </Card>
  )
}
