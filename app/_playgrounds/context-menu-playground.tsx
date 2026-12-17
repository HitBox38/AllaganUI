"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/allagan/ui/context-menu"
import {
  Nameplate,
  NameplateIcon,
  NameplateName,
  NameplateRow,
} from "@/registry/allagan/ui/nameplates"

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
] as const

const PICK = ["none", ...ACTIONS] as const

export default function ContextMenuPlayground() {
  return (
    <Playground
      controls={{
        name: { type: "text", default: "Square Enix" },
        items: { type: "number", min: 1, max: ACTIONS.length, default: 12 },
        disabledItem: { type: "select", options: PICK, default: "none" },
        destructiveItem: { type: "select", options: PICK, default: "none" },
        sideOffset: { type: "number", min: 0, max: 24, default: 0 },
      }}
      render={({ name, items, disabledItem, destructiveItem, sideOffset }) => (
        <ContextMenu>
          <ContextMenuTrigger
            tabIndex={0}
            className="flex flex-col items-center gap-3 rounded-sm px-10 py-8 outline-none focus-visible:shadow-[0_0_0_1px_var(--ring)]"
          >
            <Nameplate kind="player">
              <NameplateRow>
                <NameplateIcon icon="sprout" />
                <NameplateName>{name}</NameplateName>
              </NameplateRow>
            </Nameplate>
            <span className="text-xs text-(--stage-note)">
              Right-click, or press Shift+F10
            </span>
          </ContextMenuTrigger>
          <ContextMenuContent
            sideOffset={sideOffset}
            aria-label={`Commands for ${name}`}
          >
            {ACTIONS.slice(0, items).map((action) => (
              <ContextMenuItem
                key={action}
                disabled={action === disabledItem}
                variant={action === destructiveItem ? "destructive" : "default"}
              >
                {action}
              </ContextMenuItem>
            ))}
          </ContextMenuContent>
        </ContextMenu>
      )}
      code={({ name, items, disabledItem, destructiveItem, sideOffset }) =>
        [
          "<ContextMenu>",
          "  <ContextMenuTrigger tabIndex={0}>",
          '    <Nameplate kind="player">',
          "      <NameplateRow>",
          '        <NameplateIcon icon="sprout" />',
          `        <NameplateName>${name}</NameplateName>`,
          "      </NameplateRow>",
          "    </Nameplate>",
          "  </ContextMenuTrigger>",
          `  <ContextMenuContent${attrs({ sideOffset }, { sideOffset: 0 })}>`,
          ...ACTIONS.slice(0, items).map(
            (action) =>
              `    <ContextMenuItem${attrs(
                {
                  variant:
                    action === destructiveItem ? "destructive" : undefined,
                  disabled: action === disabledItem,
                },
                { disabled: false }
              )}>${action}</ContextMenuItem>`
          ),
          "  </ContextMenuContent>",
          "</ContextMenu>",
        ].join("\n")
      }
    />
  )
}
