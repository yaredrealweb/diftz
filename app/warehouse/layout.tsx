"use client"

import type React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppNav } from "@/components/app-nav"
import { useEffect } from "react"

export default function WarehouseLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <div className="flex">
        <AppSidebar />
        <main className="flex-1 overflow-x-hidden w-full">{children}</main>
      </div>
    </div>
  )
}
