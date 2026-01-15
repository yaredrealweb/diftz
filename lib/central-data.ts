"use client"

export interface ExternalUpdate {
  id: string
  shipmentId: string
  actorId: string
  actorName: string
  actorRole: string
  updateType: "status" | "document" | "customs" | "port" | "shipping" | "payment"
  status: "pending" | "approved" | "rejected"
  data: Record<string, any>
  submittedAt: string
  reviewedBy?: string
  reviewedAt?: string
  notes?: string
}

export interface SystemMetrics {
  totalShipments: number
  activeShipments: number
  completedShipments: number
  totalRevenue: number
  averageProcessingTime: number
  customsClearanceTime: number
  customerSatisfaction: number
  employeePerformance: Record<string, number>
}

const EXTERNAL_UPDATES_KEY = "diftz_external_updates"
const SYSTEM_METRICS_KEY = "diftz_system_metrics"

export function createExternalUpdate(data: Omit<ExternalUpdate, "id" | "submittedAt" | "status">): ExternalUpdate {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const updates = getAllExternalUpdates()

  const newUpdate: ExternalUpdate = {
    ...data,
    id: `ext-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    status: "pending",
    submittedAt: new Date().toISOString(),
  }

  updates.push(newUpdate)
  localStorage.setItem(EXTERNAL_UPDATES_KEY, JSON.stringify(updates))

  return newUpdate
}

export function getAllExternalUpdates(): ExternalUpdate[] {
  if (typeof window === "undefined") return []

  const data = localStorage.getItem(EXTERNAL_UPDATES_KEY)
  return data ? JSON.parse(data) : []
}

export function getPendingExternalUpdates(): ExternalUpdate[] {
  return getAllExternalUpdates().filter((u) => u.status === "pending")
}

export function approveExternalUpdate(
  updateId: string,
  reviewerId: string,
  reviewerName: string,
): ExternalUpdate | null {
  if (typeof window === "undefined") return null

  const updates = getAllExternalUpdates()
  const index = updates.findIndex((u) => u.id === updateId)

  if (index === -1) return null

  updates[index] = {
    ...updates[index],
    status: "approved",
    reviewedBy: reviewerId,
    reviewedAt: new Date().toISOString(),
  }

  localStorage.setItem(EXTERNAL_UPDATES_KEY, JSON.stringify(updates))
  return updates[index]
}

export function rejectExternalUpdate(
  updateId: string,
  reviewerId: string,
  reviewerName: string,
  notes: string,
): ExternalUpdate | null {
  if (typeof window === "undefined") return null

  const updates = getAllExternalUpdates()
  const index = updates.findIndex((u) => u.id === updateId)

  if (index === -1) return null

  updates[index] = {
    ...updates[index],
    status: "rejected",
    reviewedBy: reviewerId,
    reviewedAt: new Date().toISOString(),
    notes,
  }

  localStorage.setItem(EXTERNAL_UPDATES_KEY, JSON.stringify(updates))
  return updates[index]
}

export function getExternalUpdatesByShipment(shipmentId: string): ExternalUpdate[] {
  return getAllExternalUpdates().filter((u) => u.shipmentId === shipmentId)
}

export function calculateSystemMetrics(): SystemMetrics {
  if (typeof window === "undefined") {
    return {
      totalShipments: 0,
      activeShipments: 0,
      completedShipments: 0,
      totalRevenue: 0,
      averageProcessingTime: 0,
      customsClearanceTime: 0,
      customerSatisfaction: 0,
      employeePerformance: {},
    }
  }

  const shipmentsData = localStorage.getItem("logistics_shipments")
  const shipments = shipmentsData ? JSON.parse(shipmentsData) : []

  const totalShipments = shipments.length
  const activeShipments = shipments.filter(
    (s: any) => s.status !== "process_complete" && s.status !== "cancelled",
  ).length
  const completedShipments = shipments.filter((s: any) => s.status === "process_complete").length
  const totalRevenue = shipments.reduce((sum: number, s: any) => sum + (s.courierFees || 0), 0)

  const completedWithDates = shipments.filter(
    (s: any) => s.status === "process_complete" && s.createdAt && s.actualDelivery,
  )
  const averageProcessingTime =
    completedWithDates.length > 0
      ? completedWithDates.reduce((sum: number, s: any) => {
          const start = new Date(s.createdAt).getTime()
          const end = new Date(s.actualDelivery).getTime()
          return sum + (end - start) / (1000 * 60 * 60 * 24) // days
        }, 0) / completedWithDates.length
      : 0

  return {
    totalShipments,
    activeShipments,
    completedShipments,
    totalRevenue,
    averageProcessingTime,
    customsClearanceTime: averageProcessingTime * 0.3, // Estimate 30% of total time
    customerSatisfaction: 94.5,
    employeePerformance: {},
  }
}

export function saveSystemMetrics(metrics: SystemMetrics): void {
  if (typeof window === "undefined") return
  localStorage.setItem(SYSTEM_METRICS_KEY, JSON.stringify(metrics))
}

export function getSystemMetrics(): SystemMetrics {
  if (typeof window === "undefined") return calculateSystemMetrics()

  const data = localStorage.getItem(SYSTEM_METRICS_KEY)
  return data ? JSON.parse(data) : calculateSystemMetrics()
}
