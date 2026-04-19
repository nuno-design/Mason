"use client"

import { InfraNode } from "@/components/infra-node"
import { type Resource } from "@/lib/data/apps"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

type Position = { x: number; y: number }

type InfraCanvasProps = {
  resources: Resource[]
  selectedResourceId?: string
  onSelectResource: (resourceId: string) => void
  positions: Record<string, Position>
  onPositionsChange: (positions: Record<string, Position>) => void
  zoom: number
  onZoomChange: (zoom: number) => void
  pan: Position
  onPanChange: (pan: Position) => void
  /** Change this value to re-trigger edge draw animations */
  animationKey?: number
  onInspectResource?: (id: string) => void
  onRenameResource?: (id: string) => void
  onDuplicateResource?: (id: string) => void
  onDeleteResource?: (id: string) => void
  onDeselectResource?: () => void
}

const MIN_ZOOM = 0.25
const MAX_ZOOM = 2
const ZOOM_SENSITIVITY = 0.003
const PAN_DAMPING = 0.6

function clampZoom(z: number) {
  return Math.min(Math.max(z, MIN_ZOOM), MAX_ZOOM)
}

function getNodeCenter(pos: Position): { cx: number; cy: number } {
  const nodeWidth = 200
  const nodeHeight = 96
  return { cx: pos.x + nodeWidth / 2, cy: pos.y + nodeHeight / 2 }
}

/** Derive a short connection label from the two resource types */
function getEdgeLabel(fromType: string, toType: string): string {
  const f = fromType.toLowerCase()
  const t = toType.toLowerCase()

  // Database connections
  if (t.includes("rds") || t.includes("postgres") || t.includes("mysql") || t.includes("database")) return "tcp/5432"
  if (t.includes("elasticache") || t.includes("redis")) return "tcp/6379"

  // Load balancer
  if (t.includes("load balancer") || t.includes("alb")) return "HTTPS"
  if (f.includes("load balancer") || f.includes("alb")) return "HTTP/80"

  // Storage
  if (t.includes("s3") || t.includes("bucket")) return "HTTPS"
  if (t.includes("ebs") || t.includes("volume")) return "block I/O"

  // Network
  if (t.includes("vpc")) return "private"
  if (t.includes("security group")) return "rules"
  if (t.includes("nat")) return "outbound"
  if (t.includes("internet gateway") || t.includes("igw")) return "public"
  if (t.includes("cloudfront")) return "CDN"
  if (t.includes("vpc endpoint")) return "private link"

  // Secrets
  if (t.includes("secret")) return "env"

  // Compute
  if (t.includes("ecs") || t.includes("fargate") || t.includes("ec2") || t.includes("eks")) return "traffic"

  // IAM
  if (t.includes("iam")) return "assume"

  return ""
}

type EdgeData = {
  from: Position
  to: Position
  key: string
  fromId: string
  toId: string
  label: string
}

