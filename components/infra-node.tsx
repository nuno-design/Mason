"use client"

import { type Resource } from "@/lib/data/apps"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import {
  Activity,
  ArrowUpRight,
  Container,
  Copy,
  Database,
  Globe,
  HardDrive,
  Inbox,
  Info,
  MemoryStick,
  Network,
  Pencil,
  Shield,
  Trash2,
  Zap,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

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

type InfraNodeProps = {
  resource: Resource
  index: number
  position: { x: number; y: number }
  onDrag: (id: string, x: number, y: number) => void
  isSelected: boolean
  dimmed?: boolean
  onSelect: (id: string) => void
  onHover?: (id: string) => void
  onHoverEnd?: () => void
  onInspect?: (id: string) => void
  onRename?: (id: string) => void
  onDuplicate?: (id: string) => void
  onDelete?: (id: string) => void
}

export function InfraNode({
  resource,
  index,
  position,
  onDrag,
  isSelected,
  dimmed = false,
  onSelect,
  onHover,
  onHoverEnd,
  onInspect,
  onRename,
  onDuplicate,
  onDelete,
}: InfraNodeProps) {
  const Icon = iconMap[resource.icon] ?? Database
  const isDragging = useRef(false)
  const [isDraggingState, setIsDraggingState] = useState(false)
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 })
  const [mounted, setMounted] = useState(false)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const nodeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Close context menu on outside click or escape
  useEffect(() => {
    if (!contextMenu) return
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextMenu(null)
    }
    window.addEventListener("mousedown", handleClick)
    window.addEventListener("keydown", handleKey)
    return () => {
      window.removeEventListener("mousedown", handleClick)
      window.removeEventListener("keydown", handleKey)
    }
  }, [contextMenu])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return
    e.stopPropagation()

    // Find the zoom scale from the canvas transform parent
    const transformLayer = nodeRef.current?.parentElement
    const zoom = transformLayer
      ? parseFloat(transformLayer.style.transform?.match(/scale\(([^)]+)\)/)?.[1] ?? "1")
      : 1

    isDragging.current = false
    dragStart.current = { x: e.clientX, y: e.clientY, posX: position.x, posY: position.y }

    const handleMouseMove = (ev: MouseEvent) => {
      const dx = (ev.clientX - dragStart.current.x) / zoom
      const dy = (ev.clientY - dragStart.current.y) / zoom
      if (!isDragging.current && (dx * dx + dy * dy > 4)) {
        isDragging.current = true
        setIsDraggingState(true)
      }
      if (isDragging.current) {
        onDrag(resource.id, dragStart.current.posX + dx, dragStart.current.posY + dy)
      }
    }

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
      if (!isDragging.current) {
        onSelect(resource.id)
      }
      isDragging.current = false
      setIsDraggingState(false)
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)
  }, [position.x, position.y, onDrag, onSelect, resource.id])

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const menuItems = [
    { label: "Inspect", icon: Info, action: () => onInspect?.(resource.id) },
    { label: "Rename", icon: Pencil, action: () => onRename?.(resource.id) },
    { label: "Duplicate", icon: Copy, action: () => onDuplicate?.(resource.id) },
    { type: "separator" as const },
    { label: "Delete", icon: Trash2, action: () => onDelete?.(resource.id), variant: "destructive" as const },
  ]

  return (
    <motion.div
      ref={nodeRef}
      className={cn(
        "absolute flex w-[200px] flex-col rounded-xl border border-border/50 bg-card backdrop-blur-md p-3.5 shadow-sm select-none hover:border-muted-foreground/30 hover:shadow-lg hover:bg-card-foreground/6",
        isDraggingState ? "cursor-grabbing" : "cursor-pointer",
        isSelected && "border-muted-foreground/30 shadow-lg bg-card-foreground/6",
        dimmed && "opacity-60",
      )}
      style={{ left: position.x, top: position.y }}
      onMouseDown={handleMouseDown}
      onMouseEnter={() => onHover?.(resource.id)}
      onMouseLeave={() => onHoverEnd?.()}
      onContextMenu={handleContextMenu}
      initial={false}
      animate={{
        opacity: mounted ? 1 : 0,
        filter: mounted ? "blur(0px)" : "blur(8px)",
        scale: mounted ? 1 : 0.97,
      }}
      transition={{
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
        delay: mounted ? index * 0.08 : 0,
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-muted-foreground/6 backdrop-blur-sm bg-foreground/4">
          <Icon className="size-[16px] text-primary" />
        </div>
        <span className="relative mt-0.5 flex size-1.5 items-center justify-center">
          {isSelected && <span className="absolute size-2 animate-ping rounded-full bg-emerald-400/30" style={{ animationDuration: "2s" }} />}
          <span className="absolute size-1.5 rounded-full bg-emerald-400/80" />
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-0.5 whitespace-nowrap">
        <span className="text-sm font-medium">{resource.name}</span>
        <span className="text-xs text-muted-foreground">{resource.type}</span>
      </div>

      {contextMenu && createPortal(
        <div
          ref={menuRef}
          className="fixed z-999 min-w-36 overflow-hidden rounded-lg bg-popover p-2 text-popover-foreground shadow-md ring-1 ring-border animate-in fade-in-0 zoom-in-95 duration-100"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          {menuItems.map((item, i) =>
            "type" in item && item.type === "separator" ? (
              <div key={i} className="-mx-2 my-2 h-px bg-border" />
            ) : (
              <button
                key={item.label}
                className={cn(
                  "flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm text-muted-foreground outline-hidden select-none hover:bg-popover-foreground/5 hover:text-foreground",
                  item.variant === "destructive" && "text-destructive hover:bg-popover-foreground/5 hover:text-destructive",
                )}
                onClick={(e) => {
                  e.stopPropagation()
                  setContextMenu(null)
                  item.action?.()
                }}
              >
                {item.icon && <item.icon className="size-4" />}
                {item.label}
              </button>
            ),
          )}
        </div>,
        document.body,
      )}
    </motion.div>
  )
}
