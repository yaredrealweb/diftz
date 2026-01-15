"use client"

import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, Settings, User, Lock, Menu } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { lockScreen } from "@/lib/lock-screen"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { AppSidebar } from "@/components/app-sidebar"
import { NotificationsBell } from "@/components/notifications-bell"
import { LocationClock } from "@/components/location-clock"

export function AppNav() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = () => {
    signOut()
    router.push("/")
  }

  const handleProfileClick = () => {
    if (user?.role === "client") {
      router.push("/client/profile")
    } else if (user?.role === "manager") {
      router.push("/manager/profile")
    } else if (user?.role === "owner") {
      router.push("/owner/profile")
    } else {
      router.push(`/${user?.role}/profile`)
    }
  }

  const handleSettingsClick = () => {
    if (user?.role === "manager") {
      router.push("/manager/settings")
    } else if (user?.role === "owner") {
      router.push("/owner/settings")
    } else {
      router.push(`/${user?.role}/settings`)
    }
  }

  const handleLockScreen = () => {
    if (user) {
      lockScreen(user.id)
    } else {
      lockScreen()
    }
  }

  if (!user) return null

  const userInitials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  const showLockButton = user.role !== "client" && user.role !== "driver"

  return (
    <header className="border-b bg-background sticky top-0 z-40">
      <div className="flex h-14 md:h-16 items-center justify-between px-3 sm:px-4 md:px-6 gap-3">
        <div className="flex items-center gap-2 md:gap-3">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden h-9 w-9 sm:h-10 sm:w-10">
                <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <AppSidebar isMobile onNavigate={() => setMobileMenuOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="hidden md:flex items-center">
            <p className="text-lg font-bold text-primary">DIFTZ</p>
          </div>
        </div>

        <div className="flex-1 flex justify-center md:flex">
          <LocationClock />
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <NotificationsBell />

          {showLockButton && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLockScreen}
              title="Lock Screen"
              className="h-9 w-9 md:h-10 md:w-10"
            >
              <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5" />
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-1.5 sm:gap-2 h-9 md:h-10 px-2 md:px-4">
                <Avatar className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-[9px] sm:text-xs md:text-sm">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden lg:block text-left">
                  <p className="text-xs md:text-sm font-medium">{user.name}</p>
                  <p className="text-[9px] sm:text-xs text-muted-foreground">{user.email}</p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleProfileClick}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSettingsClick}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