function EdgePath({
  from,
  to,
  index,
  label,
  highlighted,
}: {
  from: Position
  to: Position
  index: number
  label: string
  highlighted: boolean
}) {
  const { cx: x1, cy: y1 } = getNodeCenter(from)
  const { cx: x2, cy: y2 } = getNodeCenter(to)
  const pathRef = useRef<SVGPathElement>(null)
  const [pathLength, setPathLength] = useState(0)

  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`

  useEffect(() => {
    if (pathRef.current) {
      setPathLength(pathRef.current.getTotalLength())
    }
  }, [d])

  const drawDelay = 0.4 + index * 0.08
  const dashFlowDelay = drawDelay + 0.6

  return (
    <g className="group/edge">
      {/* Invisible wide hit area for hover */}
      <path
        d={d}
        fill="none"
        stroke="transparent"
        strokeWidth={20}
        style={{ pointerEvents: "stroke", cursor: "default" }}
      />

      {/* Visible dotted line — grows from source to target */}
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke="var(--color-muted-foreground)"
        strokeWidth={1}
        strokeOpacity={highlighted ? 0.9 : 0.3}
        strokeDasharray="4 4"
        strokeLinecap="round"
        style={{
          pointerEvents: "none",
          transition: "stroke-opacity 0.15s ease-in-out",
          clipPath: pathLength > 0 ? undefined : "inset(0 100% 0 0)",
          animation: pathLength > 0
            ? `edge-reveal 0.6s ease-out ${drawDelay}s both, dash-flow 0.45s linear infinite ${drawDelay + 0.6}s`
            : undefined,
        }}
      />

      {/* Connection label — hidden by default, shown on hover */}
      {label && (
        <text
          x={midX}
          y={midY - 6}
          textAnchor="middle"
          className="select-none opacity-0 transition-opacity duration-150 group-hover/edge:opacity-100"
          style={{
            fontSize: 9,
            fontFamily: "var(--font-mono, monospace)",
            fill: "var(--color-muted-foreground)",
            pointerEvents: "none",
          }}
        >
          {label}
        </text>
      )}
    </g>
  )
}

export function InfraCanvas({
  resources,
  selectedResourceId,
  onSelectResource,
  positions,
  onPositionsChange,
  zoom,
  onZoomChange,
  pan,
  onPanChange,
  animationKey = 0,
  onInspectResource,
  onRenameResource,
  onDuplicateResource,
  onDeleteResource,
  onDeselectResource,
}: InfraCanvasProps) {
  const [hoveredResourceId, setHoveredResourceId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isPanning = useRef(false)
  const didPan = useRef(false)
  const mouseDownPos = useRef({ x: 0, y: 0 })
  const panStart = useRef({ x: 0, y: 0 })
  const positionsRef = useRef(positions)
  positionsRef.current = positions
  const panRef = useRef(pan)
  panRef.current = pan
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom

  const handleDrag = useCallback(
    (id: string, x: number, y: number) => {
      onPositionsChange({ ...positionsRef.current, [id]: { x, y } })
    },
    [onPositionsChange],
  )

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    function handleWheel(e: WheelEvent) {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) {
        const z = zoomRef.current
        const p = panRef.current
        const delta = -e.deltaY * ZOOM_SENSITIVITY
        const nextZoom = clampZoom(z + delta)
        const rect = el!.getBoundingClientRect()
        const cx = e.clientX - rect.left
        const cy = e.clientY - rect.top
        const scale = nextZoom / z
        onPanChange({
          x: cx - scale * (cx - p.x),
          y: cy - scale * (cy - p.y),
        })
        onZoomChange(nextZoom)
      } else {
        const p = panRef.current
        onPanChange({
          x: p.x - e.deltaX * PAN_DAMPING,
          y: p.y - e.deltaY * PAN_DAMPING,
        })
      }
    }

    function handleMouseDown(e: MouseEvent) {
      const target = e.target as HTMLElement
      const isCanvas = target === el || target.parentElement === el
      if (e.button === 1 || (e.button === 0 && isCanvas)) {
        e.preventDefault()
        isPanning.current = true
        didPan.current = false
        mouseDownPos.current = { x: e.clientX, y: e.clientY }
        panStart.current = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y }
        el!.style.cursor = "grabbing"
      }
    }

    function handleMouseMove(e: MouseEvent) {
      if (!isPanning.current) return
      const dx = e.clientX - mouseDownPos.current.x
      const dy = e.clientY - mouseDownPos.current.y
      if (dx * dx + dy * dy > 9) didPan.current = true
      onPanChange({
        x: e.clientX - panStart.current.x,
        y: e.clientY - panStart.current.y,
      })
    }

    function handleMouseUp() {
      if (isPanning.current) {
        if (!didPan.current) {
          onDeselectResource?.()
        }
        isPanning.current = false
        didPan.current = false
        el!.style.cursor = ""
      }
    }

    // Prevent browser back/forward swipe gestures
    function preventGesture(e: Event) { e.preventDefault() }
    function preventTouchMove(e: TouchEvent) { if (e.touches.length <= 2) e.preventDefault() }

    el.addEventListener("wheel", handleWheel, { passive: false })
    el.addEventListener("mousedown", handleMouseDown)
    el.addEventListener("gesturestart", preventGesture)
    el.addEventListener("gesturechange", preventGesture)
    el.addEventListener("gestureend", preventGesture)
    el.addEventListener("touchmove", preventTouchMove, { passive: false })
    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    // Set overscroll-behavior on html to prevent browser navigation
    const html = document.documentElement
    const prevOverscroll = html.style.overscrollBehaviorX
    html.style.overscrollBehaviorX = "none"

    return () => {
      el.removeEventListener("wheel", handleWheel)
      el.removeEventListener("mousedown", handleMouseDown)
      el.removeEventListener("gesturestart", preventGesture)
      el.removeEventListener("gesturechange", preventGesture)
      el.removeEventListener("gestureend", preventGesture)
      el.removeEventListener("touchmove", preventTouchMove)
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
      html.style.overscrollBehaviorX = prevOverscroll
    }
  }, [onPanChange, onZoomChange])

  // Build resource lookup for label generation
  const resourceMap = useMemo(() => {
    const map: Record<string, Resource> = {}
    for (const r of resources) map[r.id] = r
    return map
  }, [resources])

  const edges: EdgeData[] = []
  for (const r of resources) {
    for (const targetId of r.connections) {
      const fromPos = positions[r.id]
      const toPos = positions[targetId]
      const target = resourceMap[targetId]
      if (fromPos && toPos && target) {
        edges.push({
          from: fromPos,
          to: toPos,
          key: `${r.id}-${targetId}`,
          fromId: r.id,
          toId: targetId,
          label: getEdgeLabel(r.type, target.type),
        })
      }
    }
  }

  // Compute which nodes are directly connected to the selected node
  const connectedIds = useMemo(() => {
    if (!selectedResourceId) return null
    const ids = new Set<string>()
    ids.add(selectedResourceId)
    for (const r of resources) {
      if (r.id === selectedResourceId) {
        for (const cid of r.connections) ids.add(cid)
      }
      if (r.connections.includes(selectedResourceId)) {
        ids.add(r.id)
      }
    }
    return ids
  }, [selectedResourceId, resources])

  const hoveredConnectedIds = useMemo(() => {
    if (!hoveredResourceId || hoveredResourceId === selectedResourceId) return null
    const ids = new Set<string>()
    ids.add(hoveredResourceId)
    for (const r of resources) {
      if (r.id === hoveredResourceId) {
        for (const cid of r.connections) ids.add(cid)
      }
      if (r.connections.includes(hoveredResourceId)) {
        ids.add(r.id)
      }
    }
    return ids
  }, [hoveredResourceId, selectedResourceId, resources])

  // Dot grid as CSS background on the container — synced to pan/zoom mathematically
  const dotSpacing = 24 * zoom
  const bgSize = `${dotSpacing}px ${dotSpacing}px`
  const bgPosX = pan.x % dotSpacing
  const bgPosY = pan.y % dotSpacing
  const bgPos = `${bgPosX}px ${bgPosY}px`

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-background touch-none"
      style={{
        backgroundImage: `radial-gradient(circle, color-mix(in oklch, var(--color-muted-foreground) 20%, transparent) 1px, transparent 1px)`,
        backgroundSize: bgSize,
        backgroundPosition: bgPos,
        overscrollBehavior: "none",
      }}
    >
      {/* CSS animation for dashed flow */}
      <style>{`
        @keyframes dash-flow {
          to { stroke-dashoffset: -8; }
        }
        @keyframes edge-reveal {
          from { clip-path: inset(0 100% 0 0); }
          to { clip-path: inset(0 0% 0 0); }
        }
      `}</style>

      {/* Single transform layer — everything inside moves together */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {/* Edges SVG */}
        <svg
          className="pointer-events-none absolute left-0 top-0"
          width="2000"
          height="2000"
          style={{ overflow: "visible" }}
        >
          {edges.map((edge, i) => {
            const selectedHighlight = connectedIds
              ? connectedIds.has(edge.fromId) && connectedIds.has(edge.toId)
              : false
            const hoverHighlight = hoveredConnectedIds
              ? hoveredConnectedIds.has(edge.fromId) && hoveredConnectedIds.has(edge.toId)
              : false
            return (
              <EdgePath
                key={`${edge.key}-${animationKey}`}
                from={edge.from}
                to={edge.to}
                index={i}
                label={edge.label}
                highlighted={selectedHighlight || hoverHighlight}
              />
            )
          })}
        </svg>

        {/* Nodes */}
        {resources.map((resource, i) => {
          const dimmed = connectedIds ? !connectedIds.has(resource.id) : false
          return (
            <InfraNode
              key={`${resource.id}-${animationKey}`}
              resource={resource}
              index={i}
              position={positions[resource.id] ?? resource.position}
              onDrag={handleDrag}
              isSelected={resource.id === selectedResourceId}
              dimmed={dimmed}
              onSelect={onSelectResource}
              onHover={setHoveredResourceId}
              onHoverEnd={() => setHoveredResourceId(null)}
              onInspect={onInspectResource}
              onRename={onRenameResource}
              onDuplicate={onDuplicateResource}
              onDelete={onDeleteResource}
            />
          )
        })}
      </div>
    </div>
  )
}
