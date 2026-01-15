"use client"

export type UserRole = "admin" | "client" | "warehouse" | "employee" | "driver" | "manager" | "owner"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  company?: string
  phone?: string
  department?: string
  createdAt: string
  isActive?: boolean
}

const USERS_KEY = "logistics_users"
const CURRENT_USER_KEY = "logistics_current_user"

// Mock users for demo
const DEFAULT_USERS: User[] = [
  {
    id: "1",
    email: "admin@diftz.com",
    name: "Admin User",
    role: "admin",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
  {
    id: "2",
    email: "client@example.com",
    name: "John Client",
    role: "client",
    company: "Acme Corp",
    phone: "+253 77 123 456",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
  {
    id: "3",
    email: "warehouse@diftz.com",
    name: "Warehouse Staff",
    role: "warehouse",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
  {
    id: "4",
    email: "employee@diftz.com",
    name: "Operations Employee",
    role: "employee",
    department: "operations",
    phone: "+253 77 123 457",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
  {
    id: "5",
    email: "driver@diftz.com",
    name: "Driver",
    role: "driver",
    department: "logistics",
    phone: "+253 77 123 458",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
  {
    id: "6",
    email: "manager@diftz.com",
    name: "Manager Ahmed",
    role: "manager",
    department: "operations",
    phone: "+253 77 123 459",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
  {
    id: "7",
    email: "owner@diftz.com",
    name: "Business Owner",
    role: "owner",
    phone: "+253 77 123 460",
    createdAt: new Date().toISOString(),
    isActive: true,
  },
]

export function initializeUsers() {
  if (typeof window === "undefined") return

  const existing = localStorage.getItem(USERS_KEY)
  if (!existing) {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS))
  }
}

export function login(email: string, password: string): User | null {
  if (typeof window === "undefined") return null

  initializeUsers()
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]") as User[]
  const user = users.find((u) => u.email === email)

  if (user && password === "password123") {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    return user
  }

  return null
}

export function logout() {
  if (typeof window === "undefined") return
  localStorage.removeItem(CURRENT_USER_KEY)
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null

  const user = localStorage.getItem(CURRENT_USER_KEY)
  return user ? JSON.parse(user) : null
}

export function registerClient(data: {
  email: string
  name: string
  company: string
  phone: string
}): User {
  if (typeof window === "undefined") throw new Error("Client-side only")

  initializeUsers()
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]") as User[]

  const newUser: User = {
    id: Date.now().toString(),
    email: data.email,
    name: data.name,
    company: data.company,
    phone: data.phone,
    role: "client",
    createdAt: new Date().toISOString(),
    isActive: true,
  }

  users.push(newUser)
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

  return newUser
}

export function getAllUsers(): User[] {
  if (typeof window === "undefined") return []

  initializeUsers()
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]")
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  if (typeof window === "undefined") return null

  const users = getAllUsers()
  const index = users.findIndex((u) => u.id === id)

  if (index === -1) return null

  users[index] = { ...users[index], ...updates }
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

  return users[index]
}

export function createEmployee(data: {
  email: string
  name: string
  role: UserRole
  department?: string
  phone?: string
}): User {
  if (typeof window === "undefined") throw new Error("Client-side only")

  initializeUsers()
  const users = getAllUsers()

  const newUser: User = {
    id: Date.now().toString(),
    email: data.email,
    name: data.name,
    role: data.role,
    department: data.department,
    phone: data.phone,
    createdAt: new Date().toISOString(),
    isActive: true,
  }

  users.push(newUser)
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

  return newUser
}

export function getUsersByRole(role: UserRole): User[] {
  const users = getAllUsers()
  return users.filter((u) => u.role === role && u.isActive)
}

export function getUsersByDepartment(department: string): User[] {
  const users = getAllUsers()
  return users.filter((u) => u.department === department && u.isActive)
}
