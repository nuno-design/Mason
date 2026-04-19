"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MiniBrowser } from "@/components/mini-browser"
import { type DemoApp } from "@/lib/data/apps"
import { getActivityFeed, getResourceHealth } from "@/lib/data/mock-monitoring"
import { getLogEntries, type LogLevel } from "@/lib/data/mock-logs"
import { getInsights } from "@/lib/data/mock-insights"
import { motion } from "framer-motion"
import { useCountUp } from "@/hooks/use-count-up"
import { useMemo, useState } from "react"
import {
  Activity, ArrowUpRight, Box, CheckCircle2, CircleDollarSign, Clock, RefreshCw,
  Container, Database, Gauge, GitCompareArrows, Globe, HardDrive,
  MemoryStick, Network, Shield, Wrench, Zap,
} from "lucide-react"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Activity, Container, Database, Globe, HardDrive, MemoryStick, Network, Shield, Zap,
}

function levelBadgeClass(level: LogLevel) {
  switch (level) {
    case "error": return "text-destructive border-destructive/30"
    case "warn": return "text-chart-2 border-chart-2/30"
    case "debug": return "text-muted-foreground border-border"
    default: return "text-foreground border-border"
  }
}

function statusDotClass(status: string) {
  switch (status) {
    case "healthy":
      return "bg-emerald-400/70"
    case "degraded":
      return "bg-chart-2"
    case "down":
      return "bg-destructive"
    default:
      return "bg-muted-foreground"
  }
}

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

