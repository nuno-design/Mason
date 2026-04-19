"use client"

import { Button } from "@/components/ui/button"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { OverviewTab } from "./_views/overview"
import { ResourcesTab } from "./_views/resources"
import { MonitoringTab } from "./_views/monitoring"
import { InsightsTab } from "./_views/insights"
import { DeploymentsTab } from "./_views/deployments"
import { LogsTab } from "./_views/logs"
import { SettingsTab } from "./_views/settings"
import { getAppById } from "@/lib/data/apps"
import { getInsights } from "@/lib/data/mock-insights"
import { motion } from "framer-motion"
import {
  BarChart3,
  Boxes,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Rocket,
  Settings,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { type Resource } from "@/lib/data/apps"
import { Monitor } from "lucide-react"
import React, { Suspense, useMemo, useState } from "react"

type TabKey = "overview" | "resources" | "monitoring" | "insights" | "deployments" | "logs" | "settings"

const navItems: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "resources", label: "Resources", icon: Boxes },
  { key: "monitoring", label: "Monitoring", icon: BarChart3 },
  { key: "insights", label: "Insights", icon: Lightbulb },
  { key: "deployments", label: "Deployments", icon: Rocket },
  { key: "logs", label: "Logs", icon: FileText },
  { key: "settings", label: "Settings", icon: Settings },
]

function ProjectContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const appId = searchParams.get("app") ?? "todo"
  const baseApp = getAppById(appId)

  // Use resources from deploy flow if available
  const [appResources] = useState<Resource[]>(() => {
    try {
      const stored = sessionStorage.getItem("mason_project_resources")
      if (stored) {
        sessionStorage.removeItem("mason_project_resources")
        return JSON.parse(stored)
      }
    } catch {}
    return baseApp?.resources ?? []
  })

  const app = baseApp ? { ...baseApp, resources: appResources } : null
  const [activeTab, setActiveTab] = useState<TabKey>("resources")

  const openInsightsCount = useMemo(() => {
    if (!app) return 0
    return getInsights(app).filter((i) => i.status === "open").length
  }, [app])

  if (!app) {
    router.replace("/demo")
    return null
  }

  return (
    <main className="flex h-svh flex-col overflow-hidden">
      {/* Mobile viewport gate */}
      <div className="flex h-svh flex-col items-center justify-center px-6 text-center md:hidden">
        <div className="relative w-[172px] overflow-hidden rounded-xl">
          <img src="/assets/raodies.gif" alt="" className="w-full grayscale" />
          <div className="absolute inset-0 bg-background mix-blend-color" />
          <div className="absolute inset-0 bg-background/30" />
        </div>
        <p className="mt-6 text-[18px] text-muted-foreground">Bhai, desktop only 🙏</p>
      </div>

      <div className="hidden h-full flex-col md:flex">
      <SandboxNavbar appName={app.name} deployed />
      <div className="flex min-h-0 flex-1">
        <motion.div
          data-slot="dashboard"
          className="flex flex-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          {/* Sidebar */}
          <nav data-slot="sidebar" className="flex w-52 shrink-0 flex-col gap-0.5 border-r border-border/50 px-2 py-2">
            {navItems.map((item) => (
              <button
                key={item.key}
                className={`relative flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === item.key ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab(item.key)}
              >
                {activeTab === item.key && (
                  <motion.div
                    layoutId="sidebar-active-bg"
                    className="absolute inset-0 rounded-md border border-border/50 bg-secondary"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <item.icon className="size-4" />
                  {item.label}
                  {item.key === "insights" && openInsightsCount > 0 && (
                    <span className="rounded-full bg-card-foreground/10 px-2 py-0.5 text-[10px] tabular-nums text-foreground/70">
                      {openInsightsCount}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </nav>

          {/* Main content area */}
          <div data-slot="main-content" className="flex min-h-0 min-w-0 flex-1 flex-col">
            {activeTab === "overview" && <OverviewTab app={app} onNavigate={(tab) => setActiveTab(tab as TabKey)} />}
            {activeTab === "monitoring" && <MonitoringTab app={app} />}
            {activeTab === "insights" && <InsightsTab app={app} />}
            {activeTab === "deployments" && <DeploymentsTab app={app} />}
            {activeTab === "logs" && <LogsTab app={app} />}
            {activeTab === "settings" && <SettingsTab app={app} />}
            <ResourcesTab app={app} appId={appId} isActive={activeTab === "resources"} />
          </div>
        </motion.div>
      </div>
      </div>
    </main>
  )
}

export default function ProjectPage() {
  return (
    <Suspense>
      <ProjectContent />
    </Suspense>
  )
}
