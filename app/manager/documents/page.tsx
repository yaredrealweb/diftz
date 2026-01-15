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
import { Search, FileText, Download, Eye, Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const MOCK_DOCUMENTS = [
  {
    id: "DOC-001",
    name: "Bill of Lading - SHP-2024-001.pdf",
    type: "bill_of_lading",
    shipmentId: "SHP-2024-001",
    fileSize: "245 KB",
    uploadedAt: new Date("2024-01-15").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0001",
  },
  {
    id: "DOC-002",
    name: "Commercial Invoice - SHP-2024-001.pdf",
    type: "commercial_invoice",
    shipmentId: "SHP-2024-001",
    fileSize: "189 KB",
    uploadedAt: new Date("2024-01-15").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0001",
  },
  {
    id: "DOC-003",
    name: "Packing List - SHP-2024-001.pdf",
    type: "packing_list",
    shipmentId: "SHP-2024-001",
    fileSize: "156 KB",
    uploadedAt: new Date("2024-01-15").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0001",
  },
  {
    id: "DOC-004",
    name: "Customs Declaration - SHP-2024-002.pdf",
    type: "customs_declaration",
    shipmentId: "SHP-2024-002",
    fileSize: "312 KB",
    uploadedAt: new Date("2024-01-18").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0002",
  },
  {
    id: "DOC-005",
    name: "Bill of Lading - SHP-2024-002.pdf",
    type: "bill_of_lading",
    shipmentId: "SHP-2024-002",
    fileSize: "267 KB",
    uploadedAt: new Date("2024-01-18").toISOString(),
    verified: false,
    asycudaRef: "ASY-2024-0002",
  },
  {
    id: "DOC-006",
    name: "Commercial Invoice - SHP-2024-003.pdf",
    type: "commercial_invoice",
    shipmentId: "SHP-2024-003",
    fileSize: "201 KB",
    uploadedAt: new Date("2024-01-20").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0003",
  },
  {
    id: "DOC-007",
    name: "Free Zone Permit - SHP-2024-003.pdf",
    type: "free_zone_permit",
    shipmentId: "SHP-2024-003",
    fileSize: "423 KB",
    uploadedAt: new Date("2024-01-20").toISOString(),
    verified: false,
    asycudaRef: "ASY-2024-0003",
  },
  {
    id: "DOC-008",
    name: "Transit Document - SHP-2024-004.pdf",
    type: "transit_document",
    shipmentId: "SHP-2024-004",
    fileSize: "178 KB",
    uploadedAt: new Date("2024-01-22").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0004",
  },
  {
    id: "DOC-009",
    name: "Export Declaration - SHP-2024-004.pdf",
    type: "export_declaration",
    shipmentId: "SHP-2024-004",
    fileSize: "298 KB",
    uploadedAt: new Date("2024-01-22").toISOString(),
    verified: false,
    asycudaRef: "ASY-2024-0004",
  },
  {
    id: "DOC-010",
    name: "Bill of Lading - SHP-2024-005.pdf",
    type: "bill_of_lading",
    shipmentId: "SHP-2024-005",
    fileSize: "234 KB",
    uploadedAt: new Date("2024-01-25").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0005",
  },
  {
    id: "DOC-011",
    name: "Delivery Note - SHP-2024-005.pdf",
    type: "delivery_note",
    shipmentId: "SHP-2024-005",
    fileSize: "145 KB",
    uploadedAt: new Date("2024-01-25").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0005",
  },
  {
    id: "DOC-012",
    name: "Insurance Certificate - SHP-2024-001.pdf",
    type: "insurance_certificate",
    shipmentId: "SHP-2024-001",
    fileSize: "198 KB",
    uploadedAt: new Date("2024-01-16").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0001",
  },
  {
    id: "DOC-013",
    name: "Certificate of Origin - SHP-2024-002.pdf",
    type: "certificate_of_origin",
    shipmentId: "SHP-2024-002",
    fileSize: "167 KB",
    uploadedAt: new Date("2024-01-19").toISOString(),
    verified: false,
    asycudaRef: "ASY-2024-0002",
  },
  {
    id: "DOC-014",
    name: "Packing List - SHP-2024-003.pdf",
    type: "packing_list",
    shipmentId: "SHP-2024-003",
    fileSize: "221 KB",
    uploadedAt: new Date("2024-01-21").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0003",
  },
  {
    id: "DOC-015",
    name: "Customs Declaration - SHP-2024-004.pdf",
    type: "customs_declaration",
    shipmentId: "SHP-2024-004",
    fileSize: "289 KB",
    uploadedAt: new Date("2024-01-23").toISOString(),
    verified: false,
    asycudaRef: "ASY-2024-0004",
  },
  {
    id: "DOC-016",
    name: "Commercial Invoice - SHP-2024-005.pdf",
    type: "commercial_invoice",
    shipmentId: "SHP-2024-005",
    fileSize: "203 KB",
    uploadedAt: new Date("2024-01-26").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0005",
  },
  {
    id: "DOC-017",
    name: "Warehouse Receipt - SHP-2024-003.pdf",
    type: "warehouse_receipt",
    shipmentId: "SHP-2024-003",
    fileSize: "134 KB",
    uploadedAt: new Date("2024-01-21").toISOString(),
    verified: true,
    asycudaRef: "ASY-2024-0003",
  },
  {
    id: "DOC-018",
    name: "Transport Order - SHP-2024-002.pdf",
    type: "transport_order",
    shipmentId: "SHP-2024-002",
    fileSize: "156 KB",
    uploadedAt: new Date("2024-01-19").toISOString(),
    verified: false,
    asycudaRef: "ASY-2024-0002",
  },
]

export default function ManagerDocumentsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDocument, setSelectedDocument] = useState<(typeof MOCK_DOCUMENTS)[0] | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)

  useEffect(() => {
    if (!loading && (!user || user.role !== "manager")) {
      router.push("/")
    }
  }, [user, loading, router])

  const filteredDocuments = documents.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.shipmentId.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleView = (doc: (typeof MOCK_DOCUMENTS)[0]) => {
    setSelectedDocument(doc)
    setViewDialogOpen(true)
  }

  const handleDownload = (doc: (typeof MOCK_DOCUMENTS)[0]) => {
    toast({
      title: "Download Started",
      description: `Downloading ${doc.name}`,
    })
  }

  const handleUpload = () => {
    toast({
      title: "Upload Document",
      description: "Document upload functionality coming soon",
    })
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Documents</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage all shipment documents and customs paperwork
          </p>
        </div>
        <Button className="w-full sm:w-auto" onClick={handleUpload}>
          <Upload className="h-4 w-4 mr-2" />
          Upload Document
        </Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Total Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{documents.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Verified</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{documents.filter((d) => d.verified).length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{documents.filter((d) => !d.verified).length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {
                documents.filter((d) => {
                  const created = new Date(d.uploadedAt)
                  const now = new Date()
                  return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
                }).length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Document Library</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Search and manage all documents</CardDescription>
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
                  <TableHead className="min-w-[100px]">Uploaded</TableHead>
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
                      <TableCell className="capitalize text-sm">{doc.type.replace(/_/g, " ")}</TableCell>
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
                            title="View document"
                            onClick={() => handleView(doc)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title="Download document"
                            onClick={() => handleDownload(doc)}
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

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Document Details</DialogTitle>
            <DialogDescription>View document information and metadata</DialogDescription>
          </DialogHeader>
          {selectedDocument && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Document Name</p>
                  <p className="text-sm font-semibold">{selectedDocument.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Document Type</p>
                  <p className="text-sm font-semibold capitalize">{selectedDocument.type.replace(/_/g, " ")}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Shipment ID</p>
                  <p className="text-sm font-mono font-semibold">{selectedDocument.shipmentId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">File Size</p>
                  <p className="text-sm font-semibold">{selectedDocument.fileSize}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Upload Date</p>
                  <p className="text-sm font-semibold">{new Date(selectedDocument.uploadedAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Verification Status</p>
                  <Badge variant={selectedDocument.verified ? "default" : "secondary"} className="text-xs">
                    {selectedDocument.verified ? "Verified" : "Pending"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">ASYCUDA Reference</p>
                  <p className="text-sm font-mono font-semibold">{selectedDocument.asycudaRef}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={() => handleDownload(selectedDocument)} className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" onClick={() => setViewDialogOpen(false)} className="flex-1">
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
