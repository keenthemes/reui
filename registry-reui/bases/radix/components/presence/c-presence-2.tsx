"use client"

import { useState } from "react"
import {
  Presence,
  type PresenceMember,
} from "@/registry-reui/bases/radix/reui/presence"

const members: PresenceMember[] = [
  {
    id: "sarah",
    name: "Sarah Chen",
    status: "editing",
    color: "#8b5cf6",
    detail: "Editing the intro",
  },
  {
    id: "alex",
    name: "Alex Johnson",
    status: "active",
    color: "#0ea5e9",
    detail: "Viewing the board",
  },
  { id: "maria", name: "Maria Garcia", status: "idle", color: "#f59e0b" },
  {
    id: "james",
    name: "James Wilson",
    status: "active",
    color: "#10b981",
    detail: "Commenting",
  },
  {
    id: "emma",
    name: "Emma Davis",
    status: "editing",
    color: "#ec4899",
    detail: "Editing pricing",
  },
  { id: "liam", name: "Liam Brown", status: "active", color: "#f97316" },
  { id: "ava", name: "Ava Taylor", status: "idle", color: "#06b6d4" },
]

export default function Pattern() {
  const [message, setMessage] = useState(
    "Open the +3 list, or click an avatar."
  )

  return (
    <div className="flex flex-col items-start gap-3">
      <Presence
        members={members}
        max={4}
        onFollow={(member) => setMessage(`Following ${member.name}`)}
        onJumpTo={(member) => setMessage(`Jumped to ${member.name}`)}
      />
      <p className="text-muted-foreground text-sm">{message}</p>
    </div>
  )
}
