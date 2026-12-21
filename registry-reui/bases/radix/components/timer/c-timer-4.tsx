"use client"

import { useState } from "react"
import { Stopwatch } from "@/registry-reui/bases/radix/reui/timer"

export default function Pattern() {
  const [startedAt] = useState(() => Date.now() - 83 * 60 * 1000)

  return (
    <div className="flex flex-col items-start gap-4">
      <Stopwatch label="Compact timer" startedAt={startedAt} running />
      <Stopwatch
        label="Full timer"
        startedAt={startedAt}
        running
        variant="full"
        showControls={false}
      />
    </div>
  )
}
