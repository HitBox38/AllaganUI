"use client"

import { Playground, attrs } from "@/app/_components/playground"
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
      render={({ variant, title, description, footer, showCloseButton }) => {
        const button = variant === "lobby" ? "lobby" : "default"
        return (
          <Dialog>
            <DialogTrigger render={<Button variant={button} />}>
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
      code={({ variant, title, description, footer, showCloseButton }) => {
        const button = attrs({
          variant: variant === "lobby" ? "lobby" : undefined,
        })
        return [
          "<Dialog>",
          `  <DialogTrigger render={<Button${button} />}>${title}</DialogTrigger>`,
          `  <DialogContent${attrs(
            { variant, showCloseButton },
            { variant: "default", showCloseButton: true }
          )}>`,
          "    <DialogHeader>",
          `      <DialogTitle>${title}</DialogTitle>`,
          ...(description
            ? [`      <DialogDescription>${description}</DialogDescription>`]
            : []),
          "    </DialogHeader>",
          ...(footer === "actions"
            ? [
                "    <DialogFooter>",
                ...ACTIONS.map(
                  (action) =>
                    `      <DialogClose render={<Button${button} />}>${action}</DialogClose>`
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
