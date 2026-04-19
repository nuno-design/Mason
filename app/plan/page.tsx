"use client"

import { DotGridBg } from "@/components/dot-grid-bg"
import { MobileGate } from "@/components/mobile-gate"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { getAppById, type Resource } from "@/lib/data/apps"
import { getResourceTypeConfig, type ConfigField } from "@/lib/data/resource-configs"
import { AnimatePresence, motion } from "framer-motion"
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Container,
  Database,
  Info,
  Pencil,
  Globe,
  HardDrive,
  Inbox,
  MemoryStick,
  Network,
  Rocket,
  Shield,
  X,
  Zap,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Activity,
  ArrowUpRight,
  Container,
  Database,
  Globe,
  HardDrive,
  Inbox,
  MemoryStick,
  Network,
  Shield,
  Zap,
}

function getConfigTabs(resource: Resource): string[] {
  const config = getResourceTypeConfig(resource.type)
  return config.tabs.map((t) => t.label)
}

function getConfigFields(resource: Resource, tab: string): ConfigField[] {
  const config = getResourceTypeConfig(resource.type)
  const tabConfig = config.tabs.find((t) => t.label === tab)
  if (!tabConfig) return []

  // If this is the Overview tab and there's a type selector, prepend it
  if (tab === "Overview" && config.typeOptions) {
    return [
      {
        key: "_resource_type",
        label: config.typeOptions.label,
        control: "select",
        defaultValue: resource.type,
        options: config.typeOptions.types,
      },
      ...tabConfig.fields,
    ]
  }

  return tabConfig.fields
}

