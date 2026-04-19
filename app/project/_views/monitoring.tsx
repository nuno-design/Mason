"use client"

import { Badge } from "@/components/ui/badge"
import { type DemoApp } from "@/lib/data/apps"
import { getResourceMetrics, getResourceHealth } from "@/lib/data/mock-monitoring"
import { motion } from "framer-motion"
import { useCountUp } from "@/hooks/use-count-up"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Box,
  CircleDollarSign,
  Container,
  Database,
  Globe,
  HardDrive,
  MemoryStick,
  Minus,
  Network,
  RefreshCw,
  Shield,
  Zap,
} from "lucide-react"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Activity, Container, Database, Globe, HardDrive, MemoryStick, Network, Shield, Zap,
}

function TrendIndicator({ trend, percent }: { trend: "up" | "down" | "stable"; percent: number }) {
  if (trend === "stable" || percent === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
        <Minus className="size-3" />
        stable
      </span>
    )
  }
  if (trend === "up") {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-emerald-400/70">
        <ArrowUp className="size-3" />
        {percent}%
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-xs text-amber-300/70">
      <ArrowDown className="size-3" />
      {percent}%
    </span>
  )
}

function statusDotClass(status: string) {
  switch (status) {
    case "healthy": return "bg-emerald-400/70"
    case "degraded": return "bg-amber-300/70"
    case "down": return "bg-red-400/70"
    default: return "bg-muted-foreground"
  }
}

export function MonitoringTab({ app }: { app: DemoApp }) {
  const resourceMetrics = useMemo(() => getResourceMetrics(app), [app])
  const resourceHealth = useMemo(() => getResourceHealth(app), [app])
  const [selectedResource, setSelectedResource] = useState<string | null>(null)

  const activeResource = selectedResource ?? app.resources[0]?.id ?? null
  const activeMetrics = activeResource ? resourceMetrics[activeResource] : null
  const activeInfo = app.resources.find((r) => r.id === activeResource)
  const activeHealth = resourceHealth.find((h) => h.resourceId === activeResource)
  const uptimeNum = parseFloat(activeHealth?.uptime ?? "100")
  const animatedUptime = useCountUp(uptimeNum)
  const animatedCost = useCountUp(activeInfo?.monthlyCost ?? 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <div className="shrink-0">
        <motion.div
          className="mx-auto max-w-5xl px-8 pt-10"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-normal tracking-tight">Monitoring</h1>
              <p className="mt-1 text-sm text-muted-foreground">Resource metrics and health status</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Last synced 2 min ago</span>
              <Button variant="outline" size="default">
                <RefreshCw className="size-4" />
                Sync
              </Button>
            </div>
          </div>

          {/* Resource selector */}
          <div className="relative mt-4 flex items-center gap-1 border-b border-border/50">
            {app.resources.map((r, idx) => {
              const Icon = iconMap[r.icon] ?? Database
              const isActive = activeResource === r.id
              const isFirst = idx === 0
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedResource(r.id)}
                  className={`relative flex items-center gap-1.5 py-2.5 text-sm transition-colors ${isFirst ? "pr-2" : "px-2"} ${
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  {r.name}
                  {isActive && (
                    <motion.div
                      layoutId="monitoring-tab-indicator"
                      className={`absolute -bottom-px ${isFirst ? "left-0" : "left-2"} right-2 h-px bg-foreground`}
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-8 py-6">
          {activeInfo && (
            <>
            <div className="grid grid-cols-3 gap-3">
              {/* Uptime */}
              {activeHealth && (
                <div className="rounded-lg border border-border/50 bg-card p-5">
                  <div className="flex items-center gap-1.5">
                    <Activity className="size-4 text-muted-foreground" />
                    <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Uptime</span>
                  </div>
                  <p className="mt-4 text-2xl font-normal tabular-nums">{animatedUptime}%</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">Checked {activeHealth.lastCheck}</p>
                </div>
              )}

              {/* Status */}
              <div className="rounded-lg border border-border/50 bg-card p-5">
                <div className="flex items-center gap-1.5">
                  <Box className="size-4 text-muted-foreground" />
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Status</span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className={`size-2 rounded-full ${statusDotClass(activeHealth?.status ?? "healthy")}`} />
                  <p className="text-2xl font-normal capitalize">{activeHealth?.status ?? "Healthy"}</p>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{activeInfo.type}</p>
              </div>

              {/* Cost */}
              <div className="rounded-lg border border-border/50 bg-card p-5">
                <div className="flex items-center gap-1.5">
                  <CircleDollarSign className="size-4 text-muted-foreground" />
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Monthly Cost</span>
                </div>
                <p className="mt-4 text-2xl font-normal tabular-nums">${animatedCost}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{activeInfo.spec}</p>
              </div>

            </div>

            {/* Metric charts */}
            {activeMetrics && activeMetrics.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3">
              {activeMetrics.map((m, mi) => {
                // Generate deterministic sparkline data
                const points = 24
                const data: number[] = []
                let seed = mi * 1000 + (activeResource?.charCodeAt(0) ?? 0)
                for (let i = 0; i < points; i++) {
                  seed = (seed * 16807 + 7) % 2147483647
                  const noise = (seed % 100) / 100
                  const base = m.max > 0 ? m.current / m.max : 0.5
                  data.push(Math.max(0, Math.min(1, base + (noise - 0.5) * 0.3)))
                }

                const w = 400
                const h = 80
                const pathD = data
                  .map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (points - 1)) * w} ${h - v * h * 0.85 - h * 0.05}`)
                  .join(" ")
                const areaD = `${pathD} L ${w} ${h} L 0 ${h} Z`

                return (
                  <motion.div
                    key={m.label}
                    className={`rounded-lg border border-border/50 bg-card p-5 ${mi === activeMetrics.length - 1 && activeMetrics.length % 2 !== 0 ? "col-span-2" : ""}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: mi * 0.08 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{m.label}</span>
                      <TrendIndicator trend={m.trend} percent={m.trendPercent} />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-xl font-normal tabular-nums">{m.current}</span>
                      {m.unit && <span className="text-sm text-muted-foreground">{m.unit}</span>}
                      {m.max > 0 && <span className="text-xs text-muted-foreground">/ {m.max} {m.unit}</span>}
                    </div>
                    <div className="mt-3">
                      <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id={`grad-${mi}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                          </linearGradient>
                          <clipPath id={`clip-${mi}`}>
                            <rect x="0" y="0" width={w} height={h}>
                              <animate attributeName="width" from="0" to={w} dur="0.6s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1" />
                            </rect>
                          </clipPath>
                        </defs>
                        <g clipPath={`url(#clip-${mi})`}>
                          <path d={areaD} fill={`url(#grad-${mi})`} className="text-foreground" />
                          <path d={pathD} fill="none" stroke="currentColor" strokeWidth="2" className="text-foreground/40" />
                        </g>
                      </svg>
                    </div>
                  </motion.div>
                )
              })}
              </div>
            )}
          </>
          )}
        </div>
      </div>
    </div>
  )
}
