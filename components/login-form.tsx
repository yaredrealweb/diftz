"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { login } from "@/lib/auth"
import { useAuth } from "@/components/auth-provider"
import { useRouter } from "next/navigation"
import { Mail, Lock, ArrowRight, User, LogIn } from "lucide-react"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { setUser } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const user = await login(email, password)

    if (user) {
      setUser(user)
      const roleBasedPath = `/${user.role}`
      router.push(roleBasedPath)
    } else {
      setError("Invalid email or password")
      setLoading(false)
    }
  }

  const quickLogin = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword("password123")
    setError("")
  }

  return (
    <Card className="w-full bg-card/60 backdrop-blur-xl border border-border/50 shadow-2xl">
      <CardHeader className="space-y-2 pb-6">
        <CardTitle className="text-2xl font-bold text-foreground">Access Portal</CardTitle>
        <CardDescription className="text-muted-foreground">Sign in to your logistics dashboard</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-semibold text-foreground/80">
              Email Address
            </Label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                className="pl-9 h-11 text-sm bg-input/70 border-border/50 hover:border-border focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all duration-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-semibold text-foreground/80">
                Password
              </Label>
              <button type="button" className="text-xs text-primary hover:text-accent transition-colors duration-200">
                Forgot password?
              </button>
            </div>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-9 h-11 text-sm bg-input/70 border-border/50 hover:border-border focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all duration-200"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div className="bg-destructive/20 backdrop-blur-sm border border-destructive/40 text-destructive-foreground px-4 py-3 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-11 text-sm font-semibold bg-primary hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/40 transition-all duration-300 group rounded-lg active:scale-95"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin"></div>
                Signing in...
              </span>
            ) : (
              <>
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
                <ArrowRight className="ml-auto h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-border/50">
          <div className="flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs text-muted-foreground font-medium">Demo Accounts</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Manager", email: "manager@diftz.com" },
              { label: "Employee", email: "employee@diftz.com" },
              { label: "Client", email: "client@example.com" },
              { label: "Warehouse", email: "warehouse@diftz.com" },
              { label: "Driver", email: "driver@diftz.com" },
              { label: "Owner", email: "owner@diftz.com" },
            ].map((demo) => (
              <Button
                key={demo.email}
                type="button"
                variant="outline"
                size="sm"
                className="h-9 w-full text-xs font-medium bg-muted/40 backdrop-blur-sm border-border/50 hover:bg-primary/15 hover:border-primary/50 hover:text-primary transition-all duration-200"
                onClick={() => quickLogin(demo.email)}
              >
                {demo.label}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
