"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { User, Mail, Phone, Building, MapPin } from "lucide-react"

export default function ClientProfilePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "client")) {
      router.push("/")
    }
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const userInitials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  return (
    <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-3 sm:space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-balance">Profile</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">Manage your account information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Personal Information</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
            <Avatar className="h-16 w-16 md:h-20 md:w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg md:text-2xl">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm" className="text-xs md:text-sm bg-transparent">
              Change Photo
            </Button>
          </div>

          <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2 text-xs sm:text-sm">
                <User className="h-4 w-4 flex-shrink-0" />
                Full Name
              </Label>
              <Input id="name" defaultValue={user.name} className="text-sm" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2 text-xs sm:text-sm">
                <Mail className="h-4 w-4 flex-shrink-0" />
                Email
              </Label>
              <Input id="email" type="email" defaultValue={user.email} className="text-sm" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2 text-xs sm:text-sm">
                <Phone className="h-4 w-4 flex-shrink-0" />
                Phone
              </Label>
              <Input id="phone" defaultValue={user.phone || ""} className="text-sm" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company" className="flex items-center gap-2 text-xs sm:text-sm">
                <Building className="h-4 w-4 flex-shrink-0" />
                Company
              </Label>
              <Input id="company" defaultValue={user.company || ""} className="text-sm" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address" className="flex items-center gap-2 text-xs sm:text-sm">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              Address
            </Label>
            <Input id="address" placeholder="Enter your address" className="text-sm" />
          </div>

          <Button className="w-full sm:w-auto text-sm">Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Account Details</CardTitle>
          <CardDescription className="text-xs sm:text-sm">View your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4">
          <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">Account ID</p>
              <p className="font-medium text-sm">{user.id}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">Account Type</p>
              <p className="font-medium text-sm capitalize">{user.role}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">Member Since</p>
              <p className="font-medium text-sm">{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">Status</p>
              <p className="font-medium text-sm text-green-600">Active</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Security</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Manage your account security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          <Button variant="outline" className="w-full sm:w-auto text-sm bg-transparent">
            Change Password
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
