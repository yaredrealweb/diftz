"use client"

export interface Department {
  id: string
  name: string
  description: string
  receiveNewOrders: boolean
  receiveApprovedOrders: boolean
  createdAt: string
}

const DEPARTMENTS_KEY = "logistics_departments"

const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: "1",
    name: "Operations",
    description: "Handles order approvals and assignments",
    receiveNewOrders: true,
    receiveApprovedOrders: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Logistics",
    description: "Manages drivers and deliveries",
    receiveNewOrders: false,
    receiveApprovedOrders: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Warehouse",
    description: "Manages storage and inventory",
    receiveNewOrders: false,
    receiveApprovedOrders: false,
    createdAt: new Date().toISOString(),
  },
]

export function initializeDepartments() {
  if (typeof window === "undefined") return

  const existing = localStorage.getItem(DEPARTMENTS_KEY)
  if (!existing) {
    localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(DEFAULT_DEPARTMENTS))
  }
}

export function getAllDepartments(): Department[] {
  if (typeof window === "undefined") return []

  initializeDepartments()
  return JSON.parse(localStorage.getItem(DEPARTMENTS_KEY) || "[]")
}

export function getDepartmentById(id: string): Department | null {
  const departments = getAllDepartments()
  return departments.find((d) => d.id === id) || null
}

export function getDepartmentsForNewOrders(): Department[] {
  const departments = getAllDepartments()
  return departments.filter((d) => d.receiveNewOrders)
}

export function getDepartmentsForApprovedOrders(): Department[] {
  const departments = getAllDepartments()
  return departments.filter((d) => d.receiveApprovedOrders)
}

export function createDepartment(data: Omit<Department, "id" | "createdAt">): Department {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const departments = getAllDepartments()

  const newDepartment: Department = {
    ...data,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }

  departments.push(newDepartment)
  localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(departments))

  return newDepartment
}

export function updateDepartment(id: string, updates: Partial<Department>): Department | null {
  if (typeof window === "undefined") return null

  const departments = getAllDepartments()
  const index = departments.findIndex((d) => d.id === id)

  if (index === -1) return null

  departments[index] = { ...departments[index], ...updates }
  localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(departments))

  return departments[index]
}
