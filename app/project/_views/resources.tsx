"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { InfraCanvas } from "@/components/infra-canvas"
import { type DemoApp, type Resource } from "@/lib/data/apps"
import { resourceCatalog, type ResourceTemplate } from "@/lib/data/resource-catalog"
import { getResourceTypeConfig, type ConfigField } from "@/lib/data/resource-configs"
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  CircleDot,
  Clock,
  Container,
  Database,
  Fingerprint,
  Gauge,
  Globe,
  GitFork,
  HardDrive,
  Inbox,
  LayoutGrid,
  Link,
  List,
  MemoryStick,
  Minus,
  MousePointerClick,
  Network,
  Plus,
  Redo2,
  Rocket,
  Server,
  Settings,
  Shield,
  Tag,
  Undo2,
  X,
  Zap,
} from "lucide-react"
import React, { useCallback, useEffect, useRef, useState } from "react"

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

type InspectorTabKey = "status" | "metrics" | "connection" | "backups" | "config"

type InspectorRow = {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
}

const inspectorTabs: { key: InspectorTabKey; label: string }[] = [
  { key: "status", label: "Status" },
  { key: "metrics", label: "Metrics" },
  { key: "connection", label: "Connection" },
  { key: "backups", label: "Backups" },
  { key: "config", label: "Config" },
]

function getResourceFamily(resource: Resource): string {
  const type = resource.type.toLowerCase()
  if (type.includes("postgresql") || type.includes("rds")) return "Database"
  if (type.includes("redis") || type.includes("elasticache")) return "Cache"
  if (type.includes("fargate") || type.includes("ecs")) return "Compute"
  if (type.includes("load balancer")) return "Load Balancer"
  if (type.includes("vpc") || type.includes("nat") || type.includes("security group")) {
    return "Network"
  }
  if (type.includes("cloudwatch")) return "Observability"
  if (type.includes("sqs")) return "Queue"
  if (type.includes("s3") || type.includes("cloudfront")) return "Storage"
  return "Infrastructure"
}

