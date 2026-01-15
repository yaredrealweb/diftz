"use client"

export type ShipmentStatus =
  | "pre_shipment_documentation"
  | "arrived_djibouti_port"
  | "customs_declaration_fz"
  | "transport_to_fz"
  | "arrived_fz_registered"
  | "temporary_storage"
  | "vehicle_stored_duty_free"
  | "re_export"
  | "new_bl_prepared"
  | "customs_clearance_exit_fz"
  | "shipping_to_destination"
  | "djibouti_customs_confirms_exit"
  | "local_sale"
  | "full_customs_clearance"
  | "car_enters_domestic"
  | "process_complete"
  | "cancelled"
  | "postponed"

export type ShipmentType = "re_export" | "local_sale"

export type PaymentType = "prepaid" | "postpaid"

export type ReturnFeesResponsible = "sender" | "receiver"

export interface Package {
  id: string
  trackingNumber: string
  description: string
  weight: number
  dimensions: string
  status: ShipmentStatus
  scannedAt?: string
  location?: string
}

export interface Shipment {
  id: string
  trackingNumber: string
  clientId: string
  clientName: string
  clientCompany: string
  origin: string
  destination: string
  senderAddress: string
  receiverAddress: string
  receiverName: string
  receiverPhone: string
  status: ShipmentStatus
  shipmentType: ShipmentType
  paymentType: PaymentType
  packages: Package[]
  estimatedDelivery: string
  actualDelivery?: string
  createdAt: string
  updatedAt: string
  notes?: string
  courierFees: number
  packageFees: number
  returnCourierFees: number
  returnPackageCost: number
  returnFeesResponsible: ReturnFeesResponsible
  collectedAmount?: number
  assignedDriverId?: string
  assignedDriverName?: string
  approvedBy?: string
  approvedAt?: string
  createdBy: string
  statusHistory: StatusHistoryEntry[]
  customsDeclarationNumber?: string
  transitDocumentNumber?: string
  freeZoneEntryDate?: string
  freeZoneExitDate?: string
  storageDecision?: "temporary_storage" | "further_processing"
  exitDecision?: "re_export" | "local_sale"
  newBLNumber?: string
  exportDeclarationNumber?: string
  customsClearanceNumber?: string
  djiboutiCustomsExitConfirmation?: string
  vehicleDescription?: string
}

export interface StatusHistoryEntry {
  status: ShipmentStatus
  timestamp: string
  userId: string
  userName: string
  notes?: string
}

const SHIPMENTS_KEY = "logistics_shipments"

export function getAllShipments(): Shipment[] {
  if (typeof window === "undefined") return []

  const data = localStorage.getItem(SHIPMENTS_KEY)
  return data ? JSON.parse(data) : []
}

export function getShipmentById(id: string): Shipment | null {
  const shipments = getAllShipments()
  return shipments.find((s) => s.id === id) || null
}

export function getShipmentsByClientId(clientId: string): Shipment[] {
  const shipments = getAllShipments()
  return shipments.filter((s) => s.clientId === clientId)
}

export function createShipment(data: Omit<Shipment, "id" | "createdAt" | "updatedAt" | "statusHistory">): Shipment {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const shipments = getAllShipments()

  const newShipment: Shipment = {
    ...data,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    statusHistory: [
      {
        status: data.status,
        timestamp: new Date().toISOString(),
        userId: data.createdBy,
        userName: "System",
      },
    ],
  }

  shipments.push(newShipment)
  localStorage.setItem(SHIPMENTS_KEY, JSON.stringify(shipments))

  return newShipment
}

