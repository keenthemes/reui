import {
  ReactionBar,
  VoteControl,
} from "@/registry-reui/bases/radix/reui/reaction-bar"

export default function Pattern() {
  return (
    <div className="space-y-6">
      <ReactionBar
        maxVisible={4}
        reactions={[
          { emoji: "👍", label: "thumbs up", count: 48 },
          { emoji: "🔥", label: "fire", count: 31, reacted: true },
          { emoji: "👀", label: "eyes", count: 17 },
          { emoji: "🚀", label: "rocket", count: 9 },
          { emoji: "💯", label: "hundred points", count: 6 },
          { emoji: "🙌", label: "raising hands", count: 4 },
          { emoji: "🤔", label: "thinking face", count: 2 },
        ]}
      />
      <div className="flex items-center gap-6">
        <VoteControl score={128} orientation="horizontal" />
        <VoteControl
          score={7}
          vote={1}
          mode="up-only"
          orientation="horizontal"
        />
      </div>
    </div>
  )
}
