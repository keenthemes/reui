"use client"

import { useState } from "react"
import { ReactionBar } from "@/registry-reui/bases/radix/reui/reaction-bar"

export default function Pattern() {
  const [status, setStatus] = useState("The save below always fails.")

  return (
    <div className="space-y-3">
      <ReactionBar
        reactions={[
          { emoji: "👍", label: "thumbs up", count: 4 },
          { emoji: "🎉", label: "party popper", count: 2 },
        ]}
        onToggle={async () => {
          await new Promise((resolve) => setTimeout(resolve, 600))
          setStatus("Save failed, so the chip rolled back.")
          throw new Error("Save failed")
        }}
      />
      <p className="text-muted-foreground text-sm">{status}</p>
    </div>
  )
}
