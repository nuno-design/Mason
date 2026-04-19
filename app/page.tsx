"use client"

import { Button } from "@/components/ui/button"
import { DotGridInfraBg } from "@/components/dot-grid-infra-bg"
import { RiArrowRightLine } from "@remixicon/react"
import { MasonLogo } from "@/components/mason-logo"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import styles from "./page.module.css"

const ease = [0.16, 1, 0.3, 1] as const
const enter = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease, delay },
})

export default function Page() {
  const router = useRouter()

  return (
    <main className={styles.root}>
      <DotGridInfraBg />

      <div className={styles.hero}>
        <motion.div {...enter(0)}>
          <MasonLogo className={`${styles.heroLogo} text-foreground`} />
        </motion.div>

        <motion.h1 className={styles.heroHeading} {...enter(0.1)}>
          Cloud infrastructure
          <br />
          made visible
        </motion.h1>

        <motion.p className={styles.heroSub} {...enter(0.2)}>
          Plan, provision, track — all in one place.
        </motion.p>

        <motion.div {...enter(0.35)}>
          <Button
            size="lg"
            className={styles.heroCta}
            onClick={() => router.push("/auth")}
          >
            Get Started
            <RiArrowRightLine className="h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </main>
  )
}
