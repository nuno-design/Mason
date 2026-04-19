"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function MobilePage() {
  const router = useRouter()

  // If opened on desktop, redirect to demo
  useEffect(() => {
    if (window.innerWidth >= 768) {
      router.replace("/demo")
    }
  }, [router])

  return (
    <main className="flex h-svh flex-col items-center justify-center bg-background px-6 text-center">
      <div className="relative w-[172px] overflow-hidden rounded-xl">
        <img src="/assets/raodies.gif" alt="" className="w-full grayscale" />
        <div className="absolute inset-0 bg-background mix-blend-color" />
        <div className="absolute inset-0 bg-background/30" />
      </div>
      <p className="mt-6 text-[18px] text-muted-foreground">Bhai, desktop only 🙏</p>
    </main>
  )
}
