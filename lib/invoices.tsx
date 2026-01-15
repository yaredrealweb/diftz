"use client"

import type { Shipment } from "./shipments"

export interface Invoice {
  id: string
  shipmentId: string
  invoiceNumber: string
  clientName: string
  clientCompany: string
  clientEmail?: string
  amount: number
  courierFees: number
  packageFees: number
  totalFees: number
  issueDate: string
  dueDate: string
  status: "draft" | "sent" | "paid" | "overdue"
  createdBy: string
  shipment: Shipment
}

const INVOICES_KEY = "logistics_invoices"

export function generateInvoiceNumber(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `INV-${year}${month}${day}-${random}`
}

export function createInvoice(shipment: Shipment, createdBy: string): Invoice {
  if (typeof window === "undefined") throw new Error("Client-side only")

  const invoices = getAllInvoices()
  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + 30) // 30 days due date

  const courierFees = shipment.courierFees || 0
  const packageFees = shipment.paymentType === "postpaid" ? shipment.packageFees || 0 : 0
  const totalFees = courierFees + packageFees

  const newInvoice: Invoice = {
    id: Date.now().toString(),
    shipmentId: shipment.id,
    invoiceNumber: generateInvoiceNumber(),
    clientName: shipment.clientName,
    clientCompany: shipment.clientCompany,
    clientEmail: `${shipment.clientName.toLowerCase().replace(" ", ".")}@${shipment.clientCompany.toLowerCase().replace(" ", "")}.com`,
    amount: totalFees,
    courierFees,
    packageFees,
    totalFees,
    issueDate: new Date().toISOString(),
    dueDate: dueDate.toISOString(),
    status: "draft",
    createdBy,
    shipment,
  }

  invoices.push(newInvoice)
  localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices))

  return newInvoice
}

export function getAllInvoices(): Invoice[] {
  if (typeof window === "undefined") return []

  const data = localStorage.getItem(INVOICES_KEY)
  return data ? JSON.parse(data) : []
}

export function getInvoiceById(id: string): Invoice | null {
  const invoices = getAllInvoices()
  return invoices.find((i) => i.id === id) || null
}

export function getInvoicesByShipmentId(shipmentId: string): Invoice[] {
  const invoices = getAllInvoices()
  return invoices.filter((i) => i.shipmentId === shipmentId)
}

export function updateInvoiceStatus(invoiceId: string, status: Invoice["status"]): Invoice | null {
  if (typeof window === "undefined") return null

  const invoices = getAllInvoices()
  const index = invoices.findIndex((i) => i.id === invoiceId)

  if (index === -1) return null

  invoices[index].status = status
  localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices))

  return invoices[index]
}

export function sendInvoice(invoiceId: string): { success: boolean; message: string } {
  const invoice = getInvoiceById(invoiceId)
  if (!invoice) {
    return { success: false, message: "Invoice not found" }
  }

  // Simulate sending email
  updateInvoiceStatus(invoiceId, "sent")

  return {
    success: true,
    message: `Invoice ${invoice.invoiceNumber} sent to ${invoice.clientEmail}`,
  }
}

export function downloadInvoicePDF(invoice: Invoice): void {
  // Generate invoice HTML content
  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${invoice.invoiceNumber}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #333; }
        .container { width: 100%; max-width: 800px; margin: 0 auto; padding: 40px; }
        header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 40px; border-bottom: 2px solid #0ea5e9; padding-bottom: 20px; }
        .logo { font-size: 28px; font-weight: bold; color: #0ea5e9; }
        .invoice-info { text-align: right; }
        .invoice-info p { margin: 5px 0; font-size: 14px; }
        .invoice-title { font-size: 24px; font-weight: bold; margin-bottom: 30px; }
        .details { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
        .detail-section h3 { font-size: 12px; color: #666; text-transform: uppercase; margin-bottom: 10px; }
        .detail-section p { margin: 5px 0; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 30px 0; }
        th { background-color: #f0f9ff; padding: 12px; text-align: left; font-size: 13px; font-weight: 600; border: 1px solid #e0f2fe; }
        td { padding: 12px; border: 1px solid #e0f2fe; font-size: 14px; }
        .total-section { text-align: right; margin-top: 30px; }
        .total-row { display: flex; justify-content: flex-end; gap: 20px; margin: 10px 0; font-size: 14px; }
        .total-amount { font-size: 20px; font-weight: bold; color: #0ea5e9; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0f2fe; color: #666; font-size: 12px; }
        @media print { body { padding: 0; } .container { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="container">
        <header>
          <div class="logo">DIFTZ</div>
          <div class="invoice-info">
            <p><strong>Invoice #</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Issue Date:</strong> ${new Date(invoice.issueDate).toLocaleDateString()}</p>
            <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
          </div>
        </header>

        <div class="invoice-title">Invoice</div>

        <div class="details">
          <div class="detail-section">
            <h3>Bill To</h3>
            <p><strong>${invoice.clientName}</strong></p>
            <p>${invoice.clientCompany}</p>
            <p>${invoice.clientEmail}</p>
          </div>
          <div class="detail-section">
            <h3>Shipment Details</h3>
            <p><strong>Tracking:</strong> ${invoice.shipment.trackingNumber}</p>
            <p><strong>From:</strong> ${invoice.shipment.origin}</p>
            <p><strong>To:</strong> ${invoice.shipment.destination}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Courier Fees</td>
              <td style="text-align: right;">$${invoice.courierFees.toFixed(2)}</td>
            </tr>
            ${
              invoice.packageFees > 0
                ? `<tr>
                  <td>Package Fees</td>
                  <td style="text-align: right;">$${invoice.packageFees.toFixed(2)}</td>
                </tr>`
                : ""
            }
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>$${invoice.totalFees.toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span class="total-amount">Total Due:</span>
            <span class="total-amount">$${invoice.totalFees.toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <p>Thank you for your business. Please make payment by the due date.</p>
          <p style="margin-top: 10px;">DIFTZ Logistics • Free Zone Djibouti</p>
        </div>
      </div>
    </body>
    </html>
  `

  // Create blob and download
  const blob = new Blob([invoiceHTML], { type: "text/html" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${invoice.invoiceNumber}.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
