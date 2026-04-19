"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { type DemoApp } from "@/lib/data/apps"
import {
  getEnvironments,
  teamMembers,
  getGeneralSettings,
  cloudConfig,
} from "@/lib/data/mock-settings"
import { motion } from "framer-motion"
import { useMemo, useState } from "react"
import {
  AlertTriangle,
  Cloud,
  Globe,
  Settings,
  Trash2,
  Users,
} from "lucide-react"

type SettingsSection = "general" | "environments" | "team" | "cloud"

export function SettingsTab({ app }: { app: DemoApp }) {
  const generalSettings = useMemo(() => getGeneralSettings(app), [app])
  const environments = useMemo(() => getEnvironments(app.id), [app.id])
  const [activeSection, setActiveSection] = useState<SettingsSection>("general")

  const sections: { key: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "general", label: "General", icon: Settings },
    { key: "environments", label: "Environments", icon: Globe },
    { key: "team", label: "Team", icon: Users },
    { key: "cloud", label: "Cloud", icon: Cloud },
  ]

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
          <div>
            <h1 className="text-xl font-normal tracking-tight">Settings</h1>
            <p className="mt-1 text-sm text-muted-foreground">Project configuration and team management</p>
          </div>

          {/* Section tabs */}
          <div className="mt-4 flex items-center gap-1 border-b border-border/50">
            {sections.map((s, idx) => {
              const Icon = s.icon
              const isFirst = idx === 0
              return (
                <button
                  key={s.key}
                  onClick={() => setActiveSection(s.key)}
                  className={`relative flex items-center gap-1.5 py-2.5 text-sm transition-colors ${isFirst ? "pr-2" : "px-2"} ${
                    activeSection === s.key
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  {s.label}
                  {activeSection === s.key && (
                    <motion.div
                      layoutId="settings-tab-indicator"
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
        <motion.div
          className="mx-auto max-w-5xl px-8 py-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
        >
          {/* General */}
          {activeSection === "general" && (
            <>
              <div className="rounded-lg border border-border/50 bg-card">
                <div className="divide-y divide-border/50">
                  {generalSettings.map((s, i) => (
                    <motion.div key={s.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 px-5 py-2.5 text-sm"
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                    >
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="text-right">{s.value}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-border/50 bg-card px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Delete project</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">Permanently delete this project and all its resources. This action cannot be undone.</p>
                  </div>
                  <Button variant="destructive" size="sm" disabled>
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </>
          )}

          {/* Environments */}
          {activeSection === "environments" && (
            <div className="rounded-lg border border-border/50 bg-card">
              <div className="divide-y divide-border/50">
                {environments.map((env, i) => (
                  <motion.div key={env.name} className="flex items-center gap-4 px-5 py-2.5 text-sm"
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                  >
                    <span className="w-28 shrink-0 font-medium">{env.name}</span>
                    <Badge variant="outline" className="shrink-0 gap-1.5 text-xs">
                      <span className={`size-1.5 rounded-full ${env.status === "active" ? "bg-emerald-400/70" : "bg-muted-foreground"}`} />
                      {env.status}
                    </Badge>
                    <div className="flex-1" />
                    <span className="shrink-0 text-muted-foreground">{env.region}</span>
                    <span className="shrink-0 text-muted-foreground">{env.url}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Team */}
          {activeSection === "team" && (
            <div className="rounded-lg border border-border/50 bg-card">
              <div className="divide-y divide-border/50">
                {teamMembers.map((m, i) => (
                  <motion.div key={m.email} className="grid grid-cols-[auto_1fr_1fr_auto_auto] items-center gap-4 px-5 py-2.5 text-sm"
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                  >
                    <div className="flex size-8 items-center justify-center rounded-full bg-card-foreground/5 text-xs font-medium">
                      {m.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span className="font-medium">{m.name}</span>
                    <span className="text-muted-foreground">{m.email}</span>
                    <Badge variant="outline" className="text-xs capitalize">{m.role}</Badge>
                    <span className="text-xs text-muted-foreground">{m.lastActive}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Cloud */}
          {activeSection === "cloud" && (
            <div className="rounded-lg border border-border/50 bg-card">
              <div className="divide-y divide-border/50">
                {cloudConfig.map((s, i) => (
                  <motion.div key={s.label} className="flex items-center justify-between px-5 py-2.5 text-sm"
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.04 }}
                  >
                    <span className="text-muted-foreground">{s.label}</span>
                    <span>{s.value}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

        </motion.div>
      </div>
    </div>
  )
}
