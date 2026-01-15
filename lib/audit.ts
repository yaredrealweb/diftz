export interface AuditLog {
  id: string
  timestamp: Date
  userId: string
  userName: string
  userRole: string
  action: string
  entityType: string
  entityId: string
  changes: Record<string, { old: any; new: any }>
  ipAddress?: string
  userAgent?: string
}

let auditLogs: AuditLog[] = []

export function createAuditLog(log: Omit<AuditLog, "id" | "timestamp">): AuditLog {
  const newLog: AuditLog = {
    ...log,
    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
  }
  auditLogs.push(newLog)
  return newLog
}

export function getAllAuditLogs(): AuditLog[] {
  return auditLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function getAuditLogsByUser(userId: string): AuditLog[] {
  return auditLogs.filter((log) => log.userId === userId).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function getAuditLogsByEntity(entityType: string, entityId: string): AuditLog[] {
  return auditLogs
    .filter((log) => log.entityType === entityType && log.entityId === entityId)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function getAuditLogsByDateRange(startDate: Date, endDate: Date): AuditLog[] {
  return auditLogs
    .filter((log) => log.timestamp >= startDate && log.timestamp <= endDate)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export function getAuditLogsByAction(action: string): AuditLog[] {
  return auditLogs.filter((log) => log.action === action).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

// Initialize with sample audit logs
auditLogs = [
  {
    id: "audit-1",
    timestamp: new Date(Date.now() - 3600000),
    userId: "admin-1",
    userName: "Admin User",
    userRole: "admin",
    action: "created",
    entityType: "shipment",
    entityId: "ship-1",
    changes: {
      status: { old: null, new: "pending" },
    },
  },
  {
    id: "audit-2",
    timestamp: new Date(Date.now() - 7200000),
    userId: "admin-1",
    userName: "Admin User",
    userRole: "admin",
    action: "updated",
    entityType: "shipment",
    entityId: "ship-1",
    changes: {
      status: { old: "pending", new: "approved" },
    },
  },
]
