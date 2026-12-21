"use client"

import { useState } from "react"
import {
  ReactionBar,
  VoteControl,
  type Reaction,
} from "@/registry-reui/bases/radix/reui/reaction-bar"

const initial: Reaction[] = [
  {
    emoji: "👍",
    label: "thumbs up",
    count: 12,
    reacted: true,
    users: ["Ava", "Ben", "You"],
  },
  { emoji: "🎉", label: "party popper", count: 5, users: ["Mia", "Leo"] },
  { emoji: "❤️", label: "red heart", count: 3, users: ["Sofia"] },
]

export default function Pattern() {
  const [reactions, setReactions] = useState(initial)

  return (
    <div className="flex items-start gap-6">
      <VoteControl score={42} vote={1} />
      <div className="space-y-2">
        <p className="max-w-sm text-sm">
          Shipped the new dashboard today. Thanks to everyone who tested it.
        </p>
        <ReactionBar
          reactions={reactions}
          onToggle={(emoji, reacted) =>
            setReactions((current) =>
              current.map((reaction) =>
                reaction.emoji === emoji ? { ...reaction, reacted } : reaction
              )
            )
          }
        />
      </div>
    </div>
  )
}
