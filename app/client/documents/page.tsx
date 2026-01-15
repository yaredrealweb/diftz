"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { type Document, getDocumentTypeLabel } from "@/lib/documents"
import { Search, FileText, Download, Eye, X, Upload, CheckCircle2, Clock, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const MOCK_DOCUMENTS: Document[] = [
  {
    id: "doc-1",
    shipmentId: "SHIP-2024-001",
    type: "bill_of_lading",
    name: "Bill of Lading - SHIP-2024-001.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-01-15T10:30:00Z",
    url: "#",
    size: 1024000,
    verified: true,
    verifiedBy: "employee-1",
    verifiedAt: "2024-01-15T14:30:00Z",
    asycudaReferenceNumber: "ASYCUDA-2024-001",
  },
  {
    id: "doc-2",
    shipmentId: "SHIP-2024-001",
    type: "commercial_invoice",
    name: "Commercial Invoice - Toyota Corolla.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-01-15T10:32:00Z",
    url: "#",
    size: 856000,
    verified: true,
    verifiedBy: "employee-1",
    verifiedAt: "2024-01-15T14:32:00Z",
    asycudaReferenceNumber: "ASYCUDA-2024-002",
  },
  {
    id: "doc-3",
    shipmentId: "SHIP-2024-001",
    type: "packing_list",
    name: "Packing List - Vehicle Details.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-01-15T10:35:00Z",
    url: "#",
    size: 512000,
    verified: true,
    verifiedBy: "employee-1",
    verifiedAt: "2024-01-15T14:35:00Z",
  },
  {
    id: "doc-4",
    shipmentId: "SHIP-2024-001",
    type: "customs_declaration",
    name: "Customs Declaration Form.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-01-15T11:00:00Z",
    url: "#",
    size: 768000,
    verified: true,
    verifiedBy: "employee-2",
    verifiedAt: "2024-01-16T09:00:00Z",
    asycudaReferenceNumber: "ASYCUDA-2024-003",
  },
  {
    id: "doc-5",
    shipmentId: "SHIP-2024-002",
    type: "bill_of_lading",
    name: "Bill of Lading - SHIP-2024-002.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-01-20T09:15:00Z",
    url: "#",
    size: 1150000,
    verified: true,
    verifiedBy: "employee-1",
    verifiedAt: "2024-01-20T15:00:00Z",
    asycudaReferenceNumber: "ASYCUDA-2024-010",
  },
  {
    id: "doc-6",
    shipmentId: "SHIP-2024-002",
    type: "commercial_invoice",
    name: "Commercial Invoice - Honda Civic.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-01-20T09:20:00Z",
    url: "#",
    size: 920000,
    verified: true,
    verifiedBy: "employee-1",
    verifiedAt: "2024-01-20T15:05:00Z",
    asycudaReferenceNumber: "ASYCUDA-2024-011",
  },
  {
    id: "doc-7",
    shipmentId: "SHIP-2024-002",
    type: "free_zone_permit",
    name: "Free Zone Entry Permit.pdf",
    uploadedBy: "employee-2",
    uploadedAt: "2024-01-21T10:00:00Z",
    url: "#",
    size: 640000,
    verified: true,
    verifiedBy: "manager-1",
    verifiedAt: "2024-01-21T11:00:00Z",
  },
  {
    id: "doc-8",
    shipmentId: "SHIP-2024-003",
    type: "bill_of_lading",
    name: "Bill of Lading - SHIP-2024-003.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-01T08:30:00Z",
    url: "#",
    size: 1024000,
    verified: false,
  },
  {
    id: "doc-9",
    shipmentId: "SHIP-2024-003",
    type: "commercial_invoice",
    name: "Commercial Invoice - Nissan Altima.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-01T08:35:00Z",
    url: "#",
    size: 880000,
    verified: false,
  },
  {
    id: "doc-10",
    shipmentId: "SHIP-2024-003",
    type: "packing_list",
    name: "Packing List - Vehicle Specifications.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-01T08:40:00Z",
    url: "#",
    size: 550000,
    verified: false,
  },
  {
    id: "doc-11",
    shipmentId: "SHIP-2024-004",
    type: "bill_of_lading",
    name: "Bill of Lading - SHIP-2024-004.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-10T14:20:00Z",
    url: "#",
    size: 1100000,
    verified: true,
    verifiedBy: "employee-1",
    verifiedAt: "2024-02-11T09:00:00Z",
    asycudaReferenceNumber: "ASYCUDA-2024-025",
  },
  {
    id: "doc-12",
    shipmentId: "SHIP-2024-004",
    type: "transit_document",
    name: "Transit Document - FZ Entry.pdf",
    uploadedBy: "employee-2",
    uploadedAt: "2024-02-12T10:00:00Z",
    url: "#",
    size: 720000,
    verified: true,
    verifiedBy: "manager-1",
    verifiedAt: "2024-02-12T11:30:00Z",
  },
  {
    id: "doc-13",
    shipmentId: "SHIP-2024-005",
    type: "bill_of_lading",
    name: "Bill of Lading - SHIP-2024-005.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-18T11:00:00Z",
    url: "#",
    size: 1050000,
    verified: false,
  },
  {
    id: "doc-14",
    shipmentId: "SHIP-2024-005",
    type: "commercial_invoice",
    name: "Commercial Invoice - Ford Explorer.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-18T11:05:00Z",
    url: "#",
    size: 940000,
    verified: false,
  },
  {
    id: "doc-15",
    shipmentId: "SHIP-2024-005",
    type: "export_declaration",
    name: "Export Declaration Form.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-18T11:10:00Z",
    url: "#",
    size: 680000,
    verified: false,
  },
  {
    id: "doc-16",
    shipmentId: "SHIP-2024-005",
    type: "delivery_note",
    name: "Delivery Note - Shipping Confirmation.pdf",
    uploadedBy: "client-1",
    uploadedAt: "2024-02-18T11:15:00Z",
    url: "#",
    size: 420000,
    verified: false,
  },
]

const WORKFLOW_STAGES = {
  CLIENT_UPLOAD: {
    title: "Client Upload",
    description: "Upload initial shipment documents",
    requiredDocs: ["bill_of_lading", "commercial_invoice", "packing_list", "certificate_of_origin"],
  },
  EMPLOYEE_APPROVAL: {
    title: "Employee Approval",
    description: "Employees review and approve uploaded documents",
    status: "review",
  },
  EMPLOYEE_GENERATION: {
    title: "Document Generation",
    description: "Employees generate ECD, TW and other required documents",
    generatedDocs: ["free_zone_permit", "transit_document", "customs_declaration"],
  },
  EXPORT_PARTIAL: {
    title: "Export/Partial",
    description: "Final delivery status and export documentation",
    status: "shipping",
  },
}

export default function ClientDocumentsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>(MOCK_DOCUMENTS)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("workflow")

  useEffect(() => {
    if (!loading && (!user || user.role !== "client")) {
      router.push("/")
    }
  }, [user, loading, router])

  const filteredDocuments = documents.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.shipmentId.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const clientUploadedDocs = documents.filter(
    (d) => WORKFLOW_STAGES.CLIENT_UPLOAD.requiredDocs.includes(d.type) && d.uploadedBy === user?.id,
  )
  const approvedDocs = documents.filter(
    (d) => d.verified && WORKFLOW_STAGES.CLIENT_UPLOAD.requiredDocs.includes(d.type),
  )
  const pendingApprovalDocs = documents.filter(
    (d) => !d.verified && WORKFLOW_STAGES.CLIENT_UPLOAD.requiredDocs.includes(d.type),
  )
  const employeeGeneratedDocs = documents.filter((d) =>
    WORKFLOW_STAGES.EMPLOYEE_GENERATION.generatedDocs.includes(d.type),
  )

  const handleViewDocument = (doc: Document) => {
    setSelectedDocument(doc)
    setIsViewDialogOpen(true)
    toast({
      title: "Document Preview",
      description: `Viewing ${doc.name}`,
    })
  }

  const handleDownloadDocument = (doc: Document) => {
    toast({
      title: "Download Started",
      description: `Downloading ${doc.name}`,
    })
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">My Documents</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Manage your shipment documentation workflow</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-4">
          <TabsTrigger value="workflow" className="text-xs md:text-sm">
            Workflow
          </TabsTrigger>
          <TabsTrigger value="uploads" className="text-xs md:text-sm">
            Uploads
          </TabsTrigger>
          <TabsTrigger value="generated" className="text-xs md:text-sm">
            Generated
          </TabsTrigger>
          <TabsTrigger value="all" className="hidden md:inline-flex text-xs md:text-sm">
            All Docs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workflow" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Document Workflow</CardTitle>
              <CardDescription>Track your shipment documentation process through each stage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Stage 1: Client Upload */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {clientUploadedDocs.length > 0 ? (
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="h-6 w-6 text-blue-600 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold">1. Upload Documents</h3>
                    <p className="text-sm text-muted-foreground">
                      Submit Bill of Lading, Commercial Invoice, Packing List, and Certificate of Origin
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {clientUploadedDocs.length}/{WORKFLOW_STAGES.CLIENT_UPLOAD.requiredDocs.length}
                  </Badge>
                </div>
                <div className="ml-9 space-y-2">
                  {WORKFLOW_STAGES.CLIENT_UPLOAD.requiredDocs.map((docType) => {
                    const doc = clientUploadedDocs.find((d) => d.type === docType)
                    return (
                      <div key={docType} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                        <span className="text-sm">{getDocumentTypeLabel(docType)}</span>
                        {doc ? (
                          <Badge className="bg-green-600">Uploaded</Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
                <Button className="ml-9 gap-2 bg-transparent" variant="outline" size="sm">
                  <Upload className="h-4 w-4" />
                  Upload Documents
                </Button>
              </div>

              {/* Stage 2: Employee Approval */}
              <div className="space-y-3 border-t pt-6">
                <div className="flex items-center gap-3">
                  {approvedDocs.length === clientUploadedDocs.length && clientUploadedDocs.length > 0 ? (
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0" />
                  ) : pendingApprovalDocs.length > 0 ? (
                    <AlertCircle className="h-6 w-6 text-orange-600 flex-shrink-0" />
                  ) : (
                    <Clock className="h-6 w-6 text-blue-600 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold">2. Employee Approval</h3>
                    <p className="text-sm text-muted-foreground">
                      Employees review and verify your submitted documents
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {approvedDocs.length} Verified
                  </Badge>
                </div>
                {pendingApprovalDocs.length > 0 && (
                  <div className="ml-9 space-y-2">
                    {pendingApprovalDocs.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-2 rounded-lg bg-orange-50">
                        <span className="text-sm">{doc.name}</span>
                        <Badge variant="secondary" className="bg-orange-200 text-orange-800">
                          Pending Review
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Stage 3: Document Generation */}
              <div className="space-y-3 border-t pt-6">
                <div className="flex items-center gap-3">
                  {employeeGeneratedDocs.length > 0 ? (
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="h-6 w-6 text-blue-600 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold">3. Document Generation</h3>
                    <p className="text-sm text-muted-foreground">
                      Employees generate ECD, TW, and other required documents (Free Zone Permit, Transit Document,
                      Customs Declaration)
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {employeeGeneratedDocs.length} Generated
                  </Badge>
                </div>
                <div className="ml-9 space-y-2">
                  {WORKFLOW_STAGES.EMPLOYEE_GENERATION.generatedDocs.map((docType) => {
                    const doc = employeeGeneratedDocs.find((d) => d.type === docType)
                    return (
                      <div key={docType} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                        <span className="text-sm">{getDocumentTypeLabel(docType)}</span>
                        {doc ? (
                          <Badge className="bg-green-600">Generated</Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Stage 4: Export/Partial */}
              <div className="space-y-3 border-t pt-6">
                <div className="flex items-center gap-3">
                  <Clock className="h-6 w-6 text-blue-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-semibold">4. Export/Partial Delivery</h3>
                    <p className="text-sm text-muted-foreground">Final shipment status and export documentation</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="uploads" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Uploaded Documents</CardTitle>
              <CardDescription>Documents submitted for approval</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
                <div className="p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground">Uploaded</p>
                  <p className="text-xl font-bold">{clientUploadedDocs.length}</p>
                </div>
                <div className="p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground">Approved</p>
                  <p className="text-xl font-bold text-green-600">{approvedDocs.length}</p>
                </div>
                <div className="p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground">Pending</p>
                  <p className="text-xl font-bold text-orange-600">{pendingApprovalDocs.length}</p>
                </div>
                <div className="p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-xl font-bold">{documents.length}</p>
                </div>
              </div>

              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">Document</TableHead>
                      <TableHead className="min-w-[120px]">Type</TableHead>
                      <TableHead className="min-w-[100px]">Status</TableHead>
                      <TableHead className="min-w-[100px]">Date</TableHead>
                      <TableHead className="min-w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clientUploadedDocs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No documents uploaded yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      clientUploadedDocs.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <span className="font-medium text-sm truncate max-w-[200px]">{doc.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize text-sm">{getDocumentTypeLabel(doc.type)}</TableCell>
                          <TableCell>
                            <Badge variant={doc.verified ? "default" : "secondary"} className="text-xs">
                              {doc.verified ? "Approved" : "Pending"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleViewDocument(doc)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleDownloadDocument(doc)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generated" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Employee-Generated Documents</CardTitle>
              <CardDescription>Documents created by our team (ECD, TW, Transit Documents, etc.)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">Document</TableHead>
                      <TableHead className="min-w-[120px]">Type</TableHead>
                      <TableHead className="min-w-[100px]">Shipment</TableHead>
                      <TableHead className="min-w-[100px]">Created</TableHead>
                      <TableHead className="min-w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employeeGeneratedDocs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No generated documents yet. They will appear here once created by our team.
                        </TableCell>
                      </TableRow>
                    ) : (
                      employeeGeneratedDocs.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <span className="font-medium text-sm truncate max-w-[200px]">{doc.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize text-sm">{getDocumentTypeLabel(doc.type)}</TableCell>
                          <TableCell className="font-mono text-xs sm:text-sm">{doc.shipmentId}</TableCell>
                          <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleViewDocument(doc)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleDownloadDocument(doc)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">All Documents</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Access all your shipment documents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-9 sm:h-10"
                  />
                </div>
              </div>

              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">Document</TableHead>
                      <TableHead className="min-w-[120px]">Type</TableHead>
                      <TableHead className="min-w-[100px]">Shipment</TableHead>
                      <TableHead className="min-w-[80px]">Status</TableHead>
                      <TableHead className="min-w-[100px]">Date</TableHead>
                      <TableHead className="min-w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDocuments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          {searchQuery ? "No documents found matching your search" : "No documents available"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredDocuments.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <span className="font-medium text-sm truncate max-w-[200px]">{doc.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize text-sm">{getDocumentTypeLabel(doc.type)}</TableCell>
                          <TableCell className="font-mono text-xs sm:text-sm">{doc.shipmentId}</TableCell>
                          <TableCell>
                            <Badge variant={doc.verified ? "default" : "secondary"} className="text-xs">
                              {doc.verified ? "Verified" : "Pending"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                            {new Date(doc.uploadedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleViewDocument(doc)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleDownloadDocument(doc)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Document Preview
              </span>
              <Button variant="ghost" size="icon" onClick={() => setIsViewDialogOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
            <DialogDescription>View document details and information</DialogDescription>
          </DialogHeader>

          {selectedDocument && (
            <div className="space-y-4 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Document Name</label>
                  <p className="text-sm font-medium mt-1">{selectedDocument.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Document Type</label>
                  <p className="text-sm font-medium mt-1">{getDocumentTypeLabel(selectedDocument.type)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Shipment ID</label>
                  <p className="text-sm font-mono mt-1">{selectedDocument.shipmentId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">File Size</label>
                  <p className="text-sm font-medium mt-1">{formatFileSize(selectedDocument.size)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Upload Date</label>
                  <p className="text-sm font-medium mt-1">
                    {new Date(selectedDocument.uploadedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Verification Status</label>
                  <div className="mt-1">
                    <Badge variant={selectedDocument.verified ? "default" : "secondary"}>
                      {selectedDocument.verified ? "Verified" : "Pending Verification"}
                    </Badge>
                  </div>
                </div>
                {selectedDocument.verified && selectedDocument.verifiedAt && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Verified Date</label>
                    <p className="text-sm font-medium mt-1">
                      {new Date(selectedDocument.verifiedAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                )}
                {selectedDocument.asycudaReferenceNumber && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">ASYCUDA Reference</label>
                    <p className="text-sm font-mono mt-1">{selectedDocument.asycudaReferenceNumber}</p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t">
                <div className="bg-muted/50 rounded-lg p-8 text-center">
                  <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Document preview would be displayed here in a production environment
                  </p>
                  <Button onClick={() => handleDownloadDocument(selectedDocument)} className="gap-2">
                    <Download className="h-4 w-4" />
                    Download Document
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
