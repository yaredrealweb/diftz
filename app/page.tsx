"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { LoginForm } from "@/components/login-form"
import { Lock } from "lucide-react"
import { isScreenLocked, unlockScreen, getLockedUserId } from "@/lib/lock-screen"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [showLockScreen, setShowLockScreen] = useState(false)
  const [showPinScreen, setShowPinScreen] = useState(false)
  const [pin, setPin] = useState("")
  const [currentTime, setCurrentTime] = useState(new Date())
  const { toast } = useToast()

  useEffect(() => {
    const locked = isScreenLocked()
    setShowLockScreen(locked)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!loading && user && !isScreenLocked()) {
      const roleBasedPath = `/${user.role}`
      router.push(roleBasedPath)
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-primary opacity-20"></div>
          </div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  const timeString = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
  const dateString = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })

  const handleUnlock = () => {
    setShowPinScreen(true)
  }

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin === "1234") {
      unlockScreen()
      setShowLockScreen(false)
      setShowPinScreen(false)
      const lockedUserId = getLockedUserId()
      if (lockedUserId && user) {
        const roleBasedPath = `/${user.role}`
        router.push(roleBasedPath)
      }
      toast({
        title: "Access Granted",
        description: "PIN verified successfully",
      })
    } else {
      toast({
        title: "Access Denied",
        description: "Incorrect PIN. Please try again.",
        variant: "destructive",
      })
      setPin("")
    }
  }

  const handlePinInput = (value: string) => {
    if (value.length <= 4 && /^\d*$/.test(value)) {
      setPin(value)
    }
  }

  if (showPinScreen) {
    return (
      <main id="main-content" className="min-h-screen bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950"></div>
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
          <div className="flex flex-col items-center gap-6 max-w-sm w-full">
            <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Lock className="w-7 h-7 text-slate-400" aria-hidden="true" />
            </div>
            <div className="text-center space-y-1">
              <h1 className="text-xl font-semibold text-slate-100">Enter PIN</h1>
              <p className="text-sm text-slate-500">Enter your 4-digit PIN to unlock</p>
            </div>
            <form onSubmit={handlePinSubmit} className="w-full space-y-4">
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => handlePinInput(e.target.value)}
                placeholder="••••"
                className="w-full h-14 text-center text-2xl tracking-[0.75em] bg-slate-900/50 border-slate-800 text-slate-100 placeholder:text-slate-700 focus:border-slate-700 focus:ring-1 focus:ring-slate-700"
                autoFocus
                aria-label="PIN input"
              />
              <Button
                type="submit"
                className="w-full h-11 bg-slate-100 hover:bg-white text-slate-900 font-medium transition-colors"
                disabled={pin.length !== 4}
              >
                Unlock
              </Button>
            </form>
            <Button
              variant="ghost"
              onClick={() => setShowPinScreen(false)}
              className="text-slate-500 hover:text-slate-300 hover:bg-slate-900/50 text-sm"
            >
              Back
            </Button>
            <p className="text-slate-600 text-xs mt-2">Demo PIN: 1234</p>
          </div>
        </div>
      </main>
    )
  }

  if (showLockScreen) {
    return (
      <main
        id="main-content"
        className="min-h-screen bg-slate-950 relative overflow-hidden cursor-pointer group"
        onClick={handleUnlock}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950"></div>
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
          <div className="flex flex-col items-center gap-8">
            <div className="w-20 h-20 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:border-slate-700 transition-colors">
              <Lock
                className="w-9 h-9 text-slate-400 group-hover:text-slate-300 transition-colors"
                aria-hidden="true"
              />
            </div>
            <div className="text-center space-y-6">
              <div>
                <h1 className="text-2xl font-semibold text-slate-100 mb-1">DIFTZ</h1>
                <p className="text-sm text-slate-500 uppercase tracking-wider">Logistics</p>
              </div>
              <div className="space-y-1">
                <div
                  className="text-6xl md:text-7xl font-light text-slate-100 tabular-nums tracking-tight"
                  aria-live="polite"
                >
                  {timeString}
                </div>
                <div className="text-lg text-slate-400 font-light">{dateString}</div>
              </div>
            </div>
            <div className="mt-8 flex flex-col items-center gap-3 opacity-60 group-hover:opacity-100 transition-opacity">
              <div className="w-1 h-8 rounded-full bg-gradient-to-b from-slate-600 to-transparent animate-pulse"></div>
              <p className="text-slate-500 text-sm">Click to unlock</p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main id="main-content" className="min-h-screen bg-background relative overflow-hidden animate-fade-in">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/10 animate-gradient"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(100,200,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(100,200,255,0.03)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]"></div>
      </div>
      <div className="relative z-10 flex items-center justify-center min-h-screen p-3 sm:p-4">
        <div className="w-full max-w-sm animate-slide-in">
          <div className="flex items-center gap-2 justify-center mb-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
              DIFTZ
            </h1>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
