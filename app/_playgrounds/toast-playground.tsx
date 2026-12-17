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

/* Its own toaster, so the playground's notices don't join the demo's. */
function ToastPreview({
  side,
  align,
  ...notice
}: Notice & {
  side: "top" | "bottom"
  align: "start" | "center" | "end"
}) {
  const [toaster] = React.useState(() => createToaster())
  React.useEffect(() => () => toaster.dismiss(), [toaster])
  return (
    <Toaster toaster={toaster} side={side} align={align}>
      <Button onClick={() => toaster(notice.title, options(notice))}>
        Show notice
      </Button>
    </Toaster>
  )
}

export default function ToastPlayground() {
  return (
    <Playground
      controls={{
        type: { type: "select", options: TYPES, default: "default" },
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
      render={(values) => <ToastPreview {...values} />}
      code={({ side, align, ...notice }) => {
        const entries = Object.entries(options(notice)).map(
          ([key, value]) => `${key}: ${JSON.stringify(value)}`
        )
        const title = JSON.stringify(notice.title)
        const call = entries.length
          ? `toaster(${title}, {\n        ${entries.join(",\n        ")},\n      })`
          : `toaster(${title})`
        return `const toaster = createToaster()\n\n<Toaster toaster={toaster}${attrs(
          { side, align },
          { side: "top", align: "center" }
        )}>\n  <Button\n    onClick={() =>\n      ${call}\n    }\n  >\n    Show notice\n  </Button>\n</Toaster>`
      }}
    />
  )
}
