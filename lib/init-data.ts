"use client"

import { getAllShipments, createShipment } from "./shipments"
import { createDocument } from "./documents"
import { initializeDepartments } from "./departments"
import { initializeUsers } from "./auth"

export function initializeAppData() {
  if (typeof window === "undefined") return

  // Initialize base data
  initializeUsers()
  initializeDepartments()

  // Check if shipments already exist
  const existingShipments = getAllShipments()
  if (existingShipments.length > 0) return

  const sampleShipments = [
    {
      trackingNumber: "DIFTZ-00001234",
      clientId: "2",
      clientName: "John Client",
      clientCompany: "Acme Corp",
      origin: "Shanghai, China",
      destination: "Addis Ababa, Ethiopia",
      senderAddress: "123 Pudong Road, Shanghai, China",
      receiverAddress: "456 Bole Road, Addis Ababa, Ethiopia",
      receiverName: "Mohammed Ali",
      receiverPhone: "+251 91 123 4567",
      status: "pre_shipment_documentation" as const,
      shipmentType: "re_export" as const,
      paymentType: "prepaid" as const,
      packages: [],
      estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      notes: "Toyota Land Cruiser 2024 - White Color",
      courierFees: 4500,
      packageFees: 0,
      returnCourierFees: 0,
      returnPackageCost: 0,
      returnFeesResponsible: "sender" as const,
      createdBy: "4",
      vehicleDescription: "2024 Toyota Land Cruiser V8 - White",
    },
    {
      trackingNumber: "DIFTZ-00001235",
      clientId: "2",
      clientName: "John Client",
      clientCompany: "Acme Corp",
      origin: "Guangzhou, China",
      destination: "Nairobi, Kenya",
      senderAddress: "789 Industrial Zone, Guangzhou, China",
      receiverAddress: "321 Mombasa Road, Nairobi, Kenya",
      receiverName: "James Kamau",
      receiverPhone: "+254 712 345 678",
      status: "customs_declaration_fz" as const,
      shipmentType: "re_export" as const,
      paymentType: "prepaid" as const,
      packages: [],
      estimatedDelivery: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      notes: "Mercedes-Benz GLE 450 - Black",
      courierFees: 5200,
      packageFees: 0,
      returnCourierFees: 0,
      returnPackageCost: 0,
      returnFeesResponsible: "sender" as const,
      createdBy: "4",
      vehicleDescription: "2024 Mercedes-Benz GLE 450 - Black",
      customsDeclarationNumber: "ASYCUDA-2024-001234",
    },
    {
      trackingNumber: "DIFTZ-00001236",
      clientId: "2",
      clientName: "John Client",
      clientCompany: "Acme Corp",
      origin: "Beijing, China",
      destination: "Kigali, Rwanda",
      senderAddress: "555 Beijing Auto Port, Beijing, China",
      receiverAddress: "789 KG Ave, Kigali, Rwanda",
      receiverName: "Jean Pierre",
      receiverPhone: "+250 788 123 456",
      status: "vehicle_stored_duty_free" as const,
      shipmentType: "re_export" as const,
      paymentType: "prepaid" as const,
      packages: [],
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      notes: "BMW X5 - Blue Metallic - Ready for decision",
      courierFees: 4800,
      packageFees: 0,
      returnCourierFees: 0,
      returnPackageCost: 0,
      returnFeesResponsible: "sender" as const,
      createdBy: "4",
      vehicleDescription: "2024 BMW X5 xDrive40i - Blue Metallic",
      customsDeclarationNumber: "ASYCUDA-2024-001235",
      transitDocumentNumber: "TRANSIT-FZ-2024-456",
      freeZoneEntryDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      trackingNumber: "DIFTZ-00001237",
      clientId: "2",
      clientName: "John Client",
      clientCompany: "Acme Corp",
      origin: "Shenzhen, China",
      destination: "Kampala, Uganda",
      senderAddress: "999 Export District, Shenzhen, China",
      receiverAddress: "111 Industrial Area, Kampala, Uganda",
      receiverName: "Samuel Mukasa",
      receiverPhone: "+256 772 123 456",
      status: "shipping_to_destination" as const,
      shipmentType: "re_export" as const,
      paymentType: "prepaid" as const,
      packages: [],
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      notes: "Nissan Patrol - Silver - In transit",
      courierFees: 4600,
      packageFees: 0,
      returnCourierFees: 0,
      returnPackageCost: 0,
      returnFeesResponsible: "sender" as const,
      createdBy: "4",
      vehicleDescription: "2024 Nissan Patrol Platinum - Silver",
      customsDeclarationNumber: "ASYCUDA-2024-001236",
      transitDocumentNumber: "TRANSIT-FZ-2024-457",
      newBLNumber: "BL-REEXPORT-2024-789",
      exportDeclarationNumber: "EXPORT-DJ-2024-123",
      freeZoneEntryDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      assignedDriverId: "5",
      assignedDriverName: "Driver",
    },
    {
      trackingNumber: "DIFTZ-00001238",
      clientId: "2",
      clientName: "John Client",
      clientCompany: "Acme Corp",
      origin: "Tianjin, China",
      destination: "Dar es Salaam, Tanzania",
      senderAddress: "222 Port Road, Tianjin, China",
      receiverAddress: "888 Bagamoyo Road, Dar es Salaam, Tanzania",
      receiverName: "Hassan Mwangi",
      receiverPhone: "+255 713 456 789",
      status: "process_complete" as const,
      shipmentType: "re_export" as const,
      paymentType: "prepaid" as const,
      packages: [],
      estimatedDelivery: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      actualDelivery: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      notes: "Ford Ranger Raptor - Red - Successfully delivered",
      courierFees: 4300,
      packageFees: 0,
      returnCourierFees: 0,
      returnPackageCost: 0,
      returnFeesResponsible: "sender" as const,
      createdBy: "4",
      vehicleDescription: "2024 Ford Ranger Raptor - Red",
      customsDeclarationNumber: "ASYCUDA-2024-001237",
      transitDocumentNumber: "TRANSIT-FZ-2024-458",
      newBLNumber: "BL-REEXPORT-2024-790",
      exportDeclarationNumber: "EXPORT-DJ-2024-124",
      djiboutiCustomsExitConfirmation: "EXIT-CONFIRMED-2024-567",
      freeZoneEntryDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      freeZoneExitDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      assignedDriverId: "5",
      assignedDriverName: "Driver",
    },
  ]

  sampleShipments.forEach((shipment) => {
    const newShipment = createShipment(shipment)

    if (shipment.status === "pre_shipment_documentation") {
      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "bill_of_lading",
        name: `Bill of Lading - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 245600,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "commercial_invoice",
        name: `Commercial Invoice - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 189400,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "packing_list",
        name: `Packing List - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 156200,
        verified: false,
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "certificate_of_origin",
        name: `Certificate of Origin - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 198300,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      })
    }

    if (shipment.status === "customs_declaration_fz") {
      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "bill_of_lading",
        name: `Bill of Lading - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 267800,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "commercial_invoice",
        name: `Commercial Invoice - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 203400,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "customs_declaration",
        name: `Customs Declaration - ${shipment.customsDeclarationNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 298700,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        asycudaReferenceNumber: shipment.customsDeclarationNumber,
      })
    }

    if (shipment.status === "vehicle_stored_duty_free") {
      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "bill_of_lading",
        name: `Bill of Lading - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 234500,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "free_zone_permit",
        name: `Free Zone Entry Permit - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "3",
        url: "/placeholder-document.pdf",
        size: 178900,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "transit_document",
        name: `Transit Document - ${shipment.transitDocumentNumber}.pdf`,
        uploadedBy: "3",
        url: "/placeholder-document.pdf",
        size: 156700,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      })
    }

    if (shipment.status === "shipping_to_destination") {
      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "bill_of_lading",
        name: `Original BL - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 256900,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "bill_of_lading",
        name: `New BL - ${shipment.newBLNumber}.pdf`,
        uploadedBy: "3",
        url: "/placeholder-document.pdf",
        size: 243200,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "export_declaration",
        name: `Export Declaration - ${shipment.exportDeclarationNumber}.pdf`,
        uploadedBy: "3",
        url: "/placeholder-document.pdf",
        size: 187600,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      })
    }

    if (shipment.status === "process_complete") {
      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "bill_of_lading",
        name: `Bill of Lading - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 278900,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "commercial_invoice",
        name: `Commercial Invoice - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "4",
        url: "/placeholder-document.pdf",
        size: 198700,
        verified: true,
        verifiedBy: "1",
        verifiedAt: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000).toISOString(),
      })

      createDocument({
        shipmentId: shipment.trackingNumber,
        type: "delivery_note",
        name: `Delivery Confirmation - ${shipment.trackingNumber}.pdf`,
        uploadedBy: "5",
        url: "/placeholder-document.pdf",
        size: 145300,
        verified: true,
        verifiedBy: "1",
        verifiedAt: shipment.actualDelivery,
      })
    }
  })
}
