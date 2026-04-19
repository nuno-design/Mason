"use client"

import { Badge } from "@/components/ui/badge"
import { type DemoApp } from "@/lib/data/apps"
import { getDeployments } from "@/lib/data/mock-deployments"
import { AnimatePresence, motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useMemo, useState } from "react"
import { ChevronRight, Clock, GitBranch, RefreshCw, Rocket } from "lucide-react"

function statusConfig(status: string) {
  switch (status) {
    case "succeeded":
      return { dot: "bg-emerald-400/70", label: "Succeeded" }
    case "failed":
      return { dot: "bg-red-400/70", label: "Failed" }
    case "in_progress":
      return { dot: "bg-blue-400/70", label: "In progress" }
    case "rolled_back":
      return { dot: "bg-amber-300/70", label: "Rolled back" }
    default:
      return { dot: "bg-muted-foreground", label: status }
  }
}

export function DeploymentsTab({ app }: { app: DemoApp }) {
  const deployments = useMemo(() => getDeployments(app), [app])
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const succeededCount = deployments.filter((d) => d.status === "succeeded").length
  const failedCount = deployments.filter((d) => d.status === "failed").length

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <div className="shrink-0">
        <motion.div
          className="mx-auto max-w-5xl px-8 pt-10 pb-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-normal tracking-tight">Deployments</h1>
              <p className="mt-1 text-sm text-muted-foreground">Deployment history and changelogs</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Last synced 2 min ago</span>
              <Button variant="outline" size="default">
                <RefreshCw className="size-4" />
                Sync
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Deployment list */}
      <div className="flex-1 overflow-y-auto">
        <motion.div
          className="mx-auto max-w-5xl px-8 pb-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
        >
          <div className="rounded-lg border border-border/50 bg-card">
            <div className="divide-y divide-border/50">
              {deployments.map((dep) => {
                const config = statusConfig(dep.status)
                const isExpanded = expandedId === dep.id

                return (
                  <div key={dep.id}>
                    <button
                      className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-card-foreground/5"
                      onClick={() => setExpandedId(isExpanded ? null : dep.id)}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{dep.version}</span>
                          <code className="font-mono text-xs text-muted-foreground">{dep.commitHash}</code>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{dep.commitMessage}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-xs text-muted-foreground">{dep.startedAt}</span>
                        <Badge variant="outline" className="gap-1.5 text-xs">
                          <GitBranch className="size-3" />
                          {dep.branch}
                        </Badge>
                        <Badge variant="outline" className="gap-1.5 text-xs">
                          <span className={`size-1.5 rounded-full ${config.dot}`} />
                          {config.label}
                        </Badge>
                      </div>
                      <motion.span
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                      >
                        <ChevronRight className="size-5 shrink-0 text-muted-foreground/70" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key="details"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-border/50 bg-card-foreground/[2%] px-5 py-4">
                            <div className="grid grid-cols-4 gap-4 text-xs text-muted-foreground mb-4">
                              <div>
                                <span className="text-[10px] font-medium uppercase tracking-wider">Duration</span>
                                <p className="mt-1 text-sm text-foreground">{dep.duration}</p>
                              </div>
                              <div>
                                <span className="text-[10px] font-medium uppercase tracking-wider">Trigger</span>
                                <p className="mt-1 text-sm text-foreground">{dep.trigger}</p>
                              </div>
                              <div>
                                <span className="text-[10px] font-medium uppercase tracking-wider">Resources</span>
                                <p className="mt-1 text-sm text-foreground">{dep.resourcesAffected} affected</p>
                              </div>
                              <div>
                                <span className="text-[10px] font-medium uppercase tracking-wider">Branch</span>
                                <p className="mt-1 text-sm text-foreground">{dep.branch}</p>
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Changelog</span>
                              <ul className="mt-2 space-y-1.5">
                                {dep.changelog.map((entry, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/50" />
                                    {entry}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
