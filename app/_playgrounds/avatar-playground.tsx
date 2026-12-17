"use client"

import { SproutIcon } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/registry/allagan/ui/avatar"

/* The Doman Mahjong table's four players, as the demo seats them. */
const PLAYERS = ["Ff Xiv-one", "Ff Xiv-four", "Ff Xiv-two", "Ff Xiv-three"]
/* A group shows this many avatars, then a count of the rest. */
const SHOWN = 3

export default function AvatarPlayground() {
  return (
    <Playground
      controls={{
        shape: {
          type: "select",
          options: ["square", "round", "portrait"],
          default: "square",
        },
        size: {
          type: "select",
          options: ["sm", "default", "lg"],
          default: "lg",
        },
        fallback: { type: "text", default: "FX" },
        badge: {
          type: "boolean",
          label: "New adventurer badge",
          default: true,
        },
        players: { type: "number", min: 1, max: PLAYERS.length, default: 1 },
      }}
      render={({ shape, size, fallback, badge, players }) => {
        const avatar = (name: string, index: number) => (
          <Avatar key={name} shape={shape} size={size}>
            <AvatarFallback>{fallback}</AvatarFallback>
            {badge && index === 0 ? (
              <AvatarBadge>
                <SproutIcon
                  aria-label="New adventurer"
                  className="text-[#7fd44a]"
                />
              </AvatarBadge>
            ) : null}
          </Avatar>
        )
        if (players === 1) return avatar(PLAYERS[0], 0)
        const rest = players - SHOWN
        return (
          <AvatarGroup>
            {PLAYERS.slice(0, rest > 0 ? SHOWN : players).map(avatar)}
            {rest > 0 ? <AvatarGroupCount>+{rest}</AvatarGroupCount> : null}
          </AvatarGroup>
        )
      }}
      code={({ shape, size, fallback, badge, players }) => {
        const props = attrs(
          { shape, size },
          { shape: "square", size: "default" }
        )
        const avatar = (index: number, indent: string) =>
          [
            `<Avatar${props}>`,
            `  <AvatarFallback>${fallback}</AvatarFallback>`,
            ...(badge && index === 0
              ? [
                  "  <AvatarBadge>",
                  '    <SproutIcon aria-label="New adventurer" className="text-[#7fd44a]" />',
                  "  </AvatarBadge>",
                ]
              : []),
            "</Avatar>",
          ]
            .map((line) => indent + line)
            .join("\n")
        if (players === 1) return avatar(0, "")
        const rest = players - SHOWN
        const avatars = PLAYERS.slice(0, rest > 0 ? SHOWN : players).map(
          (_, index) => avatar(index, "  ")
        )
        if (rest > 0)
          avatars.push(`  <AvatarGroupCount>+${rest}</AvatarGroupCount>`)
        return `<AvatarGroup>\n${avatars.join("\n")}\n</AvatarGroup>`
      }}
    />
  )
}
