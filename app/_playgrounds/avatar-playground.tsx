"use client"

import { SproutIcon } from "lucide-react"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/registry/allagan/ui/avatar"

/* The Doman Mahjong table's four players, as the demo seats them. */
const PLAYERS = ["Ff Xiv-one", "Ff Xiv-four", "Ff Xiv-two", "Ff Xiv-three"]
/* A group shows this many avatars, then a count of the rest. */
const SHOWN = 3

/* A drawn stand-in for a character's portrait. */
const PORTRAIT = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><rect width='60' height='60' fill='#8cc8f6'/><circle cx='30' cy='24' r='11' fill='#f0c9a4'/><path d='M18 24a12 12 0 0 1 24 0c-5-5-18-6-24 0' fill='#8a3654'/><path d='M8 60c2-16 12-22 22-22s20 6 22 22' fill='#34488f'/></svg>"
)}`

const PICTURES = [
  { value: "none", label: "None" },
  { value: "/portrait.png", label: "Loads" },
  { value: "/missing.png", label: "Fails" },
] as const

const SOURCES = {
  "/portrait.png": PORTRAIT,
  "/missing.png": "data:image/png;base64,AAAA",
}

export default function AvatarPlayground() {
  return (
    <Playground
      states={{
        src: {
          type: "select",
          of: "AvatarImage",
          options: PICTURES,
          default: "none",
          note: "The picture. With none, while it loads and when it fails, the fallback letters show.",
        },
        offline: {
          type: "boolean",
          default: false,
          note: "Turns the picture grey and dim, and says so to screen readers.",
        },
        hidden: hiddenState,
      }}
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
      render={({
        src,
        offline,
        hidden,
        shape,
        size,
        fallback,
        badge,
        players,
      }) => {
        const avatar = (name: string, index: number) => (
          <Avatar
            key={name}
            shape={shape}
            size={size}
            offline={offline}
            hidden={hidden && players === 1}
          >
            {src === "none" ? null : (
              <AvatarImage src={SOURCES[src]} alt={name} />
            )}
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
          <AvatarGroup hidden={hidden}>
            {PLAYERS.slice(0, rest > 0 ? SHOWN : players).map(avatar)}
            {rest > 0 ? <AvatarGroupCount>+{rest}</AvatarGroupCount> : null}
          </AvatarGroup>
        )
      }}
      code={({
        src,
        offline,
        hidden,
        shape,
        size,
        fallback,
        badge,
        players,
      }) => {
        const props = attrs(
          { shape, size, offline, hidden: hidden && players === 1 },
          { shape: "square", size: "default" }
        )
        const avatar = (index: number, indent: string) =>
          [
            `<Avatar${props}>`,
            ...(src === "none"
              ? []
              : [`  <AvatarImage src="${src}" alt="${PLAYERS[index]}" />`]),
            `  <AvatarFallback>${jsxText(fallback)}</AvatarFallback>`,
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
        return `<AvatarGroup${attrs({ hidden })}>\n${avatars.join("\n")}\n</AvatarGroup>`
      }}
    />
  )
}
