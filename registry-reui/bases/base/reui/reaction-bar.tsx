"use client"

// Title: Reaction Bar
// Description: Emoji reaction chips with counts, reacted state, an add button
// backed by the Emoji Picker, overflow, and an up/down VoteControl. Both
// update optimistically and roll back when the handler rejects.
import { useState } from "react"
import { EmojiPicker } from "@/registry-reui/bases/base/reui/emoji-picker"
import { cn } from "cn"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/base/ui/tooltip"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

export type Reaction = {
  /** The emoji itself, or a `:shortcode:` for a custom emoji. */
  emoji: string
  /** How many people reacted with it. */
  count: number
  /** Whether the current user is one of them. */
  reacted?: boolean
  /** Accessible name, like `thumbs up`. Defaults to the emoji. */
  label?: string
  /** Names shown in the tooltip, like `["Ava", "Ben"]`. */
  users?: string[]
}

export type ReactionBarProps = Omit<React.ComponentProps<"div">, "onToggle"> & {
  reactions: Reaction[]
  /**
   * Fires with the next reacted state. Return a promise and the chip rolls
   * back if it rejects, so a failed request never leaves a phantom reaction.
   */
  onToggle?: (emoji: string, reacted: boolean) => void | Promise<void>
  /** Chips shown before the rest collapse behind a `+N` button. */
  maxVisible?: number
  /** Shows the add button that opens the Emoji Picker. */
  allowAdd?: boolean
  disabled?: boolean
}

function reactionTooltip(reaction: Reaction) {
  if (reaction.users?.length) {
    const names = reaction.users.slice(0, 3).join(", ")
    const rest = reaction.users.length - 3
    return rest > 0 ? `${names} and ${rest} more` : names
  }
  return `${reaction.count} ${reaction.count === 1 ? "reaction" : "reactions"}`
}

function ReactionBar({
  reactions,
  onToggle,
  maxVisible = 6,
  allowAdd = true,
  disabled = false,
  className,
  ...props
}: ReactionBarProps) {
  const [items, setItems] = useState(reactions)
  const [expanded, setExpanded] = useState(false)
  const [pending, setPending] = useState<string | null>(null)

  const [previousReactions, setPreviousReactions] = useState(reactions)
  if (previousReactions !== reactions) {
    setPreviousReactions(reactions)
    setItems(reactions)
  }

  const visible = expanded ? items : items.slice(0, maxVisible)
  const hiddenCount = items.length - visible.length

  async function toggle(emoji: string) {
    if (disabled || pending) return
    const previous = items
    const existing = items.find((item) => item.emoji === emoji)
    const reacted = !existing?.reacted

    setItems(
      existing
        ? items
            .map((item) =>
              item.emoji === emoji
                ? {
                    ...item,
                    reacted,
                    count: Math.max(0, item.count + (reacted ? 1 : -1)),
                  }
                : item
            )
            .filter((item) => item.count > 0)
        : [...items, { emoji, count: 1, reacted: true }]
    )
    setPending(emoji)
    try {
      await onToggle?.(emoji, reacted)
    } catch {
      setItems(previous)
    } finally {
      setPending(null)
    }
  }

  return (
    <TooltipProvider>
      <div
        data-slot="reaction-bar"
        role="group"
        aria-label="Reactions"
        className={cn("flex flex-wrap items-center gap-1.5", className)}
        {...props}
      >
        {visible.map((reaction) => (
          <Tooltip key={reaction.emoji}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  data-slot="reaction-bar-chip"
                  data-reacted={reaction.reacted || undefined}
                  aria-pressed={!!reaction.reacted}
                  aria-label={`${reaction.label ?? reaction.emoji}, ${reaction.count} ${reaction.count === 1 ? "reaction" : "reactions"}${reaction.reacted ? ", you reacted" : ""}`}
                  disabled={disabled || pending === reaction.emoji}
                  onClick={() => toggle(reaction.emoji)}
                  className={cn(
                    "border-input bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
                    reaction.reacted &&
                      "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/15"
                  )}
                />
              }
            >
              <span aria-hidden="true">{reaction.emoji}</span>
              <span className="text-xs font-medium tabular-nums">
                {reaction.count}
              </span>
            </TooltipTrigger>
            <TooltipContent>{reactionTooltip(reaction)}</TooltipContent>
          </Tooltip>
        ))}

        {hiddenCount > 0 && (
          <button
            type="button"
            data-slot="reaction-bar-overflow"
            aria-expanded={expanded}
            aria-label={`Show ${hiddenCount} more reactions`}
            onClick={() => setExpanded(true)}
            className="border-input bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            +{hiddenCount}
          </button>
        )}
        {expanded && items.length > maxVisible && (
          <button
            type="button"
            data-slot="reaction-bar-collapse"
            aria-expanded={expanded}
            aria-label="Show fewer reactions"
            onClick={() => setExpanded(false)}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex h-7 items-center rounded-full px-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            Show less
          </button>
        )}

        {allowAdd && (
          <EmojiPicker
            value={null}
            disabled={disabled || !!pending}
            aria-label="Add reaction"
            className="h-7 w-7 rounded-full"
            onEmojiSelect={({ value }) => toggle(value)}
          />
        )}
      </div>
    </TooltipProvider>
  )
}

