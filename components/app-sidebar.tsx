"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import {
  LayoutDashboard,
  Package,
  Users,
  FileText,
  Truck,
  Warehouse,
  ClipboardList,
  Map,
  BarChart3,
  PackageCheck,
  PackagePlus,
  ChevronLeft,
  ChevronRight,
  Shield,
  Activity,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

const navigationConfig = {
  manager: [
    {
      title: "Dashboard",
      href: "/manager",
      icon: LayoutDashboard,
    },
    {
      title: "Shipments",
      href: "/manager/shipments",
      icon: Package,
    },
    {
      title: "Clients",
      href: "/manager/clients",
      icon: Users,
    },
    {
      title: "Drivers",
      href: "/manager/drivers",
      icon: Truck,
    },
    {
      title: "Documents",
      href: "/manager/documents",
      icon: FileText,
    },
    {
      title: "Users",
      href: "/manager/users",
      icon: Shield,
    },
    {
      title: "Reports",
      href: "/manager/reports",
      icon: BarChart3,
    },
  ],
  client: [
    {
      title: "My Shipments",
      href: "/client",
      icon: Package,
    },
    {
      title: "New Shipment",
      href: "/client/new",
      icon: PackagePlus,
    },
    {
      title: "Track Order",
      href: "/client/track",
      icon: Map,
    },
    {
      title: "Documents",
      href: "/client/documents",
      icon: FileText,
    },
  ],
  warehouse: [
    {
      title: "Dashboard",
      href: "/warehouse",
      icon: LayoutDashboard,
    },
    {
      title: "Shipments",
      href: "/warehouse/shipments",
      icon: Package,
    },
    {
      title: "Inventory",
      href: "/warehouse/inventory",
      icon: Warehouse,
    },
    {
      title: "Documents",
      href: "/warehouse/documents",
      icon: FileText,
    },
    {
      title: "Reports",
      href: "/warehouse/reports",
      icon: ClipboardList,
    },
  ],
  driver: [
    {
      title: "Dashboard",
      href: "/driver",
      icon: LayoutDashboard,
    },
    {
      title: "Active Deliveries",
      href: "/driver/active",
      icon: Truck,
    },
    {
      title: "Completed",
      href: "/driver/completed",
      icon: PackageCheck,
    },
  ],
  owner: [
    {
      title: "Dashboard",
      href: "/owner",
      icon: LayoutDashboard,
    },
    {
      title: "All Shipments",
      href: "/owner/shipments",
      icon: Package,
    },
    {
      title: "System Users",
      href: "/owner/users",
      icon: Users,
    },
    {
      title: "Documents",
      href: "/owner/documents",
      icon: FileText,
    },
    {
      title: "Audit Logs",
      href: "/owner/audit",
      icon: Activity,
    },
    {
      title: "Analytics",
      href: "/owner/analytics",
      icon: BarChart3,
    },
    {
      title: "System Health",
      href: "/owner/health",
      icon: Shield,
    },
    {
      title: "Reports",
      href: "/owner/reports",
      icon: ClipboardList,
    },
  ],
  employee: [
    {
      title: "Dashboard",
      href: "/employee",
      icon: LayoutDashboard,
    },
    {
      title: "Order Management",
      href: "/employee/orders",
      icon: PackageCheck,
    },
    {
      title: "All Shipments",
      href: "/employee/shipments",
      icon: Package,
    },
    {
      title: "Data Entry",
      href: "/employee/data-entry",
      icon: FileText,
    },
    {
      title: "Documents",
      href: "/employee/documents",
      icon: ClipboardList,
    },
  ],
}

interface SidebarContentProps {
  collapsed: boolean
  onToggle?: () => void
  isMobile?: boolean
  onNavigate?: () => void
}

function SidebarContent({ collapsed, onToggle, isMobile = false, onNavigate }: SidebarContentProps) {
  const { user } = useAuth()
  const pathname = usePathname()

  if (!user) return null

  const navItems = navigationConfig[user.role as keyof typeof navigationConfig] || []

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <ScrollArea className="flex-1 px-2 sm:px-3 py-3 sm:py-4">
        <nav className="space-y-1 sm:space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== `/${user.role}` && pathname.startsWith(item.href))
            const isDashboardActive = item.href === `/${user.role}` ? pathname === `/${user.role}` : isActive
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "instant" })
                  onNavigate?.()
                }}
              >
                <Button
                  variant={isDashboardActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full relative z-0 text-xs sm:text-sm",
                    collapsed && !isMobile ? "justify-center px-2" : "justify-start",
                    isDashboardActive &&
                      "bg-blue-100 text-blue-900 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-100 dark:hover:bg-blue-900/50",
                    !isDashboardActive && "hover:bg-blue-50 dark:hover:bg-blue-950/50",
                  )}
                  title={collapsed && !isMobile ? item.title : undefined}
                >
                  <item.icon
                    className={cn("h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0", !collapsed || isMobile ? "mr-2 sm:mr-3" : "")}
                  />
                  {(!collapsed || isMobile) && <span className="text-left">{item.title}</span>}
                </Button>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      {!isMobile && (
        <div className="border-t border-sidebar-border p-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="w-full"
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      )}
    </div>
  )
}

interface AppSidebarProps {
  isMobile?: boolean
  onNavigate?: () => void
}

export function AppSidebar({ isMobile = false, onNavigate }: AppSidebarProps = {}) {
  const [collapsed, setCollapsed] = React.useState(false)

  if (isMobile) {
    return (
      <div className="h-full bg-sidebar">
        <SidebarContent collapsed={false} isMobile={true} onNavigate={onNavigate} />
      </div>
    )
  }

  return (
    <aside
      className={cn(
        "hidden md:flex md:flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-4rem)] sticky top-14 lg:top-16 z-40",
        collapsed ? "md:w-16" : "md:w-64",
      )}
    >
      <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} onNavigate={onNavigate} />
    </aside>
  )
}
