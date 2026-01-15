"use client"

export type DocumentType =
  | "commercial_invoice"
  | "packing_list"
  | "bill_of_lading"
  | "certificate_of_origin"
  | "customs_declaration"
  | "free_zone_permit"
  | "transit_document"
  | "export_declaration"
  | "vehicle_inspection"
  | "delivery_note"
  | "other"

export interface Document {
  id: string
  shipmentId: string
  type: DocumentType
  name: string
  uploadedBy: string
  uploadedAt: string
  url: string
  size: number
  verified: boolean
  verifiedBy?: string
  verifiedAt?: string
  asycudaReferenceNumber?: string
  customsReleaseDate?: string
}

const DOCUMENTS_KEY = "logistics_documents"

export function getAllDocuments(): Document[] {
  if (typeof window === "undefined") return []

  const data = localStorage.getItem(DOCUMENTS_KEY)
  return data ? JSON.parse(data) : []
}

export function getDocumentsByShipmentId(shipmentId: string): Document[] {
  const documents = getAllDocuments()
  return documents.filter((d) => d.shipmentId === shipmentId)
}

export function hasRequiredDocumentsForFreeZone(shipmentId: string): boolean {
  const documents = getDocumentsByShipmentId(shipmentId)
  const requiredTypes: DocumentType[] = ["bill_of_lading", "commercial_invoice", "packing_list", "customs_declaration"]

  return requiredTypes.every((type) => documents.some((doc) => doc.type === type && doc.verified))
}

export function createDocument(data: Omit<Document, "id" | "uploadedAt">): Document {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const documents = getAllDocuments()

  const newDoc: Document = {
    ...data,
    id: Date.now().toString(),
    uploadedAt: new Date().toISOString(),
  }

  documents.push(newDoc)
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(documents))

  return newDoc
}

export function verifyDocument(id: string, verifiedBy: string): Document | null {
  if (typeof window === "undefined") return null

  const documents = getAllDocuments()
  const index = documents.findIndex((d) => d.id === id)

  if (index === -1) return null

  documents[index] = {
    ...documents[index],
    verified: true,
    verifiedBy,
    verifiedAt: new Date().toISOString(),
  }

  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(documents))

  return documents[index]
}

export function uploadDocument(data: {
  shipmentId: string
  type: DocumentType
  name: string
  documentNumber?: string
  uploadedBy: string
  uploadedByName: string
  status?: "pending" | "verified" | "rejected"
}): Document {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const documents = getAllDocuments()

  const newDoc: Document = {
    id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    shipmentId: data.shipmentId,
    type: data.type,
    name: data.name,
    uploadedBy: data.uploadedBy,
    uploadedAt: new Date().toISOString(),
    url: data.documentNumber || `document-${Date.now()}`,
    size: 0,
    verified: data.status === "verified",
    verifiedBy: data.status === "verified" ? data.uploadedBy : undefined,
    verifiedAt: data.status === "verified" ? new Date().toISOString() : undefined,
  }

  documents.push(newDoc)
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(documents))

  return newDoc
}

export function getDocumentTypeLabel(type: DocumentType): string {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}
