// Title: Presence
// Description: Presence avatars for live collaborators, with a status ring, a per-person color, an overflow popover and follow or jump to actions.

"use client"

import * as React from "react"
import { cn } from "cn"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/registry/bases/radix/ui/avatar"
import { Button } from "@/registry/bases/radix/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover"

type PresenceStatus = "active" | "idle" | "editing"

interface PresenceMember {
  /** Stable id from the caller's realtime source. */
  id: string
  name: string
  avatarUrl?: string
  /** Falls back to initials derived from `name`. */
  initials?: string
  status?: PresenceStatus
  /**
   * Per-person color, for example the color of their cursor or selection.
   * Any CSS color. Drawn as a ring around the avatar.
   */
  color?: string
  /** Short context shown in the overflow list, for example "Editing intro". */
  detail?: string
}

const statusLabels: Record<PresenceStatus, string> = {
  active: "Active",
  idle: "Idle",
  editing: "Editing",
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function PresenceAvatar({
  member,
  size,
  className,
}: {
  member: PresenceMember
  size: "sm" | "default" | "lg"
  className?: string
}) {
  const status = member.status ?? "active"

  return (
    <Avatar
      size={size}
      data-status={status}
      className={cn("ring-2 ring-(--presence-color)", className)}
      style={
        {
          "--presence-color": member.color ?? "var(--background)",
        } as React.CSSProperties
      }
    >
      {member.avatarUrl ? <AvatarImage src={member.avatarUrl} alt="" /> : null}
      <AvatarFallback>
        {member.initials ?? getInitials(member.name)}
      </AvatarFallback>
      <AvatarBadge
        aria-hidden="true"
        className={cn(
          "ring-background",
          status === "active" && "bg-emerald-500",
          status === "idle" && "bg-amber-500",
          status === "editing" && "bg-violet-500"
        )}
      />
    </Avatar>
  )
}

interface PresenceProps extends React.ComponentProps<"div"> {
  /** People present right now. Pure UI: pass members from any realtime source. */
  members: PresenceMember[]
  /** Avatars shown before the rest collapse into the overflow count. */
  max?: number
  size?: "sm" | "default" | "lg"
  /** Called with the member when their Follow action is picked in the list. */
  onFollow?: (member: PresenceMember) => void
  /**
   * Called with the member when their Jump to action is picked in the list,
   * or when a visible avatar is clicked.
   */
  onJumpTo?: (member: PresenceMember) => void
  followLabel?: string
  jumpToLabel?: string
  /** Accessible label for the overflow trigger. Defaults to "Show all N people". */
  overflowLabel?: string
  /** Heading of the overflow list. */
  listLabel?: string
}

function Presence({
  members,
  max = 4,
  size = "default",
  onFollow,
  onJumpTo,
  followLabel = "Follow",
  jumpToLabel = "Jump to",
  overflowLabel,
  listLabel = "People here",
  className,
  ...props
}: PresenceProps) {
  const visible = members.slice(0, Math.max(max, 0))
  const overflowCount = members.length - visible.length
  const avatarAction = onJumpTo ?? onFollow
  const avatarActionLabel = onJumpTo ? jumpToLabel : followLabel

  if (members.length === 0) {
    return null
  }

  return (
    <div
      data-slot="presence"
      role="group"
      aria-label={`${members.length} ${members.length === 1 ? "person" : "people"} here`}
      className={cn("flex items-center -space-x-2", className)}
      {...props}
    >
      {visible.map((member) => {
        const status = member.status ?? "active"
        const label = `${member.name}, ${statusLabels[status].toLowerCase()}`

        return avatarAction ? (
          <button
            key={member.id}
            type="button"
            data-slot="presence-member"
            aria-label={`${avatarActionLabel} ${member.name}`}
            title={label}
            onClick={() => avatarAction(member)}
            className="focus-visible:ring-ring focus-visible:ring-offset-background relative shrink-0 rounded-full transition-transform outline-none hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <PresenceAvatar member={member} size={size} />
          </button>
        ) : (
          <span
            key={member.id}
            data-slot="presence-member"
            role="img"
            aria-label={label}
            title={label}
            className="relative shrink-0 rounded-full"
          >
            <PresenceAvatar member={member} size={size} />
          </span>
        )
      })}

      {overflowCount > 0 ? (
        <Popover>
          <PopoverTrigger
            data-slot="presence-overflow"
            aria-label={
              overflowLabel ?? `Show all ${members.length} people here`
            }
            className={cn(
              "bg-muted text-muted-foreground ring-background hover:bg-muted/80 hover:text-foreground focus-visible:ring-ring focus-visible:ring-offset-background relative flex shrink-0 items-center justify-center rounded-full font-medium ring-2 transition-colors outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-offset-2",
              size === "sm" && "size-6 text-[0.625rem]",
              size === "default" && "size-8 text-xs",
              size === "lg" && "size-10 text-sm"
            )}
          >
            +{overflowCount}
          </PopoverTrigger>
          <PopoverContent
            data-slot="presence-list"
            align="end"
            className="w-80 max-w-[calc(100vw-2rem)] p-2"
          >
            <p className="text-muted-foreground px-2 pt-1 pb-2 text-xs font-medium">
              {listLabel}
            </p>
            <ul className="flex max-h-72 flex-col overflow-y-auto">
              {members.map((member) => {
                const status = member.status ?? "active"

                return (
                  <li
                    key={member.id}
                    data-slot="presence-list-item"
                    className="flex items-center gap-2.5 rounded-md px-2 py-1.5"
                  >
                    <PresenceAvatar member={member} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {member.name}
                      </span>
                      <span className="text-muted-foreground block truncate text-xs">
                        {member.detail ?? statusLabels[status]}
                      </span>
                    </span>
                    {onFollow ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        aria-label={`${followLabel} ${member.name}`}
                        onClick={() => onFollow(member)}
                      >
                        {followLabel}
                      </Button>
                    ) : null}
                    {onJumpTo ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        aria-label={`${jumpToLabel} ${member.name}`}
                        onClick={() => onJumpTo(member)}
                      >
                        {jumpToLabel}
                      </Button>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  )
}

export {
  Presence,
  type PresenceMember,
  type PresenceProps,
  type PresenceStatus,
}
