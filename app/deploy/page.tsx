"use client"

import { DotGridBg } from "@/components/dot-grid-bg"
import { MobileGate } from "@/components/mobile-gate"
import { DeployProgress, type DeployStatus } from "@/components/deploy-progress"
import { SandboxNavbar } from "@/components/sandbox-navbar"
import { getAppById, type Resource } from "@/lib/data/apps"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useCallback, useEffect, useRef, useState } from "react"

const SPIN_DURATION = 800
const DELAY_BETWEEN = 400

// --- Canvas confetti with physics ---

type ConfettiParticle = {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotationSpeed: number
  width: number
  height: number
  color: string
  opacity: number
  gravity: number
  drag: number
  wobbleSpeed: number
  wobbleAmplitude: number
  phase: number
}

const CONFETTI_PALETTE = [
  "rgba(255,255,255,0.85)",
  "rgba(255,255,255,0.5)",
  "rgba(200,200,200,0.6)",
  "rgba(160,160,160,0.5)",
  "rgba(120,120,120,0.4)",
]

function createParticles(cx: number, cy: number): ConfettiParticle[] {
  const particles: ConfettiParticle[] = []
  for (let i = 0; i < 60; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 2.5 + Math.random() * 4
    particles.push({
      x: cx + (Math.random() - 0.5) * 60,
      y: cy + (Math.random() - 0.5) * 30,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3 - Math.random() * 2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      width: 2 + Math.random() * 3,
      height: 1.5 + Math.random() * 3,
      color: CONFETTI_PALETTE[Math.floor(Math.random() * CONFETTI_PALETTE.length)],
      opacity: 1,
      gravity: 0.08 + Math.random() * 0.04,
      drag: 0.98 + Math.random() * 0.015,
      wobbleSpeed: 2 + Math.random() * 3,
      wobbleAmplitude: 0.5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
    })
  }
  return particles
}

function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)

    const particles = createParticles(w / 2, h / 2 - 40)
    let frame = 0

    function draw() {
      ctx!.clearRect(0, 0, w, h)
      frame++

      let alive = false
      for (const p of particles) {
        if (p.opacity <= 0.01) continue
        alive = true

        // Physics
        p.vy += p.gravity
        p.vx *= p.drag
        p.vy *= p.drag
        p.vx += Math.sin(frame * 0.02 * p.wobbleSpeed + p.phase) * p.wobbleAmplitude * 0.1
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed

        // Fade out gradually after a delay
        if (frame > 40) {
          p.opacity *= 0.99
        }

        // Draw
        ctx!.save()
        ctx!.translate(p.x, p.y)
        ctx!.rotate((p.rotation * Math.PI) / 180)
        ctx!.globalAlpha = p.opacity
        ctx!.fillStyle = p.color
        ctx!.beginPath()
        ctx!.roundRect(-p.width / 2, -p.height / 2, p.width, p.height, 1)
        ctx!.fill()
        ctx!.restore()
      }

      if (alive) {
        animRef.current = requestAnimationFrame(draw)
      }
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}

// --- Deploy page ---

function DeployContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const appId = searchParams.get("app") ?? "todo"
  const app = getAppById(appId)

  // Use resources from plan page if available, otherwise fall back to app defaults
  const [resources] = useState<Resource[]>(() => {
    try {
      const stored = sessionStorage.getItem("mason_plan_resources")
      if (stored) {
        sessionStorage.removeItem("mason_plan_resources")
        return JSON.parse(stored)
      }
    } catch {}
    return app?.resources ?? []
  })

  const [statuses, setStatuses] = useState<Record<string, DeployStatus>>({})
  const [showConfetti, setShowConfetti] = useState(false)
  const deployStarted = useRef(false)

  const completedCount = Object.values(statuses).filter(
    (s) => s === "complete",
  ).length

  const total = app?.resources.length ?? 1
  const progress = completedCount / total

  const runDeploy = useCallback(async () => {
    if (!app) return

    const total = resources.length
    for (let i = 0; i < total; i++) {
      const resource = resources[i]

      setStatuses((prev) => ({ ...prev, [resource.id]: "provisioning" }))

      await new Promise((r) => setTimeout(r, SPIN_DURATION))

      setStatuses((prev) => ({ ...prev, [resource.id]: "complete" }))

      if (i < total - 1) {
        await new Promise((r) => setTimeout(r, DELAY_BETWEEN))
      }
    }

    await new Promise((r) => setTimeout(r, 500))
    setShowConfetti(true)

    // Pass resources to project page
    sessionStorage.setItem("mason_project_resources", JSON.stringify(resources))

    await new Promise((r) => setTimeout(r, 2400))
    router.push(`/project?app=${appId}`)
  }, [app, appId, router])

  useEffect(() => {
    if (deployStarted.current) return
    deployStarted.current = true
    runDeploy()
  }, [runDeploy])

  if (!app) {
    router.replace("/demo")
    return null
  }

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden">
      <DotGridBg deadZone={{ width: 440, height: 500 }} progress={progress} />
      <SandboxNavbar appName={app.name} />
      <div className="flex min-h-0 flex-1 flex-col">
        <motion.div
          className="relative flex flex-1 items-center justify-center px-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="w-full max-w-md">
            <div className="mb-6 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={showConfetti ? "live" : "deploying"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <h1 className="text-2xl font-normal tracking-tight">
                    {showConfetti ? `${app.name} is live` : `Deploying ${app.name}`}
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {showConfetti
                      ? "Your infrastructure is ready"
                      : "Provisioning your infrastructure on AWS"}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            <DeployProgress
              resources={resources}
              statuses={statuses}
              completedCount={completedCount}
            />
          </div>
          {showConfetti && <Confetti />}
        </motion.div>
      </div>
    </main>
  )
}

export default function DeployPage() {
  return (
    <MobileGate>
      <Suspense>
        <DeployContent />
      </Suspense>
    </MobileGate>
  )
}