export function updateShipment(
  id: string,
  updates: Partial<Shipment>,
  userId: string,
  userName: string,
): Shipment | null {
  if (typeof window === "undefined") return null

  const shipments = getAllShipments()
  const index = shipments.findIndex((s) => s.id === id)

  if (index === -1) return null

  const statusChanged = updates.status && updates.status !== shipments[index].status

  const updatedShipment = {
    ...shipments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  if (statusChanged) {
    updatedShipment.statusHistory = [
      ...updatedShipment.statusHistory,
      {
        status: updates.status!,
        timestamp: new Date().toISOString(),
        userId,
        userName,
        notes: updates.notes,
      },
    ]
  }

  shipments[index] = updatedShipment
  localStorage.setItem(SHIPMENTS_KEY, JSON.stringify(shipments))

  return shipments[index]
}

export function approveShipment(shipmentId: string, userId: string, userName: string): Shipment | null {
  return updateShipment(
    shipmentId,
    {
      status: "arrived_djibouti_port",
      approvedBy: userId,
      approvedAt: new Date().toISOString(),
    },
    userId,
    userName,
  )
}

export function assignDriver(
  shipmentId: string,
  driverId: string,
  driverName: string,
  userId: string,
  userName: string,
): Shipment | null {
  return updateShipment(
    shipmentId,
    {
      assignedDriverId: driverId,
      assignedDriverName: driverName,
      status: "transport_to_fz",
    },
    userId,
    userName,
  )
}

export function confirmDriverReceipt(
  shipmentId: string,
  userId: string,
  userName: string,
  collectedAmount?: number,
): Shipment | null {
  return updateShipment(
    shipmentId,
    {
      status: "arrived_fz_registered",
      collectedAmount,
    },
    userId,
    userName,
  )
}

export function postponeShipment(
  shipmentId: string,
  userId: string,
  userName: string,
  reason: string,
): Shipment | null {
  return updateShipment(
    shipmentId,
    {
      status: "postponed",
      notes: reason,
    },
    userId,
    userName,
  )
}

export function getShipmentsByDriver(driverId: string): Shipment[] {
  const shipments = getAllShipments()
  return shipments.filter((s) => s.assignedDriverId === driverId)
}

export function getStatusColor(status: ShipmentStatus): string {
  switch (status) {
    case "pre_shipment_documentation":
      return "bg-blue-500"
    case "arrived_djibouti_port":
      return "bg-cyan-500"
    case "customs_declaration_fz":
      return "bg-orange-500"
    case "transport_to_fz":
      return "bg-indigo-500"
    case "arrived_fz_registered":
      return "bg-purple-500"
    case "temporary_storage":
      return "bg-violet-500"
    case "vehicle_stored_duty_free":
      return "bg-purple-600"
    case "re_export":
      return "bg-blue-600"
    case "new_bl_prepared":
      return "bg-teal-500"
    case "customs_clearance_exit_fz":
      return "bg-orange-600"
    case "shipping_to_destination":
      return "bg-cyan-600"
    case "djibouti_customs_confirms_exit":
      return "bg-green-500"
    case "local_sale":
      return "bg-amber-500"
    case "full_customs_clearance":
      return "bg-orange-700"
    case "car_enters_domestic":
      return "bg-emerald-500"
    case "process_complete":
      return "bg-emerald-600"
    case "postponed":
      return "bg-yellow-500"
    case "cancelled":
      return "bg-red-500"
    default:
      return "bg-gray-500"
  }
}

export function getStatusLabel(status: ShipmentStatus): string {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export function calculateTotalFees(shipment: Shipment): number {
  let total = shipment.courierFees

  if (shipment.paymentType === "postpaid") {
    total += shipment.packageFees
  }

  return total
}

export function searchShipments(query: string): Shipment[] {
  const shipments = getAllShipments()
  const lowerQuery = query.toLowerCase()

  return shipments.filter(
    (s) =>
      s.trackingNumber.toLowerCase().includes(lowerQuery) ||
      s.clientName.toLowerCase().includes(lowerQuery) ||
      s.clientCompany.toLowerCase().includes(lowerQuery),
  )
}

export function getShipmentByTracking(trackingNumber: string): Shipment | null {
  const shipments = getAllShipments()
  return shipments.find((s) => s.trackingNumber === trackingNumber) || null
}

export function getNextStatuses(currentStatus: ShipmentStatus, shipmentType?: ShipmentType): ShipmentStatus[] {
  const workflow: Record<ShipmentStatus, ShipmentStatus[]> = {
    pre_shipment_documentation: ["arrived_djibouti_port"],
    arrived_djibouti_port: ["customs_declaration_fz"],
    customs_declaration_fz: ["transport_to_fz"],
    transport_to_fz: ["arrived_fz_registered"],
    arrived_fz_registered: ["temporary_storage"],
    temporary_storage: ["vehicle_stored_duty_free"],
    vehicle_stored_duty_free: ["re_export", "local_sale"],
    re_export: ["new_bl_prepared"],
    new_bl_prepared: ["customs_clearance_exit_fz"],
    customs_clearance_exit_fz: ["shipping_to_destination"],
    shipping_to_destination: ["djibouti_customs_confirms_exit"],
    djibouti_customs_confirms_exit: ["process_complete"],
    local_sale: ["full_customs_clearance"],
    full_customs_clearance: ["car_enters_domestic"],
    car_enters_domestic: ["process_complete"],
    process_complete: [],
    cancelled: [],
    postponed: ["pre_shipment_documentation", "arrived_djibouti_port"],
  }

  return workflow[currentStatus] || []
}
