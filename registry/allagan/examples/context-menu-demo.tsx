"use client"

import { useId, useState, type ReactNode } from "react"
import { cn } from "cn"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/allagan/ui/context-menu"
import {
  Nameplate,
  NameplateIcon,
  NameplateName,
  NameplateRow,
} from "@/registry/allagan/ui/nameplates"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

/* Right-clicking another player: the menu from the party-invite guide. */
const ACTIONS = [
  "Examine",
  "View Adventurer Plate",
  "Send Tell",
  "Trade",
  "Invite to Party",
  "Send Friend Request",
  "View Company Profile",
  "Follow",
  "Request Meld",
  "Emote",
  "Mark",
  "Focus Target",
]

/* The same menu on a player already in your party and friend list, from the Adventurer Plate guide:
   no invite or friend request, but Estate Teleportation and Request Repair. */
const MEMBER_ACTIONS = [
  "Examine",
  "View Adventurer Plate",
  "Send Tell",
  "Trade",
  "View Company Profile",
  "Estate Teleportation",
  "Follow",
  "Request Meld",
  "Request Repair",
  "Emote",
  "Mark",
  "Focus Target",
]

/* A stand-in for the character model: in game you right-click the character, and the menu opens
   at the pointer beside them, clear of the nameplate. An armoured adventurer in silhouette, lit from
   the upper left with a faint rim, standing on a soft ground shadow. The torso tapers into the hips
   with no belt seam, and a curved highlight runs over the collar and shoulders. The stage is dark
   in every theme, so its colours are fixed. */
function PlayerFigure({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg
      aria-hidden="true"
      data-player-figure=""
      viewBox="0 0 48 96"
      className={cn(
        "h-24 w-12 drop-shadow-[0_1px_2px_rgb(0_0_0/60%)]",
        className
      )}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a29e96" />
          <stop offset="0.35" stopColor="#6f6c66" />
          <stop offset="0.7" stopColor="#4a4843" />
          <stop offset="1" stopColor="#33312d" />
        </linearGradient>
        <radialGradient id={`${id}-light`} cx="0.3" cy="0.2" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        {/* A soft shade across the waist instead of a hard belt. */}
        <linearGradient id={`${id}-waist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.5" stopColor="#000000" stopOpacity="0.16" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="92" rx="11" ry="2.6" fill="rgb(0 0 0 / 38%)" />
      <g
        stroke="rgb(255 255 255 / 16%)"
        strokeWidth="0.75"
        strokeLinejoin="round"
      >
        <path d="M21.6 14.5h4.8v4.5h-4.8z" fill={`url(#${id}-body)`} />
        <ellipse cx="24" cy="9.5" rx="5.6" ry="6.6" fill={`url(#${id}-body)`} />
        <path
          d="M18 18.5C14.2 18.5 11.2 20.6 10.6 24.6L9.1 40.2C8.7 46 9 51.6 10.1 55.8L13.2 56.2 14.2 44.4 16 31.5C16.4 37 16.9 41.5 16.9 45.2 16.9 50.5 15.6 56 15 62.4H18.2L18.7 89.4 23.2 90.6 23.6 62.6H24.4L24.8 90.6 29.3 89.4 29.8 62.4H33C32.4 56 31.1 50.5 31.1 45.2 31.1 41.5 31.6 37 32 31.5L33.8 44.4 34.8 56.2 37.9 55.8C39 51.6 39.3 46 38.9 40.2L37.4 24.6C36.8 20.6 33.8 18.5 30 18.5Z"
          fill={`url(#${id}-body)`}
        />
      </g>
      <path
        d="M18 18.5C14.2 18.5 11.2 20.6 10.6 24.6L9.1 40.2 16 31.5 16.6 46.5H31.4L32 31.5 38.9 40.2 37.4 24.6C36.8 20.6 33.8 18.5 30 18.5Z"
        fill={`url(#${id}-light)`}
      />
      <ellipse
        cx="22.4"
        cy="7.4"
        rx="3.2"
        ry="3.8"
        fill={`url(#${id}-light)`}
      />
      <path d="M16.9 41.5h14.2v8H16.9z" fill={`url(#${id}-waist)`} />
      {/* The collar and shoulders catch the light along a soft curve. */}
      <path
        d="M11.4 24C12.4 20.9 14.8 19.4 18 19.2H30C33.2 19.4 35.6 20.9 36.6 24"
        fill="none"
        stroke="rgb(255 255 255 / 22%)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* Keyboard focus rings the character; in forced colours, where shadows are dropped, a Highlight outline. */
const trigger =
  "flex flex-col items-center gap-1.5 rounded-sm px-2 py-1 outline-none focus-visible:shadow-[0_0_0_1px_var(--ring)] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-solid"

/* A character you can right-click. The area is a named group (the player's name, or what they are
   when no nameplate shows), described by the keyboard instruction, and while its menu is open it
   points at that menu with aria-controls. The SDK's own gestures open it: right-click, long press,
   Shift+F10 and the context-menu key. */
function PlayerTarget({
  name,
  actions,
  hint,
  onChoose,
  onOpen,
  className,
  children,
}: {
  name: string
  actions: string[]
  hint: string
  onChoose: (action: string) => void
  /* Runs when this character's menu opens, so a note about the last command can be cleared. */
  onOpen: () => void
  className?: string
  children: ReactNode
}) {
  const menu = useId()
  const [open, setOpen] = useState(false)
  return (
    <ContextMenu
      onOpenChange={(next) => {
        setOpen(next)
        if (next) onOpen()
      }}
    >
      <ContextMenuTrigger
        tabIndex={0}
        role="group"
        aria-label={name}
        aria-describedby={hint}
        aria-controls={open ? menu : undefined}
        className={cn(trigger, className)}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent
        id={menu}
        aria-label={`Commands for ${name}`}
        className="min-w-0 pr-6"
      >
        <ContextMenuGroup>
          {actions.map((action) => (
            <ContextMenuItem key={action} onClick={() => onChoose(action)}>
              {action}
            </ContextMenuItem>
          ))}
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export default function ContextMenuDemo() {
  /* Outside the game composition: what a command would do. None of them runs in this example. */
  const [note, post, revision] = useStageNote()
  const choose = (action: string) =>
    post(`${action} isn't part of this example.`)
  const hint = useId()
  /* A note is about the command chosen; opening a menu again starts over. */
  const clear = () => {
    if (note) post("")
  }
  return (
    <div
      className="flex w-[40rem] shrink-0 flex-col"
      // At narrow widths the stage pans: keep whichever figure takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <div className="flex h-[30rem] items-start justify-center gap-40 pt-16">
        <PlayerTarget
          name="Square Enix, player"
          actions={ACTIONS}
          hint={hint}
          onChoose={choose}
          onOpen={clear}
        >
          <Nameplate kind="player">
            <NameplateRow>
              <NameplateIcon icon="sprout" />
              <NameplateName>Square Enix</NameplateName>
            </NameplateRow>
          </Nameplate>
          <PlayerFigure />
        </PlayerTarget>
        {/* That guide shows no nameplate over the player, so the trigger is the figure alone. */}
        <PlayerTarget
          name="Party member"
          actions={MEMBER_ACTIONS}
          hint={hint}
          onChoose={choose}
          onOpen={clear}
          className="pt-8"
        >
          <PlayerFigure />
        </PlayerTarget>
        {/* The keyboard instruction both characters are described by. */}
        <p id={hint} hidden>
          Right-click, or press Shift+F10 or the context-menu key, for commands.
        </p>
      </div>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