function ResourceRow({
  resource,
  onEdit,
}: {
  resource: Resource
  onEdit: (resource: Resource) => void
}) {
  const Icon = iconMap[resource.icon]

  return (
    <div
      className="flex cursor-pointer items-center gap-3 rounded-lg border border-border/50 bg-card backdrop-blur-md p-4 shadow-sm transition-colors hover:border-muted-foreground/20 hover:bg-card-foreground/6"
      onClick={() => onEdit(resource)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onEdit(resource)
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Edit ${resource.name}`}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border-border bg-accent/15">
        {Icon ? (
          <Icon className="size-4 text-primary" />
        ) : (
          <Database className="size-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium">{resource.name}</span>
        <span className="text-xs text-muted-foreground">{resource.type}</span>
      </div>
      <span className="text-sm text-muted-foreground">{resource.spec}</span>
      <button
        onClick={(event) => {
          event.stopPropagation()
          onEdit(resource)
        }}
        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label={`Edit ${resource.name}`}
      >
        <Pencil className="size-4 shrink-0" />
      </button>
    </div>
  )
}

// Approximate AWS Console clicks & minutes per resource type (manual clickops)
const CLICKOPS_EFFORT: Record<string, { clicks: number; minutes: number }> = {
  "AWS VPC":                   { clicks: 32, minutes: 8 },
  "Application Load Balancer": { clicks: 28, minutes: 10 },
  "ECS Fargate":               { clicks: 45, minutes: 15 },
  "RDS PostgreSQL":            { clicks: 38, minutes: 12 },
  "RDS MySQL":                 { clicks: 38, minutes: 12 },
  "Security Groups":           { clicks: 18, minutes: 5 },
  "S3 Bucket":                 { clicks: 15, minutes: 4 },
  "CloudFront Distribution":   { clicks: 30, minutes: 10 },
  "ElastiCache Redis":         { clicks: 25, minutes: 8 },
  "SQS Queue":                 { clicks: 12, minutes: 3 },
  "SNS Topic":                 { clicks: 10, minutes: 3 },
  "Lambda Function":           { clicks: 22, minutes: 7 },
  "API Gateway":               { clicks: 35, minutes: 12 },
  "DynamoDB Table":            { clicks: 18, minutes: 5 },
  "ECS Service Auto Scaling":  { clicks: 20, minutes: 6 },
  "IAM Roles":                 { clicks: 16, minutes: 5 },
}
const DEFAULT_EFFORT = { clicks: 20, minutes: 6 }

function getClickopsSavings(resources: Resource[]) {
  let clicks = 0
  let minutes = 0
  for (const r of resources) {
    const effort = CLICKOPS_EFFORT[r.type] ?? DEFAULT_EFFORT
    clicks += effort.clicks
    minutes += effort.minutes
  }
  return { clicks, minutes }
}

function PlanContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const appId = searchParams.get("app") ?? "todo"
  const app = getAppById(appId)
  const [resources, setResources] = useState<Resource[]>(app?.resources ?? [])
  const [editingResource, setEditingResource] = useState<Resource | null>(null)
  const tabs = useMemo(
    () => (editingResource ? getConfigTabs(editingResource) : []),
    [editingResource],
  )
  const [activeTab, setActiveTab] = useState("Overview")
  const [configValues, setConfigValues] = useState<Record<string, string | boolean>>({})
  const [panelWidth, setPanelWidth] = useState(640)
  const [isResizingPanel, setIsResizingPanel] = useState(false)
  const configFields = useMemo(
    () => (editingResource ? getConfigFields(editingResource, activeTab) : []),
    [activeTab, editingResource],
  )

  // Sync config changes back to the resource list in real time
  function updateResource(id: string, updates: Partial<Resource>) {
    setResources((prev) => prev.map((r) => r.id === id ? { ...r, ...updates } : r))
    setEditingResource((prev) => prev && prev.id === id ? { ...prev, ...updates } : prev)
  }

  function handleConfigChange(key: string, value: string | boolean) {
    setConfigValues((prev) => ({ ...prev, [key]: value }))

    if (!editingResource) return

    // Handle type switching
    if (key === "_resource_type" && typeof value === "string") {
      updateResource(editingResource.id, { type: value })
      setActiveTab("Overview")
      return
    }

    // Build spec from Overview tab fields
    const config = getResourceTypeConfig(editingResource.type)
    const overviewTab = config.tabs.find((t) => t.label === "Overview")
    if (overviewTab) {
      const newValues = { ...configValues, [key]: value }
      const specParts: string[] = []
      for (const field of overviewTab.fields) {
        const v = newValues[field.key]
        if (typeof v === "string" && v) specParts.push(v)
      }
      if (specParts.length > 0) {
        updateResource(editingResource.id, { spec: specParts.join(", ") })
      }
    }
  }

  if (!app) {
    router.replace("/demo")
    return null
  }

  const primaryResources = resources.filter(
    (r) => r.category === "primary",
  )
  const secondaryResources = resources.filter(
    (r) => r.category === "secondary",
  )

  useEffect(() => {
    if (!isResizingPanel) return

    const minWidth = 520
    const maxWidth = 900

    function handleMouseMove(event: MouseEvent) {
      const nextWidth = window.innerWidth - event.clientX
      const clampedWidth = Math.min(Math.max(nextWidth, minWidth), maxWidth)
      setPanelWidth(clampedWidth)
    }

    function handleMouseUp() {
      setIsResizingPanel(false)
    }

    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizingPanel])

  useEffect(() => {
    if (!editingResource) return
    const defaults: Record<string, string | boolean> = {}
    for (const field of configFields) {
      defaults[field.key] = field.defaultValue
    }
    setConfigValues(defaults)
  }, [configFields, editingResource])

  return (
    <main className="relative flex h-svh flex-col overflow-hidden bg-background">
      <DotGridBg deadZone={{ width: 560, height: 700 }} />
      <div className="sticky top-0 z-20 shrink-0">
        <SandboxNavbar />
      </div>

      <div className="relative z-1 flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-w-0 flex-1 justify-center overflow-x-hidden overflow-y-auto px-6 py-12">
          <motion.div
            className="flex w-full max-w-lg flex-col"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <button
              onClick={() => router.push("/demo")}
              className="mb-6 flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>

            <div className="mb-8">
              <h1 className="text-2xl font-normal tracking-tight">Plan</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Your {app.name} needs the following resources. Mason saved you ~{getClickopsSavings(resources).clicks} clicks and ~{getClickopsSavings(resources).minutes} minutes of manual AWS configuration.
              </p>
            </div>

            {/* Primary resources */}
            <section className="mb-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-medium text-foreground">
                Primary Resources
              </h2>
              <div className="flex flex-col gap-2">
                {primaryResources.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      ease: "easeOut",
                      delay: 0.1 + i * 0.06,
                    }}
                  >
                    <ResourceRow
                      resource={r}
                      onEdit={(resource) => {
                        setEditingResource(resource)
                        setActiveTab("Overview")
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Secondary resources */}
            <section className="mb-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-medium text-foreground">
                Supporting Infrastructure
              </h2>
              <div className="flex flex-col gap-2">
                {secondaryResources.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      ease: "easeOut",
                      delay: 0.1 + i * 0.06,
                    }}
                  >
                    <ResourceRow
                      resource={r}
                      onEdit={(resource) => {
                        setEditingResource(resource)
                        setActiveTab("Overview")
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Cost estimate */}
            <section className="mb-8">
              <div className="mb-3">
                <h2 className="text-base font-medium text-foreground">
                  Estimated Monthly Cost
                </h2>
              </div>
              <div className="rounded-lg border border-border/50 bg-card p-4">
                <div className="flex flex-col gap-1.5">
                  {resources
                    .filter((r) => r.monthlyCost > 0)
                    .map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-muted-foreground">{r.name}</span>
                        <span className="tabular-nums">
                          ${r.monthlyCost}/mo
                        </span>
                      </div>
                    ))}
                  <Separator className="my-1" />
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>Total</span>
                    <span className="tabular-nums">${resources.reduce((sum, r) => sum + r.monthlyCost, 0)}/mo</span>
                  </div>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Info className="size-4" />
                <span>You won&apos;t be charged anything in Mason&apos;s sandbox.</span>
              </div>
            </section>

            {/* Deploy button */}
            <motion.div whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}>
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  sessionStorage.setItem("mason_plan_resources", JSON.stringify(resources))
                  router.push(`/deploy?app=${app.id}`)
                }}
              >
                <Rocket className="size-4" />
                Deploy Infrastructure
              </Button>
            </motion.div>
            <div aria-hidden className="h-20 shrink-0" />
          </motion.div>
        </div>

        <AnimatePresence>
        {editingResource && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: panelWidth, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="sticky top-0 h-full shrink-0 overflow-hidden border-l border-border bg-background"
          >
            <button
              aria-label="Resize config panel"
              onMouseDown={(event) => {
                event.preventDefault()
                setIsResizingPanel(true)
              }}
              className="absolute -left-1 top-0 h-full w-2 cursor-col-resize"
            />
            <div className="h-full overflow-y-auto px-4 pb-4 pt-3">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 items-center justify-center rounded-md bg-accent/15">
                    {(() => {
                      const Icon = iconMap[editingResource.icon] ?? Database
                      return <Icon className="size-4 text-primary" />
                    })()}
                  </div>
                  <p className="text-xl font-normal">{editingResource.name}</p>
                </div>
                <button
                  onClick={() => setEditingResource(null)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Close config panel"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="mb-4 overflow-auto border-b border-border">
                <div className="inline-flex min-w-full items-center gap-1">
                  {tabs.map((tab, idx) => {
                    const isFirst = idx === 0
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`relative py-2.5 text-sm transition-colors ${isFirst ? "pr-1" : "px-1"} ${
                          activeTab === tab
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {tab}
                        {activeTab === tab && (
                          <motion.div
                            layoutId="plan-inspector-tab-indicator"
                            className={`absolute -bottom-px ${isFirst ? "left-0" : "left-1"} right-1 h-px bg-foreground`}
                            transition={{ type: "spring", stiffness: 500, damping: 35 }}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-5">
                {configFields.map((field) => {
                  const value = configValues[field.key]
                  return (
                    <div key={field.key} className="space-y-2">
                      {field.control === "text" && (
                        <>
                          <Label htmlFor={field.key}>{field.label}</Label>
                          <Input
                            id={field.key}
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              handleConfigChange(field.key, event.target.value)
                            }
                          />
                        </>
                      )}

                      {field.control === "select" && (
                        <>
                          <Label htmlFor={field.key}>{field.label}</Label>
                          <Select
                            value={typeof value === "string" ? value : ""}
                            onValueChange={(nextValue) =>
                              handleConfigChange(field.key, nextValue)
                            }
                          >
                            <SelectTrigger id={field.key} className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {(field.options ?? []).map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </>
                      )}

                      {field.control === "toggle" && (
                        <div className="flex items-center justify-between py-1.5">
                          <Label htmlFor={field.key}>{field.label}</Label>
                          <Switch
                            id={field.key}
                            checked={Boolean(value)}
                            onCheckedChange={(checked) =>
                              handleConfigChange(field.key, checked)
                            }
                          />
                        </div>
                      )}

                      {field.control === "checkbox" && (
                        <div className="flex items-center gap-3 py-1.5">
                          <Checkbox
                            id={field.key}
                            checked={Boolean(value)}
                            onCheckedChange={(checked) =>
                              handleConfigChange(field.key, checked === true)
                            }
                          />
                          <Label htmlFor={field.key}>{field.label}</Label>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.aside>
        )}
        </AnimatePresence>
      </div>

    </main>
  )
}

export default function PlanPage() {
  return (
    <MobileGate>
      <Suspense>
        <PlanContent />
      </Suspense>
    </MobileGate>
  )
}
