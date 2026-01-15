"use client"

import { Suspense, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Download, Eye, CheckCircle, Clock, AlertCircle, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

const mockOrders = [
  {
    id: "ORD-2024-001",
    customerName: "Acme Corp",
    orderDate: "2024-01-15",
    deliveryDate: "2024-01-20",
    status: "completed",
    items: 5,
    total: "$2,450.00",
    priority: "high",
  },
  {
    id: "ORD-2024-002",
    customerName: "TechStart Inc",
    orderDate: "2024-01-18",
    deliveryDate: "2024-01-22",
    status: "in-progress",
    items: 3,
    total: "$1,890.00",
    priority: "normal",
  },
  {
    id: "ORD-2024-003",
    customerName: "Global Solutions",
    orderDate: "2024-01-19",
    deliveryDate: "2024-01-25",
    status: "pending",
    items: 8,
    total: "$4,120.00",
    priority: "high",
  },
  {
    id: "ORD-2024-004",
    customerName: "Enterprise Plus",
    orderDate: "2024-01-20",
    deliveryDate: "2024-01-26",
    status: "completed",
    items: 2,
    total: "$890.50",
    priority: "normal",
  },
  {
    id: "ORD-2024-005",
    customerName: "Digital Innovations",
    orderDate: "2024-01-21",
    deliveryDate: "2024-01-27",
    status: "in-progress",
    items: 6,
    total: "$3,250.00",
    priority: "urgent",
  },
]

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed":
      return "bg-green-50 text-green-700 border-green-200"
    case "in-progress":
      return "bg-blue-50 text-blue-700 border-blue-200"
    case "pending":
      return "bg-yellow-50 text-yellow-700 border-yellow-200"
    default:
      return "bg-gray-50 text-gray-700 border-gray-200"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
      return <CheckCircle className="h-4 w-4" />
    case "in-progress":
      return <Clock className="h-4 w-4" />
    case "pending":
      return <AlertCircle className="h-4 w-4" />
    default:
      return null
  }
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "urgent":
      return "bg-red-100 text-red-800"
    case "high":
      return "bg-orange-100 text-orange-800"
    case "normal":
      return "bg-gray-100 text-gray-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

function OrderManagementContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)

  const filteredOrders = mockOrders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: mockOrders.length,
    completed: mockOrders.filter((o) => o.status === "completed").length,
    inProgress: mockOrders.filter((o) => o.status === "in-progress").length,
    pending: mockOrders.filter((o) => o.status === "pending").length,
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Order Management</h1>
        <p className="text-gray-500">operations Department • Order Management & Workflow Control</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Orders</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <div className="rounded-lg bg-green-50 p-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="rounded-lg bg-yellow-50 p-3">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3 flex-1 md:flex-row md:items-center">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search orders..."
              className="pl-10 border-gray-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-40 border-gray-200">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 w-full md:w-auto">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Orders Table */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="border-b border-gray-200 px-6 py-4">
          <CardTitle className="text-lg">Orders</CardTitle>
          <CardDescription>{filteredOrders.length} orders</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow className="border-gray-200">
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Order ID</TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Customer</TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Items</TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Total</TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Priority</TableHead>
                  <TableHead className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</TableHead>
                  <TableHead className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <TableRow
                      key={order.id}
                      className="border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedOrder(order.id)}
                    >
                      <TableCell className="px-6 py-4">
                        <span className="font-semibold text-gray-900">{order.id}</span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-gray-700">{order.customerName}</TableCell>
                      <TableCell className="px-6 py-4 text-gray-700">{order.items}</TableCell>
                      <TableCell className="px-6 py-4 font-semibold text-gray-900">{order.total}</TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge className={cn("font-medium", getPriorityColor(order.priority))}>
                          {order.priority.charAt(0).toUpperCase() + order.priority.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div
                          className={cn(
                            "flex items-center gap-2 w-fit px-3 py-1 rounded-full border",
                            getStatusColor(order.status),
                          )}
                        >
                          {getStatusIcon(order.status)}
                          <span className="text-sm font-medium capitalize">{order.status.replace("-", " ")}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      No orders found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Order Details Panel */}
      {selectedOrder && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Order Details</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-6 py-4">
            {mockOrders.find((o) => o.id === selectedOrder) && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Order Information</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <span className="font-medium text-gray-900">Order ID:</span>{" "}
                        {mockOrders.find((o) => o.id === selectedOrder)?.id}
                      </p>
                      <p>
                        <span className="font-medium text-gray-900">Customer:</span>{" "}
                        {mockOrders.find((o) => o.id === selectedOrder)?.customerName}
                      </p>
                      <p>
                        <span className="font-medium text-gray-900">Order Date:</span>{" "}
                        {mockOrders.find((o) => o.id === selectedOrder)?.orderDate}
                      </p>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Delivery Information</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <span className="font-medium text-gray-900">Expected Date:</span>{" "}
                        {mockOrders.find((o) => o.id === selectedOrder)?.deliveryDate}
                      </p>
                      <p>
                        <span className="font-medium text-gray-900">Total Amount:</span>{" "}
                        {mockOrders.find((o) => o.id === selectedOrder)?.total}
                      </p>
                      <p>
                        <span className="font-medium text-gray-900">Items:</span>{" "}
                        {mockOrders.find((o) => o.id === selectedOrder)?.items}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <Button className="bg-blue-600 hover:bg-blue-700 flex-1">Edit Order</Button>
                  <Button variant="outline" className="border-gray-200 flex-1 bg-transparent">
                    Print Details
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default function OrderManagementPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8">Loading...</div>}>
      <OrderManagementContent />
    </Suspense>
  )
}
