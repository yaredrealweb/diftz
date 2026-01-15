"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

interface LocationData {
  city: string
  country: string
  timezone: string
}

export function LocationClock() {
  const [time, setTime] = useState<string>("")
  const [location, setLocation] = useState<LocationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/")
        const data = await response.json()

        setLocation({
          city: data.city || "Unknown City",
          country: data.country_name || "Unknown Country",
          timezone: data.timezone || "UTC",
        })
        setError(false)
      } catch (err) {
        setLocation({
          city: "Your Location",
          country: "Earth",
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        })
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchLocation()
  }, [])

  useEffect(() => {
    if (!location) return

    const updateTime = () => {
      const now = new Date()
      const timeString = now.toLocaleString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
        timeZone: location.timezone,
      })
      setTime(timeString)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)

    return () => clearInterval(interval)
  }, [location])

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border/50 animate-pulse">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-semibold text-foreground w-12 h-4 bg-muted rounded" />
          <p className="text-xs text-muted-foreground w-20 h-3 bg-muted rounded" />
        </div>
      </div>
    )
  }

  if (!location) {
    return null
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border/50 transition-colors hover:bg-muted/70">
      <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      <div className="flex flex-col gap-0.5 min-w-0">
        <p className="text-sm font-semibold text-foreground tabular-nums">{time}</p>
        <p className="text-xs text-muted-foreground truncate">
          {location.city}, {location.country}
        </p>
      </div>
    </div>
  )
}
