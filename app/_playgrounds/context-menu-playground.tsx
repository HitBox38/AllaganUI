"use client"

import {
  Playground,
  attrs,
  controlled,
  heldOpen,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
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
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the menu. A right-click, a chosen command and Escape set it too.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "ContextMenuTrigger",
          default: false,
          note: "Stops the menu from opening here: a right-click shows the browser's own.",
        },
        disabledItem: {
          type: "select",
          prop: "disabled",
          of: "ContextMenuItem",
          options: PICK,
          default: "none",
          note: "Greys out the command you pick. The keyboard still reaches it, but it won't run.",
        },
        checked: {
          type: "boolean",
          of: "ContextMenuCheckboxItem",
          default: true,
          note: "The box in the menu's last row, here showing the online status icon. Choose the row and this follows.",
        },
        checkedDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "ContextMenuCheckboxItem",
          default: false,
          note: "Greys out that row and keeps its box as it is.",
        },
      }}
      controls={{
        name: { type: "text", default: "Square Enix" },
        items: { type: "number", min: 1, max: ACTIONS.length, default: 12 },
        destructiveItem: { type: "select", options: PICK, default: "none" },
        sideOffset: { type: "number", min: 0, max: 24, default: 0 },
      }}
      render={(
        {
          open,
          triggerDisabled,
          disabledItem,
          checked,
          checkedDisabled,
          name,
          items,
          destructiveItem,
          sideOffset,
        },
        set
      ) => (
        <ContextMenu
          open={open}
          modal={false}
          onOpenChange={(next, details) => {
            if (!heldOpen(next, details)) set("open", next)
          }}
        >
          <ContextMenuTrigger
            disabled={triggerDisabled}
            tabIndex={0}
            className="flex flex-col items-center gap-3 rounded-sm px-10 py-8 outline-none focus-visible:shadow-[0_0_0_1px_var(--ring)]"
          >
            <Nameplate kind="player">
              <NameplateRow>
                {checked ? <NameplateIcon icon="sprout" /> : null}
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
            <ContextMenuSeparator />
            <ContextMenuCheckboxItem
              checked={checked}
              onCheckedChange={(next) => set("checked", next)}
              disabled={checkedDisabled}
            >
              Online Status Icon
            </ContextMenuCheckboxItem>
          </ContextMenuContent>
        </ContextMenu>
      )}
      code={({
        open,
        triggerDisabled,
        disabledItem,
        checked,
        checkedDisabled,
        name,
        items,
        destructiveItem,
        sideOffset,
      }) =>
        [
          `${stateLine("open", open).trimEnd()}\n${stateLine("checked", checked)}<ContextMenu${attrs(controlled("open", "onOpenChange"))}>`,
          `  <ContextMenuTrigger${attrs({ disabled: triggerDisabled })} tabIndex={0}>`,
          '    <Nameplate kind="player">',
          "      <NameplateRow>",
          '        {checked ? <NameplateIcon icon="sprout" /> : null}',
          `        <NameplateName>${jsxText(name)}</NameplateName>`,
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
          "    <ContextMenuSeparator />",
          `    <ContextMenuCheckboxItem${attrs({ ...controlled("checked", "onCheckedChange"), disabled: checkedDisabled })}>Online Status Icon</ContextMenuCheckboxItem>`,
          "  </ContextMenuContent>",
          "</ContextMenu>",
        ].join("\n")
      }
    />
  )
}