export type VoteValue = -1 | 0 | 1

export type VoteControlProps = Omit<React.ComponentProps<"div">, "onVote"> & {
  /** Current score, including the current user's vote. */
  score: number
  /** The current user's vote. */
  vote?: VoteValue
  /**
   * Fires with the next vote. Return a promise and the score rolls back if
   * it rejects.
   */
  onVote?: (vote: VoteValue) => void | Promise<void>
  /** `up-only` hides the downvote button, like a like button with a count. */
  mode?: "up-down" | "up-only"
  orientation?: "vertical" | "horizontal"
  disabled?: boolean
}

function VoteControl({
  score,
  vote = 0,
  onVote,
  mode = "up-down",
  orientation = "vertical",
  disabled = false,
  className,
  ...props
}: VoteControlProps) {
  const [state, setState] = useState({ score, vote })
  const [pending, setPending] = useState(false)

  const [previousVote, setPreviousVote] = useState({ score, vote })
  if (previousVote.score !== score || previousVote.vote !== vote) {
    setPreviousVote({ score, vote })
    setState({ score, vote })
  }

  async function cast(next: VoteValue) {
    if (disabled || pending) return
    const previous = state
    const value: VoteValue = state.vote === next ? 0 : next
    setState({ score: state.score - state.vote + value, vote: value })
    setPending(true)
    try {
      await onVote?.(value)
    } catch {
      setState(previous)
    } finally {
      setPending(false)
    }
  }

  const buttonClass = (active: boolean) =>
    cn(
      "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
      active ? "bg-primary/10 text-primary" : "text-muted-foreground"
    )

  return (
    <div
      data-slot="vote-control"
      role="group"
      aria-label="Vote"
      className={cn(
        "inline-flex items-center gap-0.5",
        orientation === "vertical" ? "flex-col" : "flex-row",
        className
      )}
      {...props}
    >
      <button
        type="button"
        data-slot="vote-control-up"
        aria-label="Upvote"
        aria-pressed={state.vote === 1}
        disabled={disabled || pending}
        onClick={() => cast(1)}
        className={buttonClass(state.vote === 1)}
      >
        <IconPlaceholder
          lucide="ChevronUpIcon"
          tabler="IconChevronUp"
          hugeicons="ArrowUp01Icon"
          phosphor="CaretUpIcon"
          remixicon="RiArrowUpSLine"
          className="h-4 w-4"
        />
      </button>
      <span
        data-slot="vote-control-score"
        aria-live="polite"
        aria-label={`Score ${state.score}`}
        className="min-w-6 text-center text-sm font-medium tabular-nums"
      >
        {state.score}
      </span>
      {mode === "up-down" && (
        <button
          type="button"
          data-slot="vote-control-down"
          aria-label="Downvote"
          aria-pressed={state.vote === -1}
          disabled={disabled || pending}
          onClick={() => cast(-1)}
          className={buttonClass(state.vote === -1)}
        >
          <IconPlaceholder
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            hugeicons="ArrowDown01Icon"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            className="h-4 w-4"
          />
        </button>
      )}
    </div>
  )
}

export { ReactionBar, VoteControl }