function getInspectorRows(
  resource: Resource,
  tab: InspectorTabKey,
  appId: string,
  inboundDependencies: string[],
  outboundDependencies: string[],
): InspectorRow[] {
  const family = getResourceFamily(resource)
  const endpointHost = `${appId}-${resource.id}.abc.us-east-1.mason.internal`

  const commonStatusRows: InspectorRow[] = [
    { label: "Type", icon: Server, value: resource.type },
    { label: "Resource ID", icon: Fingerprint, value: `${appId}-${resource.id}` },
    { label: "Monthly cost", icon: CircleDollarSign, value: `$${resource.monthlyCost}/mo` },
  ]

  if (family === "Database") {
    if (tab === "status") {
      return [
        ...commonStatusRows,
        { label: "DB status", icon: CircleDot, value: "Available" },
        { label: "Uptime", icon: Clock, value: "2 min" },
        { label: "Connections", icon: Network, value: "1 active / 87 max" },
        { label: "Last backup", icon: Shield, value: "Pending (first)" },
        { label: "Replication lag", icon: GitFork, value: "n/a (single-az)" },
        { label: "Maintenance", icon: Settings, value: "None pending" },
      ]
    }
    if (tab === "metrics") {
      return [
        { label: "CPU", icon: Gauge, value: "3%" },
        { label: "Freeable memory", icon: MemoryStick, value: "820 MiB / 1 GiB" },
        { label: "Storage used", icon: HardDrive, value: "142 MiB / 20 GiB" },
        { label: "Read IOPS", icon: ArrowDownRight, value: "12" },
        { label: "Write IOPS", icon: ArrowUpRight, value: "4" },
        { label: "Read latency", icon: Clock, value: "0.3 ms" },
      ]
    }
    if (tab === "connection") {
      return [
        { label: "Endpoint", icon: Globe, value: `${endpointHost}:5432` },
        { label: "Port", icon: Network, value: "5432" },
        { label: "Database", icon: Database, value: "postgres" },
        { label: "Username", icon: Fingerprint, value: "mason_admin" },
        { label: "Password", icon: Shield, value: "Stored in secrets manager" },
        { label: "SSL mode", icon: Shield, value: "require" },
      ]
    }
    if (tab === "backups") {
      return [
        { label: "Last snapshot", icon: Clock, value: "Pending" },
        { label: "Next scheduled", icon: Clock, value: "03:00 UTC tomorrow" },
        { label: "Retention", icon: Shield, value: "1 day" },
        { label: "Backup window", icon: Clock, value: "03:00-04:00 UTC" },
        { label: "Available snapshots", icon: Database, value: "0" },
      ]
    }
    return [
      { label: "Engine", icon: Server, value: "PostgreSQL 16.4" },
      { label: "Instance class", icon: Container, value: resource.spec.split(",")[0] ?? resource.spec },
      { label: "Storage", icon: HardDrive, value: resource.spec.split(",")[1]?.trim() ?? "20 GB" },
      { label: "Public access", icon: Globe, value: "No" },
      { label: "Deletion protection", icon: Shield, value: "Off" },
      { label: "Auto minor upgrade", icon: Settings, value: "Enabled" },
    ]
  }

  if (family === "Compute") {
    if (tab === "status") {
      return [
        ...commonStatusRows,
        { label: "Service status", icon: CircleDot, value: "Healthy" },
        { label: "Desired tasks", icon: LayoutGrid, value: "2" },
        { label: "Running tasks", icon: Activity, value: "2" },
        { label: "Last deploy", icon: Rocket, value: "Just now" },
        { label: "Image digest", icon: Tag, value: "sha256:ac2f...1db9" },
      ]
    }
    if (tab === "metrics") {
      return [
        { label: "CPU usage", icon: Gauge, value: "27%" },
        { label: "Memory usage", icon: MemoryStick, value: "46%" },
        { label: "Request rate", icon: ArrowUpRight, value: "34 req/min" },
        { label: "P95 latency", icon: Clock, value: "58 ms" },
        { label: "Error rate", icon: AlertTriangle, value: "0.1%" },
      ]
    }
    if (tab === "connection") {
      return [
        { label: "Service endpoint", icon: Globe, value: `https://${appId}.sandbox.mason.dev` },
        { label: "Health check", icon: Activity, value: "/healthz" },
        { label: "Target port", icon: Network, value: "3000" },
        { label: "Task role", icon: Fingerprint, value: `${appId}-task-role` },
        { label: "Security group", icon: Shield, value: `${appId}-app-sg` },
      ]
    }
    if (tab === "backups") {
      return [
        { label: "State backups", icon: Database, value: "Managed by database layer" },
        { label: "Image backups", icon: Container, value: "Container registry lifecycle policy" },
        { label: "Log retention", icon: Clock, value: "14 days" },
      ]
    }
    return [
      { label: "Compute profile", icon: Server, value: resource.spec },
      { label: "Min tasks", icon: Minus, value: "2" },
      { label: "Max tasks", icon: Plus, value: "6" },
      { label: "Autoscaling", icon: Zap, value: "CPU and memory based" },
      { label: "Rolling deploy", icon: Rocket, value: "Enabled" },
    ]
  }

  if (tab === "status") {
    return [
      ...commonStatusRows,
      { label: "Resource status", icon: CircleDot, value: "Live" },
      { label: "Category", icon: Tag, value: family },
    ]
  }
  if (tab === "metrics") {
    return [
      { label: "Health score", icon: Activity, value: "99.9%" },
      { label: "Alerts", icon: AlertTriangle, value: "0 active" },
      { label: "Throughput", icon: Gauge, value: "Stable" },
      { label: "Saturation", icon: Zap, value: "Low" },
    ]
  }
  if (tab === "connection") {
    return [
      {
        label: "Depends on",
        icon: ArrowDownRight,
        value: inboundDependencies.length > 0 ? inboundDependencies.join(", ") : "None",
      },
      {
        label: "Links to",
        icon: ArrowUpRight,
        value: outboundDependencies.length > 0 ? outboundDependencies.join(", ") : "None",
      },
      { label: "Resource ID", icon: Fingerprint, value: resource.id },
      { label: "Namespace", icon: Boxes, value: `${appId}-sandbox` },
    ]
  }
  if (tab === "backups") {
    return [
      { label: "Backup policy", icon: Shield, value: "Inherited from platform default" },
      { label: "Retention", icon: Clock, value: "7 days" },
      { label: "Last verification", icon: CircleDot, value: "Pending (first deploy)" },
    ]
  }
  return [
    { label: "Type", icon: Server, value: resource.type },
    { label: "Spec", icon: Settings, value: resource.spec },
    {
      label: "Role",
      icon: Tag,
      value: resource.category === "primary" ? "Primary resource" : "Supporting resource",
    },
    { label: "Managed by", icon: Rocket, value: "Mason auto-configuration" },
  ]
}