export function OverviewTab({ app, onNavigate }: { app: DemoApp; onNavigate?: (tab: string) => void }) {
  const insights = useMemo(() => getInsights(app), [app])
  const openInsights = useMemo(() => insights.filter((i) => i.status === "open"), [insights])
  const driftInsight = useMemo(() => insights.find((i) => i.category === "drift"), [insights])
  const resourceHealth = useMemo(() => getResourceHealth(app), [app])
  const activityFeed = useMemo(() => getActivityFeed(app), [app])
  const logEntries = useMemo(() => getLogEntries(app), [app])
  const [showBrowser, setShowBrowser] = useState(false)
  const totalUptimeNum = resourceHealth.length > 0
    ? resourceHealth.reduce((sum, r) => sum + parseFloat(r.uptime), 0) / resourceHealth.length
    : 100
  const animatedResources = useCountUp(app.resources.length)
  const animatedCost = useCountUp(app.monthlyCost)
  const animatedUptime = useCountUp(totalUptimeNum)

  return (
    <div className="relative flex-1 overflow-y-auto">
      {showBrowser && (
        <MiniBrowser url={`${app.id}.sandbox.mason.dev`} onClose={() => setShowBrowser(false)} />
      )}
      <motion.div
        className="mx-auto max-w-5xl px-8 pb-8 pt-10"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-normal tracking-tight">{app.name}</h1>
              <Badge variant="outline" className="gap-1.5 text-xs">
                <span className="size-1.5 rounded-full bg-emerald-400/70" />
                Live
              </Badge>
            </div>
            <button
              onClick={() => setShowBrowser(true)}
              className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="underline underline-offset-4">{app.id}.sandbox.mason.dev</span>
              <ArrowUpRight className="size-4 shrink-0 align-middle" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Last synced 2 min ago</span>
            <Button variant="outline" size="default">
              <RefreshCw className="size-4" />
              Sync
            </Button>
          </div>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Stats row */}
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <div className="flex items-center gap-1.5">
              <Box className="size-4 text-muted-foreground" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Resources</span>
            </div>
            <p className="mt-4 text-2xl font-normal tabular-nums">{animatedResources}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">All provisioned</p>
          </div>

          <div className="rounded-lg border border-border/50 bg-card p-5">
            <div className="flex items-center gap-1.5">
              <CircleDollarSign className="size-4 text-muted-foreground" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Monthly Cost</span>
            </div>
            <p className="mt-4 text-2xl font-normal tabular-nums">${animatedCost}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Estimated</p>
          </div>

          <div className="rounded-lg border border-border/50 bg-card p-5">
            <div className="flex items-center gap-1.5">
              <Activity className="size-4 text-muted-foreground" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Uptime</span>
            </div>
            <p className="mt-4 text-2xl font-normal tabular-nums">{animatedUptime}%</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Last 30 min</p>
          </div>

          {/* Drift Detection */}
          {driftInsight && (
            <div className="col-span-3 rounded-lg border border-border/50 bg-card">
              <div className="flex items-center justify-between border-b border-border/50 px-5 py-3">
                <div className="flex items-center gap-2">
                  <GitCompareArrows className="size-4 text-muted-foreground" />
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Drift Detection</span>
                  {driftInsight.status === "open" ? (
                    <Badge variant="outline" className="gap-1.5 text-xs">
                      <span className="size-1.5 rounded-full bg-amber-300/70" />
                      1 drifted
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-xs">
                      <CheckCircle2 className="size-4 text-emerald-400/70" />
                      In sync
                    </Badge>
                  )}
                </div>
                {driftInsight.status === "open" && (
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">Accept</Button>
                    <Button variant="default" size="sm">
                      <Wrench className="size-4" />
                      Reconcile
                    </Button>
                  </div>
                )}
              </div>
              {driftInsight.status === "open" && (
                <div className="divide-y divide-border/50">
                  <div className="px-5 py-3">
                    <div className="mb-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Shield className="size-4 text-muted-foreground" />
                        <span className="font-medium">{driftInsight.resourceName}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">Egress rules modified outside of Mason</span>
                      <span className="text-xs text-muted-foreground">12 min ago</span>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-border/50 text-xs font-mono">
                      <div className="flex items-center gap-2 bg-red-400/5 px-3 py-1.5 text-red-300/80">
                        <span className="select-none">−</span>
                        <span>egress_rules: 3 rules (443, 5432, 6379)</span>
                      </div>
                      <div className="flex items-center gap-2 bg-emerald-400/5 px-3 py-1.5 text-emerald-300/80">
                        <span className="select-none">+</span>
                        <span>egress_rules: 5 rules (443, 5432, 6379, <strong>8080, 0.0.0.0/0:443</strong>)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Resource Health */}
          <div className={`rounded-lg border border-border/50 bg-card ${openInsights.length === 0 ? "col-span-3" : ""}`}>
            <div className="flex items-center justify-between border-b border-border/50 px-5 py-3">
              <div className="flex items-center gap-1.5">
                <Activity className="size-4 text-muted-foreground" />
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Resource Health</span>
              </div>
              <button
                onClick={() => onNavigate?.("monitoring")}
                className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                View All
                <ArrowUpRight className="size-3" />
              </button>
            </div>
            <div className="divide-y divide-border/50">
              {resourceHealth.map((r, i) => {
                const res = app.resources.find((x) => x.id === r.resourceId)
                const Icon = (res && iconMap[res.icon]) || Box
                return (
                  <motion.div key={r.resourceId} className="flex items-center justify-between px-5 py-2.5 text-sm"
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="size-4 text-muted-foreground" />
                      <span>{r.resourceName}</span>
                    </div>
                    <Badge variant="outline" className="gap-1.5 text-xs">
                      <span className={`size-1.5 rounded-full ${statusDotClass(r.status)}`} />
                      {r.status === "healthy" ? "Healthy" : r.status}
                    </Badge>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Insights — spans 2 cols */}
          {openInsights.length > 0 && (
            <div className="col-span-2 rounded-lg border border-border/50 bg-card">
              <div className="flex items-center justify-between border-b border-border/50 px-5 py-3">
                <div className="flex items-center gap-1.5">
                  <Zap className="size-4 text-muted-foreground" />
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Insights</span>
                </div>
                <button
                  onClick={() => onNavigate?.("insights")}
                  className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  View All
                  <ArrowUpRight className="size-3" />
                </button>
              </div>
              <div className="divide-y divide-border/50">
                {openInsights.slice(0, 5).map((insight, i) => {
                  const CatIcon = categoryIcon(insight.category)
                  return (
                    <motion.div key={insight.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 px-5 py-2.5"
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                    >
                      <span className="min-w-0 truncate text-sm">{insight.title}</span>
                      <Badge variant="outline" className="shrink-0 text-xs">
                        <CatIcon className="size-3" />
                        {categoryLabel(insight.category)}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => onNavigate?.("insights")}
                      >
                        <Wrench className="size-4" />
                        Fix
                      </Button>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Activity — full width */}
          <div className="col-span-3 rounded-lg border border-border/50 bg-card">
            <div className="flex items-center justify-between border-b border-border/50 px-5 py-3">
              <div className="flex items-center gap-1.5">
                <Clock className="size-4 text-muted-foreground" />
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Recent Activity</span>
              </div>
              <button
                onClick={() => onNavigate?.("logs")}
                className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                View All
                <ArrowUpRight className="size-3" />
              </button>
            </div>
            <div className="divide-y divide-border/50">
              {logEntries.slice(0, 5).map((entry, i) => (
                <motion.div key={entry.id} className="flex items-center gap-3 px-5 py-2.5 font-mono text-xs"
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                >
                  <span className="shrink-0 text-muted-foreground tabular-nums">{entry.timestamp}</span>
                  <Badge variant="outline" className={`shrink-0 font-mono text-[10px] px-1.5 py-0 ${levelBadgeClass(entry.level)}`}>
                    {entry.level.padEnd(5)}
                  </Badge>
                  <span className="w-28 shrink-0 truncate text-muted-foreground">{entry.source}</span>
                  <span className="min-w-0 flex-1 truncate text-foreground">{entry.message}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
