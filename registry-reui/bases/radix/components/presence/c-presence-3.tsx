import { Presence } from "@/registry-reui/bases/radix/reui/presence"

const members = [
  {
    id: "sarah",
    name: "Sarah Chen",
    status: "editing" as const,
    color: "#8b5cf6",
    detail: "Editing the intro",
  },
  {
    id: "alex",
    name: "Alex Johnson",
    status: "active" as const,
    color: "#0ea5e9",
  },
  {
    id: "maria",
    name: "Maria Garcia",
    status: "idle" as const,
    color: "#f59e0b",
  },
]

export default function Pattern() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Presence members={members} size="sm" />
      <Presence members={members} />
      <Presence members={members} size="lg" />
    </div>
  )
}
