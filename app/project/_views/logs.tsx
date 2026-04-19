"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { type DemoApp } from "@/lib/data/apps"
import { getLogEntries, type LogLevel } from "@/lib/data/mock-logs"
import { motion } from "framer-motion"
import { RefreshCw, Search, Terminal } from "lucide-react"
import { useMemo, useState } from "react"

function levelBadgeClass(level: LogLevel) {
  switch (level) {
    case "error":
      return "text-red-300/80 border-red-300/20"
    case "warn":
      return "text-amber-300/80 border-amber-300/20"
    case "debug":
      return "text-muted-foreground border-border"
    default:
      return "text-foreground border-border"
  }
}

export function LogsTab({ app }: { app: DemoApp }) {
  const logEntries = useMemo(() => getLogEntries(app), [app])
  const sources = useMemo(() => Array.from(new Set(logEntries.map((l) => l.source))), [logEntries])
  const [sourceFilter, setSourceFilter] = useState("all")
  const [levelFilter, setLevelFilter] = useState("all")
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    return logEntries.filter((entry) => {
      if (sourceFilter !== "all" && entry.source !== sourceFilter) return false
      if (levelFilter !== "all" && entry.level !== levelFilter) return false
      if (search && !entry.message.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [sourceFilter, levelFilter, search, logEntries])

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
              <h1 className="text-xl font-normal tracking-tight">Logs</h1>
              <p className="mt-1 text-sm text-muted-foreground">Application and infrastructure log stream</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Last synced 2 min ago</span>
              <Button variant="outline" size="default">
                <RefreshCw className="size-4" />
                Sync
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-4 flex items-center gap-2">
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8"
              />
            </div>
            <div className="flex-1" />
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                {sources.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="All levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All levels</SelectItem>
                <SelectItem value="info">info</SelectItem>
                <SelectItem value="warn">warn</SelectItem>
                <SelectItem value="error">error</SelectItem>
                <SelectItem value="debug">debug</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>
      </div>

      {/* Log entries */}
      <div className="flex-1 overflow-y-auto">
        <motion.div
          className="mx-auto max-w-5xl px-8 pb-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
        >
          <div className="rounded-lg border border-border/50 bg-card">
            <div className="font-mono text-xs">
              {filtered.map((entry, i) => (
                <motion.div key={entry.id} className="flex items-baseline gap-3 px-4 py-2 hover:bg-card-foreground/5"
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.03 }}
                >
                  <span className="shrink-0 text-muted-foreground tabular-nums">{entry.timestamp}</span>
                  <Badge variant="outline" className={`shrink-0 font-mono text-[10px] px-1.5 py-0 ${levelBadgeClass(entry.level)}`}>
                    {entry.level.padEnd(5)}
                  </Badge>
                  <span className="w-32 shrink-0 truncate text-muted-foreground">{entry.source}</span>
                  <span className="text-foreground">{entry.message}</span>
                </motion.div>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-1.5 py-16 font-sans">
                <Terminal className="size-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-muted-foreground">No log entries match</p>
                <p className="text-xs text-muted-foreground/70">Try adjusting your filters or search query.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
