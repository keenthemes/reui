"use client"

import { useState } from "react"
import { Stopwatch } from "@/registry-reui/bases/radix/reui/timer"

export default function Pattern() {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const running = startedAt !== null

  return (
    <Stopwatch
      label="Task timer"
      startedAt={startedAt}
      running={running}
      elapsedMs={elapsedMs}
      onStart={() => setStartedAt(Date.now())}
      onStop={() => {
        if (startedAt !== null) {
          setElapsedMs((value) => value + Date.now() - startedAt)
        }
        setStartedAt(null)
      }}
    />
  )
}
