"use client"

import type { ShipmentStatus, ShipmentType } from "@/lib/shipments"
import { Check, GitBranch } from "lucide-react"
import { cn } from "@/lib/utils"

const TIMELINE_STEPS: { status: ShipmentStatus; label: string; description: string }[] = [
  {
    status: "pre_shipment_documentation",
    label: "Pre-Shipment Documentation",
    description: "Documentation prepared in China",
  },
  { status: "arrived_djibouti_port", label: "Arrived at Djibouti Port", description: "Shipment arrived at port" },
  { status: "customs_declaration_fz", label: "Customs Declaration", description: "For Free Zone entry" },
  { status: "transport_to_fz", label: "Transportation to Free Zone", description: "In transit to FZ" },
  { status: "arrived_fz_registered", label: "Arrived & Registered", description: "Entry registration complete" },
]

const STORAGE_BRANCH: { status: ShipmentStatus; label: string; description: string }[] = [
  { status: "temporary_storage", label: "Temporary Storage Decision", description: "Storage or processing?" },
  { status: "vehicle_stored_duty_free", label: "Vehicle Stored Duty-Free", description: "In FZ storage" },
]

const RE_EXPORT_BRANCH: { status: ShipmentStatus; label: string; description: string }[] = [
  { status: "re_export", label: "Re-export Path", description: "Preparing for re-export" },
  { status: "new_bl_prepared", label: "New B/L Prepared", description: "Export documents ready" },
  { status: "customs_clearance_exit_fz", label: "Customs Clearance", description: "Exit from Free Zone" },
  { status: "shipping_to_destination", label: "Shipping to Destination", description: "Trucking/shipping" },
  { status: "djibouti_customs_confirms_exit", label: "Customs Confirms Exit", description: "Djibouti customs cleared" },
]

const LOCAL_SALE_BRANCH: { status: ShipmentStatus; label: string; description: string }[] = [
  { status: "local_sale", label: "Local Sale (Rare)", description: "Domestic market sale" },
  { status: "full_customs_clearance", label: "Full Customs Clearance", description: "Duties payment" },
  { status: "car_enters_domestic", label: "Car Enters Domestic Market", description: "Released to market" },
]

const FINAL_STEP: { status: ShipmentStatus; label: string; description: string } = {
  status: "process_complete",
  label: "Process Complete",
  description: "Workflow finished",
}

interface ShipmentTimelineProps {
  currentStatus: ShipmentStatus
  shipmentType?: ShipmentType
  exitDecision?: "re_export" | "local_sale"
}

export function ShipmentTimeline({ currentStatus, shipmentType, exitDecision }: ShipmentTimelineProps) {
  const statusOrder: ShipmentStatus[] = [
    "pre_shipment_documentation",
    "arrived_djibouti_port",
    "customs_declaration_fz",
    "transport_to_fz",
    "arrived_fz_registered",
    "temporary_storage",
    "vehicle_stored_duty_free",
    "re_export",
    "new_bl_prepared",
    "customs_clearance_exit_fz",
    "shipping_to_destination",
    "djibouti_customs_confirms_exit",
    "local_sale",
    "full_customs_clearance",
    "car_enters_domestic",
    "process_complete",
  ]

  const currentOrderIndex = statusOrder.indexOf(currentStatus)

  const renderStep = (
    step: { status: ShipmentStatus; label: string; description: string },
    index: number,
    isLast: boolean,
  ) => {
    const stepOrderIndex = statusOrder.indexOf(step.status)
    const isCompleted = stepOrderIndex <= currentOrderIndex
    const isCurrent = step.status === currentStatus

    return (
      <div key={step.status} className="flex items-start gap-4">
        <div className="flex flex-col items-center">
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors",
              isCompleted ? "border-primary bg-primary text-primary-foreground" : "border-muted bg-background",
            )}
          >
            {isCompleted && <Check className="h-4 w-4" />}
          </div>
          {!isLast && <div className={cn("w-0.5 h-12 transition-colors", isCompleted ? "bg-primary" : "bg-muted")} />}
        </div>
        <div className={cn("flex-1 pb-8", isCurrent && "font-semibold")}>
          <p className={cn(isCompleted ? "text-foreground" : "text-muted-foreground")}>{step.label}</p>
          <p className="text-xs text-muted-foreground mt-1">{step.description}</p>
          {isCurrent && <p className="text-xs text-primary mt-1 font-semibold">Current status</p>}
        </div>
      </div>
    )
  }

  const showReExportPath = exitDecision === "re_export" || currentOrderIndex >= statusOrder.indexOf("re_export")
  const showLocalSalePath = exitDecision === "local_sale" || currentOrderIndex >= statusOrder.indexOf("local_sale")
  const atDecisionPoint = currentStatus === "vehicle_stored_duty_free"

  return (
    <div className="space-y-2">
      {/* Main timeline before decision point */}
      {TIMELINE_STEPS.map((step, index) => renderStep(step, index, false))}

      {/* Storage branch */}
      {STORAGE_BRANCH.map((step, index) =>
        renderStep(step, index, atDecisionPoint && index === STORAGE_BRANCH.length - 1),
      )}

      {/* Decision point indicator */}
      {atDecisionPoint && (
        <div className="flex items-start gap-4 py-2">
          <div className="flex flex-col items-center">
            <GitBranch className="h-6 w-6 text-primary" />
            <div className="w-0.5 h-12 bg-muted" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-primary">Decision Point</p>
            <p className="text-xs text-muted-foreground">Choose: Re-export or Local Sale</p>
          </div>
        </div>
      )}

      {/* Re-export branch */}
      {(showReExportPath || atDecisionPoint) && (
        <div className="ml-8 border-l-2 border-blue-500 pl-4">
          <p className="text-sm font-semibold text-blue-600 mb-2">Re-export Path</p>
          {RE_EXPORT_BRANCH.map((step, index) =>
            renderStep(step, index, index === RE_EXPORT_BRANCH.length - 1 && !showLocalSalePath),
          )}
        </div>
      )}

      {/* Local sale branch */}
      {(showLocalSalePath || atDecisionPoint) && (
        <div className="ml-8 border-l-2 border-amber-500 pl-4">
          <p className="text-sm font-semibold text-amber-600 mb-2">Local Sale Path (Rare)</p>
          {LOCAL_SALE_BRANCH.map((step, index) => renderStep(step, index, index === LOCAL_SALE_BRANCH.length - 1))}
        </div>
      )}

      {/* Final completion step */}
      {(currentStatus === "process_complete" ||
        currentOrderIndex >= statusOrder.indexOf("djibouti_customs_confirms_exit") ||
        currentOrderIndex >= statusOrder.indexOf("car_enters_domestic")) && (
        <div className="ml-8">{renderStep(FINAL_STEP, 0, true)}</div>
      )}
    </div>
  )
}