function InspectorTable({ rows }: { rows: InspectorRow[] }) {
  return (
    <div className="divide-y divide-border/50">
      {rows.map((row, idx) => {
        const Icon = row.icon
        return (
          <div
            key={`${row.label}-${idx}`}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 py-2.5 text-sm"
          >
            <p className="flex items-center gap-1.5 text-muted-foreground">
              {Icon && <Icon className="size-4 shrink-0" />}
              {row.label}
            </p>
            <p className="flex items-center justify-end gap-1.5 truncate text-right">
              {(row.value === "Healthy" || row.value === "Available" || row.value === "Live") && (
                <span className="size-1.5 shrink-0 rounded-full bg-emerald-400/70" />
              )}
              {row.value}
            </p>
          </div>
        )
      })}
    </div>
  )
}

function ConfigPanel({ resource, onConfigChange }: { resource: Resource; onConfigChange: (updates: Partial<Resource>) => void }) {
  const config = getResourceTypeConfig(resource.type)
  const allFields = config.tabs.flatMap((t) => t.fields)
  const [values, setValues] = React.useState<Record<string, string | boolean>>({})

  // Reset values when resource or type changes
  React.useEffect(() => {
    const defaults: Record<string, string | boolean> = {}
    for (const field of allFields) {
      defaults[field.key] = field.defaultValue
    }
    setValues(defaults)
  }, [resource.id, resource.type])

  function handleChange(field: ConfigField, value: string | boolean) {
    const next = { ...values, [field.key]: value }
    setValues(next)

    // Rebuild spec from Overview tab fields
    const overviewTab = config.tabs.find((t) => t.label === "Overview")
    if (overviewTab) {
      const specParts: string[] = []
      for (const f of overviewTab.fields) {
        const v = next[f.key]
        if (typeof v === "string" && v) specParts.push(v)
      }
      if (specParts.length > 0) {
        onConfigChange({ spec: specParts.join(", ") })
      }
    }
  }

  return (
    <div className="divide-y divide-border/50 px-1">
      {config.tabs.map((tab) => (
        <div key={tab.label} className="py-4 first:pt-0">
          <p className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">{tab.label}</p>
          <div className="space-y-3">
            {tab.fields.map((field) => {
              const value = values[field.key]
              return (
                <div key={field.key}>
                  {field.control === "text" && (
                    <div className="space-y-1.5">
                      <Label htmlFor={field.key} className="text-xs">{field.label}</Label>
                      <Input
                        id={field.key}
                        value={typeof value === "string" ? value : ""}
                        onChange={(e) => handleChange(field, e.target.value)}
                      />
                    </div>
                  )}
                  {field.control === "select" && (
                    <div className="space-y-1.5">
                      <Label htmlFor={field.key} className="text-xs">{field.label}</Label>
                      <Select
                        value={typeof value === "string" ? value : ""}
                        onValueChange={(v) => handleChange(field, v)}
                      >
                        <SelectTrigger id={field.key} className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(field.options ?? []).map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {field.control === "toggle" && (
                    <div className="flex items-center justify-between py-1">
                      <Label htmlFor={field.key} className="text-xs">{field.label}</Label>
                      <Switch
                        id={field.key}
                        checked={Boolean(value)}
                        onCheckedChange={(checked) => handleChange(field, checked)}
                      />
                    </div>
                  )}
                  {field.control === "checkbox" && (
                    <div className="flex items-center gap-3 py-1">
                      <Checkbox
                        id={field.key}
                        checked={Boolean(value)}
                        onCheckedChange={(checked) => handleChange(field, checked === true)}
                      />
                      <Label htmlFor={field.key} className="text-xs">{field.label}</Label>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export function ResourcesTab({ app, appId, isActive }: { app: DemoApp; appId: string; isActive: boolean }) {
  const [resources, setResources] = useState<Resource[]>(app.resources)
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null)
  const [activeInspectorTab, setActiveInspectorTab] = useState<InspectorTabKey>("status")
  const [isInspectorOpen, setIsInspectorOpen] = useState(true)
  const [inspectorWidth, setInspectorWidth] = useState(380)
  const [isResizingInspector, setIsResizingInspector] = useState(false)
  const [viewMode, setViewMode] = useState<"canvas" | "list">("canvas")
  const [zoom, setZoom] = useState(1)
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>(() => {
    const map: Record<string, { x: number; y: number }> = {}
    for (const r of app.resources) {
      map[r.id] = r.position
    }
    return map
  })
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const hasCenteredRef = useRef(false)
  const [animationKey, setAnimationKey] = useState(0)

  // Undo/redo history
  type CanvasSnapshot = { resources: Resource[]; positions: Record<string, { x: number; y: number }> }
  const undoStack = useRef<CanvasSnapshot[]>([])
  const redoStack = useRef<CanvasSnapshot[]>([])

  function pushSnapshot() {
    undoStack.current.push({
      resources: [...resources],
      positions: { ...nodePositions },
    })
    redoStack.current = []
  }

  function undo() {
    const prev = undoStack.current.pop()
    if (!prev) return
    redoStack.current.push({
      resources: [...resources],
      positions: { ...nodePositions },
    })
    setResources(prev.resources)
    setNodePositions(prev.positions)
  }

  function redo() {
    const next = redoStack.current.pop()
    if (!next) return
    undoStack.current.push({
      resources: [...resources],
      positions: { ...nodePositions },
    })
    setResources(next.resources)
    setNodePositions(next.positions)
  }

  const [undoCount, setUndoCount] = useState(0)
  const [redoCount, setRedoCount] = useState(0)

  // Keep counts in sync for re-renders
  useEffect(() => {
    setUndoCount(undoStack.current.length)
    setRedoCount(redoStack.current.length)
  }, [resources, nodePositions])

  // Keyboard undo/redo
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey)) return
      if (e.key === "z" && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((e.key === "z" && e.shiftKey) || e.key === "y") {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  })

  // Add resource state
  const [addOpen, setAddOpen] = useState(false)

  const selectedResource = resources.find((r) => r.id === selectedResourceId)
  const inboundDependencies = resources
    .filter((resource) => resource.connections.includes(selectedResourceId ?? ""))
    .map((resource) => resource.name)
  const outboundDependencies =
    selectedResource?.connections
      .map((connectionId) => resources.find((resource) => resource.id === connectionId))
      .filter((resource) => Boolean(resource))
      .map((resource) => resource!.name) ?? []

  // Infer logical connections based on AWS architecture patterns
  function inferConnections(templateId: string, existingResources: Resource[]): string[] {
    const has = (type: string) => existingResources.find((r) => r.type.toLowerCase().includes(type.toLowerCase()))

    // Connection rules: new resource → connects to these existing types
    const rules: Record<string, string[]> = {
      "ec2": ["vpc", "security group", "ebs"],
      "ecs": ["load balancer", "rds", "elasticache", "secret"],
      "eks": ["vpc", "load balancer", "rds"],
      "rds": ["vpc", "security group"],
      "elasticache": ["vpc", "security group"],
      "alb": ["vpc", "ecs", "eks", "ec2"],
      "s3": ["cloudfront", "vpc endpoint"],
      "nat": ["vpc"],
      "sg": ["vpc"],
      "subnet": ["vpc", "route table"],
      "igw": ["vpc"],
      "route-table": ["vpc", "nat", "internet gateway"],
      "vpc-endpoint": ["vpc", "s3"],
      "ebs": ["ec2"],
      "secrets": ["ecs", "eks", "rds"],
    }

    const targetTypes = rules[templateId] ?? []
    const connections: string[] = []

    for (const targetType of targetTypes) {
      const match = has(targetType)
      if (match) connections.push(match.id)
    }

    return connections
  }

  function handleSelectTemplate(template: ResourceTemplate) {
    setAddOpen(false)
    pushSnapshot()

    // Immediately add to canvas with defaults
    const id = `${template.id}-${Date.now().toString(36)}`

    // Place new resource at the centre of the current viewport
    let newX = 300
    let newY = 200
    const container = canvasContainerRef.current
    if (container) {
      const rect = container.getBoundingClientRect()
      newX = (rect.width / 2 - pan.x) / zoom
      newY = (rect.height / 2 - pan.y) / zoom
    }
    // Jitter slightly so stacked adds don't overlap
    newX += (Math.random() - 0.5) * 60
    newY += (Math.random() - 0.5) * 60

    const basicParts: string[] = []
    for (const field of template.configFields) {
      if (field.advanced) continue
      if (typeof field.defaultValue === "string" && field.defaultValue) basicParts.push(field.defaultValue)
    }

    const connections = inferConnections(template.id, resources)

    const newResource: Resource = {
      id,
      name: template.name,
      type: template.type,
      category: template.category,
      icon: template.icon,
      monthlyCost: template.defaultCost,
      spec: basicParts.join(", ") || template.defaultSpec,
      position: { x: newX, y: newY },
      connections,
    }

    setResources((prev) => [...prev, newResource])
    setNodePositions((prev) => ({ ...prev, [id]: { x: newX, y: newY } }))
    setSelectedResourceId(id)
    setActiveInspectorTab("config")
    setIsInspectorOpen(true)
    setViewMode("canvas")
  }


  const handleSelectResource = useCallback((resourceId: string) => {
    setSelectedResourceId(resourceId)
    setActiveInspectorTab("status")
    setIsInspectorOpen(true)
  }, [])

  const handleInspectResource = useCallback((id: string) => {
    setSelectedResourceId(id)
    setActiveInspectorTab("status")
    setIsInspectorOpen(true)
  }, [])

  const handleRenameResource = useCallback((id: string) => {
    const resource = resources.find((r) => r.id === id)
    if (!resource) return
    const newName = window.prompt("Rename resource", resource.name)
    if (newName && newName !== resource.name) {
      pushSnapshot()
      setResources((prev) => prev.map((r) => (r.id === id ? { ...r, name: newName } : r)))
    }
  }, [resources])

  const handleDuplicateResource = useCallback((id: string) => {
    const resource = resources.find((r) => r.id === id)
    if (!resource) return
    pushSnapshot()
    const newId = `${resource.id}-copy-${Date.now().toString(36)}`
    const pos = nodePositions[id] ?? resource.position
    const newResource: Resource = {
      ...resource,
      id: newId,
      name: `${resource.name} (copy)`,
      position: { x: pos.x + 40, y: pos.y + 40 },
    }
    setResources((prev) => [...prev, newResource])
    setNodePositions((prev) => ({ ...prev, [newId]: newResource.position }))
    setSelectedResourceId(newId)
    setIsInspectorOpen(true)
  }, [resources, nodePositions])

  const handleDeleteResource = useCallback((id: string) => {
    pushSnapshot()
    setResources((prev) => prev.filter((r) => r.id !== id).map((r) => ({
      ...r,
      connections: r.connections.filter((c) => c !== id),
    })))
    setNodePositions((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    if (selectedResourceId === id) {
      setSelectedResourceId(null)
      setIsInspectorOpen(false)
    }
  }, [selectedResourceId])

  // Center nodes once when the tab becomes visible
  useEffect(() => {
    if (hasCenteredRef.current || !isActive) return
    const container = canvasContainerRef.current
    if (!container) return

    const rect = container.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    hasCenteredRef.current = true
    const nodeW = 200, nodeH = 96

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const r of resources) {
      const pos = nodePositions[r.id] ?? r.position
      minX = Math.min(minX, pos.x)
      minY = Math.min(minY, pos.y)
      maxX = Math.max(maxX, pos.x + nodeW)
      maxY = Math.max(maxY, pos.y + nodeH)
    }

    const clusterCenterX = (minX + maxX) / 2
    const clusterCenterY = (minY + maxY) / 2
    // Offset left to account for the inspector panel covering the right side
    const inspectorOffset = inspectorWidth / 2
    setPan({
      x: rect.width / 2 - clusterCenterX - inspectorOffset,
      y: rect.height / 2 - clusterCenterY,
    })
  }, [app, resources, nodePositions, isActive])

  // Re-trigger edge animations when tab becomes active
  useEffect(() => {
    if (isActive) {
      setAnimationKey((k) => k + 1)
    }
  }, [isActive])

  useEffect(() => {
    if (!isResizingInspector) return

    const minWidth = 280
    const maxWidth = 560

    function handleMouseMove(event: MouseEvent) {
      const nextWidth = window.innerWidth - event.clientX
      const clampedWidth = Math.min(Math.max(nextWidth, minWidth), maxWidth)
      setInspectorWidth(clampedWidth)
    }

    function handleMouseUp() {
      setIsResizingInspector(false)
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
  }, [isResizingInspector])

  return (
    <div className={isActive ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
      <div className="flex min-h-0 flex-1">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Floating controls */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-4">
          <div className="pointer-events-auto">
            <DropdownMenu open={addOpen} onOpenChange={setAddOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="default">
                  <Plus />
                  Add
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {resourceCatalog.map((group) => {
                  const GroupIcon = iconMap[group.icon] ?? Database
                  return (
                  <DropdownMenuSub key={group.label}>
                    <DropdownMenuSubTrigger>
                      <GroupIcon className="size-4 text-muted-foreground" />
                      {group.label}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent>
                        {group.items.map((template) => {
                          const Icon = iconMap[template.icon] ?? Database
                          return (
                            <DropdownMenuItem
                              key={template.id}
                              onClick={() => handleSelectTemplate(template)}
                            >
                              <Icon className="size-4 text-muted-foreground" />
                              {template.name}
                            </DropdownMenuItem>
                          )
                        })}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="pointer-events-auto flex items-center gap-0.5 rounded-lg border border-border/50 bg-secondary p-[3px]">
            {([{ key: "canvas", icon: LayoutGrid }, { key: "list", icon: List }] as const).map(({ key, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setViewMode(key)}
                className={`relative rounded-md px-1.5 py-1 transition-colors ${
                  viewMode === key ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {viewMode === key && (
                  <motion.div
                    layoutId="resources-view-toggle"
                    className="absolute inset-0 rounded-md bg-background shadow-sm"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <Icon className="relative z-10 size-4" />
              </button>
            ))}
          </div>
        </div>

        {/* Canvas view — always mounted, hidden via CSS */}
        <div ref={canvasContainerRef} className={`relative min-w-0 flex-1 ${viewMode !== "canvas" ? "hidden" : ""}`}>
          <InfraCanvas
            resources={resources}
            selectedResourceId={selectedResourceId ?? undefined}
            onSelectResource={handleSelectResource}
            positions={nodePositions}
            onPositionsChange={setNodePositions}
            zoom={zoom}
            onZoomChange={setZoom}
            pan={pan}
            onPanChange={setPan}
            animationKey={animationKey}
            onInspectResource={handleInspectResource}
            onRenameResource={handleRenameResource}
            onDuplicateResource={handleDuplicateResource}
            onDeleteResource={handleDeleteResource}
            onDeselectResource={() => setSelectedResourceId(null)}
          />
          {/* Canvas controls */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <ButtonGroup>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setZoom((z) => Math.min(Math.max(z - 0.1, 0.25), 2))}
                aria-label="Zoom out"
              >
                <Minus />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setZoom((z) => Math.min(Math.max(z + 0.1, 0.25), 2))}
                aria-label="Zoom in"
              >
                <Plus />
              </Button>
            </ButtonGroup>
            <ButtonGroup>
              <Button
                variant="secondary"
                size="icon"
                onClick={undo}
                disabled={undoCount === 0}
                aria-label="Undo"
              >
                <Undo2 />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={redo}
                disabled={redoCount === 0}
                aria-label="Redo"
              >
                <Redo2 />
              </Button>
            </ButtonGroup>
          </div>
        </div>

        {/* List view — always mounted, hidden via CSS */}
        <div className={`min-w-0 flex-1 overflow-y-auto px-6 py-24 ${viewMode !== "list" ? "hidden" : ""}`}>
          <div className="mx-auto max-w-lg space-y-6">
            <section>
              <h2 className="mb-3 text-base font-medium text-foreground">
                Primary Resources
              </h2>
              <div className="flex flex-col gap-2">
                {resources.filter((r) => r.category === "primary").map((resource) => {
                  const Icon = iconMap[resource.icon] ?? Database
                  return (
                    <div
                      key={resource.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-border/50 bg-card backdrop-blur-md p-4 shadow-sm transition-colors hover:border-muted-foreground/20 hover:bg-card-foreground/6"
                      onClick={() => handleSelectResource(resource.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          handleSelectResource(resource.id)
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${resource.name}`}
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border-border bg-card-foreground/5">
                        <Icon className="size-4 text-primary" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{resource.name}</span>
                        <span className="text-xs text-muted-foreground">{resource.type}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{resource.spec}</span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </div>
                  )
                })}
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-base font-medium text-foreground">
                Supporting Infrastructure
              </h2>
              <div className="flex flex-col gap-2">
                {resources.filter((r) => r.category === "secondary").map((resource) => {
                  const Icon = iconMap[resource.icon] ?? Database
                  return (
                    <div
                      key={resource.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-border/50 bg-card backdrop-blur-md p-4 shadow-sm transition-colors hover:border-muted-foreground/20 hover:bg-card-foreground/6"
                      onClick={() => handleSelectResource(resource.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          handleSelectResource(resource.id)
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${resource.name}`}
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border-border bg-card-foreground/5">
                        <Icon className="size-4 text-primary" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{resource.name}</span>
                        <span className="text-xs text-muted-foreground">{resource.type}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{resource.spec}</span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        </div>

        </div>
        {/* Inspector — shared across both views */}
        <AnimatePresence>
        {isInspectorOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: inspectorWidth, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative flex shrink-0 flex-col overflow-hidden border-l border-border/50"
          >
            <button
              aria-label="Resize panel"
              onMouseDown={(event) => {
                event.preventDefault()
                setIsResizingInspector(true)
              }}
              className="absolute -left-1 top-0 h-full w-2 cursor-col-resize"
            />
            {selectedResource ? (
              <div className="flex min-h-0 flex-1 flex-col text-sm">
                <div className="shrink-0 space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
                        {(() => {
                          const Icon = iconMap[selectedResource.icon] ?? Database
                          return <Icon className="size-4 text-primary" />
                        })()}
                      </div>
                      <h2 className="text-base font-medium">{selectedResource.name}</h2>
                    </div>
                    <button
                      onClick={() => { setIsInspectorOpen(false); setSelectedResourceId(null) }}
                      className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      aria-label="Close panel"
                    >
                      <X className="size-5" />
                    </button>
                  </div>

                  <div className="overflow-auto border-b border-border/50">
                    <div className="relative inline-flex min-w-full items-center gap-1">
                      {inspectorTabs.map((tab, idx) => {
                        const isFirst = idx === 0
                        return (
                          <button
                            key={tab.key}
                            onClick={() => setActiveInspectorTab(tab.key)}
                            className={`relative py-2.5 text-sm transition-colors ${isFirst ? "pr-1" : "px-1"} ${
                              activeInspectorTab === tab.key
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {tab.label}
                            {activeInspectorTab === tab.key && (
                              <motion.div
                                layoutId="inspector-tab-indicator"
                                className={`absolute bottom-0 ${isFirst ? "left-0" : "left-1"} right-1 h-px bg-foreground`}
                                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                              />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className={`flex-1 overflow-y-auto px-4 pb-4 ${activeInspectorTab === "config" ? "pt-1.5" : "pt-0"}`}>
                {activeInspectorTab === "config" ? (
                  <ConfigPanel
                    resource={selectedResource}
                    onConfigChange={(updates) => {
                      pushSnapshot()
                      setResources((prev) => prev.map((r) => r.id === selectedResource.id ? { ...r, ...updates } : r))
                    }}
                  />
                ) : (
                  <InspectorTable
                    rows={getInspectorRows(
                      selectedResource,
                      activeInspectorTab,
                      appId,
                      inboundDependencies,
                      outboundDependencies,
                    )}
                  />
                )}
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col">
                <div className="flex justify-end p-3">
                  <button
                    onClick={() => { setIsInspectorOpen(false); setSelectedResourceId(null) }}
                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Close panel"
                  >
                    <X className="size-5" />
                  </button>
                </div>
                <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-6 pb-16">
                  <MousePointerClick className="size-6 text-muted-foreground" strokeWidth={1.5} />
                  <p className="text-center text-sm font-medium text-muted-foreground">No resource selected</p>
                  <p className="text-center text-xs text-muted-foreground/70">Click a resource on the canvas to inspect its configuration and status.</p>
                </div>
              </div>
            )}
          </motion.aside>
        )}
        </AnimatePresence>
      </div>

    </div>
  )
}
