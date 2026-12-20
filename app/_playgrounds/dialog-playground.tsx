"use client"

import {
  Playground,
  attrs,
  controlled,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/allagan/ui/dialog"

/* The lobby's backup actions, from the Character Settings Backup window. */
const ACTIONS = ["Upload", "Download", "Restore"]

const FOOTERS = [
  { value: "actions", label: "Upload / Download / Restore" },
  { value: "close", label: "Close button" },
  { value: "none", label: "None" },
] as const

export default function DialogPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Shows the window over the page. The trigger, the cross and Escape set it too.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "DialogTrigger",
          default: false,
          note: "Greys out the button that opens it.",
        },
        actionDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "DialogClose",
          default: false,
          note: "Greys out the last footer button: there is no backup to restore.",
        },
      }}
      controls={{
        variant: {
          type: "select",
          options: ["default", "lobby"],
          default: "lobby",
        },
        title: { type: "text", default: "Character Settings Backup" },
        description: {
          type: "text",
          default:
            "Save a backup of local character settings, HUD layout, hotbars, gear sets, and more to the server.",
        },
        footer: { type: "select", options: FOOTERS, default: "actions" },
        showCloseButton: {
          type: "boolean",
          label: "Close cross",
          default: true,
        },
      }}
      render={(
        {
          open,
          triggerDisabled,
          actionDisabled,
          variant,
          title,
          description,
          footer,
          showCloseButton,
        },
        set
      ) => {
        const button = variant === "lobby" ? "lobby" : "default"
        return (
          <Dialog open={open} onOpenChange={(next) => set("open", next)}>
            <DialogTrigger
              disabled={triggerDisabled}
              render={<Button variant={button} />}
            >
              {title}
            </DialogTrigger>
            <DialogContent variant={variant} showCloseButton={showCloseButton}>
              <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                {description ? (
                  <DialogDescription>{description}</DialogDescription>
                ) : null}
              </DialogHeader>
              {footer === "actions" ? (
                <DialogFooter>
                  {ACTIONS.map((action) => (
                    <DialogClose
                      key={action}
                      disabled={actionDisabled && action === ACTIONS.at(-1)}
                      render={<Button variant={button} />}
                    >
                      {action}
                    </DialogClose>
                  ))}
                </DialogFooter>
              ) : footer === "close" ? (
                <DialogFooter showCloseButton />
              ) : null}
            </DialogContent>
          </Dialog>
        )
      }}
      code={({
        open,
        triggerDisabled,
        actionDisabled,
        variant,
        title,
        description,
        footer,
        showCloseButton,
      }) => {
        const button = attrs({
          variant: variant === "lobby" ? "lobby" : undefined,
        })
        return [
          `${stateLine("open", open)}<Dialog${attrs(controlled("open", "onOpenChange"))}>`,
          `  <DialogTrigger${attrs({ disabled: triggerDisabled })} render={<Button${button} />}>${jsxText(title)}</DialogTrigger>`,
          `  <DialogContent${attrs(
            { variant, showCloseButton },
            { variant: "default", showCloseButton: true }
          )}>`,
          "    <DialogHeader>",
          `      <DialogTitle>${jsxText(title)}</DialogTitle>`,
          ...(description
            ? [
                `      <DialogDescription>${jsxText(description)}</DialogDescription>`,
              ]
            : []),
          "    </DialogHeader>",
          ...(footer === "actions"
            ? [
                "    <DialogFooter>",
                ...ACTIONS.map(
                  (action) =>
                    `      <DialogClose${attrs({ disabled: actionDisabled && action === ACTIONS.at(-1) })} render={<Button${button} />}>${action}</DialogClose>`
                ),
                "    </DialogFooter>",
              ]
            : footer === "close"
              ? ["    <DialogFooter showCloseButton />"]
              : []),
          "  </DialogContent>",
          "</Dialog>",
        ].join("\n")
      }}
    />
  )
}
