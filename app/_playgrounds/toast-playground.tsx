"use client"

import * as React from "react"

import { Playground, attrs } from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import { Toaster, createToaster } from "@/registry/allagan/ui/toast"

const TYPES = [
  "default",
  "success",
  "info",
  "warning",
  "error",
  "loading",
] as const
type ToastType = (typeof TYPES)[number]

type Notice = {
  type: ToastType
  title: string
  description: string
  duration: number
}

/* The toast's options as the toaster takes them, defaults left out. */
function options({ type, description, duration }: Notice) {
  return {
    ...(type === "default" ? {} : { type }),
    ...(description ? { description } : {}),
    ...(duration === 5000 ? {} : { duration }),
  }
}

/*
 * Its own toaster, so the playground's notices don't join the demo's. `open`
 * is whether any notice shows: setting it shows or dismisses them, and a notice
 * that opens or closes by itself reports back.
 */
function ToastPreview({
  open,
  onOpenChange,
  expanded,
  side,
  align,
  ...notice
}: Notice & {
  open: boolean
  onOpenChange: (open: boolean) => void
  expanded: boolean
  side: "top" | "bottom"
  align: "start" | "center" | "end"
}) {
  const [toaster] = React.useState(() => createToaster())
  const shown = React.useRef(new Set<string>())
  const { type, title, description } = notice

  const show = () => {
    const id: string = toaster(title, {
      ...options(notice),
      onDismiss: () => {
        shown.current.delete(id)
        if (shown.current.size === 0) onOpenChange(false)
      },
    })
    shown.current.add(id)
    onOpenChange(true)
  }
  const follow = React.useEffectEvent((next: boolean) => {
    if (next && shown.current.size === 0) show()
    else if (!next && shown.current.size > 0) toaster.dismiss()
  })

  React.useEffect(() => () => toaster.dismiss(), [toaster])
  React.useEffect(() => follow(open), [open])
  /* A notice on screen takes a new type or text, as a loading one does when its work ends. */
  React.useEffect(() => {
    for (const id of shown.current)
      toaster.update(id, { type, title, description })
  }, [toaster, type, title, description])

  return (
    <Toaster toaster={toaster} side={side} align={align} expanded={expanded}>
      <Button onClick={show}>Show notice</Button>
    </Toaster>
  )
}

export default function ToastPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          prop: "toaster()",
          default: false,
          note: "Shows a notice; toaster.dismiss(), its cross or its duration takes it away, and this follows.",
        },
        type: {
          type: "select",
          of: "toaster()",
          options: TYPES,
          default: "default",
          note: "The icon and the glow of the text. toaster.update() changes it on screen, as when loading turns to success.",
        },
        expanded: {
          type: "boolean",
          of: "Toaster",
          default: false,
          note: "Keeps several notices spread out. Otherwise they stack until hovered or focused.",
        },
      }}
      controls={{
        title: {
          type: "text",
          default:
            "You sense a level 50 unspoiled rocky outcrop to the southwest.",
        },
        description: { type: "text", default: "" },
        duration: {
          type: "number",
          label: "Duration (ms)",
          min: 1000,
          max: 20000,
          step: 1000,
          default: 5000,
        },
        side: { type: "select", options: ["top", "bottom"], default: "top" },
        align: {
          type: "select",
          options: ["start", "center", "end"],
          default: "center",
        },
      }}
      render={(values, set) => (
        <ToastPreview {...values} onOpenChange={(open) => set("open", open)} />
      )}
      code={({ expanded, side, align, ...notice }) => {
        const entries = Object.entries(options(notice)).map(
          ([key, value]) => `${key}: ${JSON.stringify(value)}`
        )
        const title = JSON.stringify(notice.title)
        const call = entries.length
          ? `toaster(${title}, {\n        ${entries.join(",\n        ")},\n      })`
          : `toaster(${title})`
        return `const [toaster] = React.useState(() => createToaster())\n\n<Toaster toaster={toaster}${attrs(
          { side, align, expanded },
          { side: "top", align: "center" }
        )}>\n  <Button\n    onClick={() =>\n      ${call}\n    }\n  >\n    Show notice\n  </Button>\n</Toaster>`
      }}
    />
  )
}
