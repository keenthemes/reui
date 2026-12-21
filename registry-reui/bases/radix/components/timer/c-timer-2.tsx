"use client"

import { useState } from "react"
import { Countdown } from "@/registry-reui/bases/radix/reui/timer"

export default function Pattern() {
  const [deadlines] = useState(() => {
    const now = Date.now()
    return [
      { label: "On track", dueAt: now + 26 * 60 * 60 * 1000 },
      { label: "Due soon", dueAt: now + 42 * 60 * 1000 },
      { label: "Breached", dueAt: now - 12 * 60 * 1000 },
      {
        label: "Paused",
        dueAt: now + 3 * 60 * 60 * 1000,
        pausedAt: now - 30 * 60 * 1000,
      },
    ]
  })

  return (
    <div className="flex flex-wrap items-center gap-2">
      {deadlines.map((deadline) => (
        <Countdown
          key={deadline.label}
          label={deadline.label}
          dueAt={deadline.dueAt}
          pausedAt={deadline.pausedAt}
        />
      ))}
    </div>
  )
}
