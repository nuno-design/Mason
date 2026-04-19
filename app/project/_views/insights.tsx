"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { type DemoApp } from "@/lib/data/apps"
import { getInsights } from "@/lib/data/mock-insights"
import { motion } from "framer-motion"
import { useMemo, useState } from "react"
import {
  Activity,
  CheckCircle2,
  CircleDollarSign,
  Container,
  Database,
  Gauge,
  GitCompareArrows,
  Globe,
  HardDrive,
  MemoryStick,
  Network,
  RefreshCw,
  Shield,
  Wrench,
  X,
  Zap,
} from "lucide-react"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Activity, Container, Database, Globe, HardDrive, MemoryStick, Network, Shield, Zap,
}

type CategoryFilter = "all" | "security" | "cost" | "reliability" | "performance" | "drift"
type StatusFilter = "all" | "open" | "resolved" | "dismissed"

function categoryIcon(cat: string) {
  switch (cat) {
    case "security": return Shield
    case "cost": return CircleDollarSign
    case "reliability": return Activity
    case "performance": return Gauge
    case "drift": return GitCompareArrows
    default: return Zap
  }
}

function categoryLabel(cat: string) {
  switch (cat) {
    case "security": return "Security"
    case "cost": return "Cost"
    case "reliability": return "Reliability"
    case "performance": return "Performance"
    case "drift": return "Drift"
    default: return cat
  }
}

function severityLabel(sev: string) {
  switch (sev) {
    case "critical": return "Critical"
    case "warning": return "Warning"
    case "optimization": return "Optimization"
    default: return "Info"
  }
}

function severityDotClass(sev: string) {
  switch (sev) {
    case "critical": return "bg-red-400/70"
    case "warning": return "bg-amber-300/70"
    case "optimization": return "bg-blue-400/70"
    default: return "bg-muted-foreground"
  }
}

export function InsightsTab({ app }: { app: DemoApp }) {
  const insights = useMemo(() => getInsights(app), [app])
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all")
  const [activeStatus, setActiveStatus] = useState<StatusFilter>("open")

  const openCount = insights.filter((i) => i.status === "open").length
  const resolvedCount = insights.filter((i) => i.status === "resolved").length

  const filtered = useMemo(() => {
    return insights.filter((i) => {
      if (activeCategory !== "all" && i.category !== activeCategory) return false
      if (activeStatus !== "all" && i.status !== activeStatus) return false
      return true
    })
  }, [insights, activeCategory, activeStatus])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const i of insights) {
      counts[i.category] = (counts[i.category] ?? 0) + 1
    }
    return counts
  }, [insights])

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
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl font-normal tracking-tight">Insights</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Security, cost, reliability, and drift analysis
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-muted-foreground">Last synced 2 min ago</span>
              <Button variant="outline" size="default">
                <RefreshCw className="size-4" />
                Sync
              </Button>
              <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-secondary p-[3px]">
                {(["open", "resolved"] as StatusFilter[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setActiveStatus(s)}
                    className={`relative rounded-md px-2.5 py-1 text-xs transition-colors ${
                      activeStatus === s ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {activeStatus === s && (
                      <motion.div
                        layoutId="insights-status-indicator"
                        className="absolute inset-0 rounded-md bg-background shadow-sm"
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Category filter */}
          <div className="relative mt-4 flex items-center gap-1 border-b border-border/50">
            {(["all", "security", "cost", "reliability", "performance", "drift"] as CategoryFilter[]).map((cat, idx) => {
              const CatIcon = cat === "all" ? Zap : categoryIcon(cat)
              const isFirst = idx === 0
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative flex items-center gap-1.5 py-2.5 text-sm transition-colors ${isFirst ? "pr-2" : "px-2"} ${
                    activeCategory === cat
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <CatIcon className="size-4" />
                  {cat === "all" ? "All" : categoryLabel(cat)}
                  {activeCategory === cat && (
                    <motion.div
                      layoutId="insights-tab-indicator"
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

      {/* Insights list */}
      <div className="flex-1 overflow-y-auto">
        <motion.div
          className="mx-auto max-w-5xl px-8 py-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
        >
          <div className="rounded-lg border border-border/50 bg-card">
            <div className="divide-y divide-border/50">
              {filtered.map((insight, i) => {
                const CatIcon = categoryIcon(insight.category)
                const isResolved = insight.status === "resolved"
                return (
                  <motion.div
                    key={insight.id}
                    className={`flex items-center gap-4 px-5 py-3.5 ${isResolved ? "opacity-50" : ""}`}
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-sm">{insight.title}</span>
                      <p className="mt-0.5 text-xs text-muted-foreground">{insight.description}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                      <Badge variant="outline" className="gap-1.5 text-xs">
                        <CatIcon className="size-3" />
                        {categoryLabel(insight.category)}
                      </Badge>
                      <Badge variant="outline" className="gap-1.5 text-xs">
                        <span className={`size-1.5 rounded-full ${severityDotClass(insight.severity)}`} />
                        {severityLabel(insight.severity)}
                      </Badge>
                      {isResolved ? (
                        <Badge variant="outline" className="gap-1.5 text-xs">
                          <CheckCircle2 className="size-4 text-emerald-400/70" />
                          Resolved
                        </Badge>
                      ) : (
                        <Button variant="outline" size="sm">
                          <Wrench className="size-4" />
                          {insight.action === "No action needed" ? "Dismiss" : "Fix"}
                        </Button>
                      )}
                    </div>
                  </motion.div>
                )
              })}
              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-1.5 py-12">
                  <CheckCircle2 className="size-8 text-muted-foreground/50" />
                  <p className="text-sm font-medium text-muted-foreground">No insights match the current filters</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
