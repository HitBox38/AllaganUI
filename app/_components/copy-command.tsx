"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"

type CopyState = { command: string; result: "copied" | "failed" } | null

/* An install command with a copy button. The status line tells screen readers how the copy went. */
function CopyCommand({ command }: { command: string }) {
  const [state, setState] = React.useState<CopyState>(null)
  const commandRef = React.useRef<HTMLPreElement>(null)
  const timer = React.useRef<number | undefined>(undefined)
  const mounted = React.useRef(true)
  /* The state belongs to one command, so a page change doesn't carry "Copied" over. */
  const result = state?.command === command ? state.result : null

  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      window.clearTimeout(timer.current)
    }
  }, [])

  async function copy() {
    let outcome: "copied" | "failed" = "copied"
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      outcome = "failed"
      /* Select the command so it can be copied by hand. */
      const node = commandRef.current
      const selection = window.getSelection()
      if (node && selection) {
        const range = document.createRange()
        range.selectNodeContents(node)
        selection.removeAllRanges()
        selection.addRange(range)
      }
    }
    if (!mounted.current) return
    setState({ command, result: outcome })
    window.clearTimeout(timer.current)
    if (outcome === "copied")
      timer.current = window.setTimeout(() => setState(null), 1600)
  }

  return (
    <div className="grid max-w-3xl gap-2 xiv-panel py-2 pr-2 pl-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <pre
        ref={commandRef}
        className="min-w-0 font-mono text-[0.8125rem] break-all whitespace-pre-wrap text-xiv-text-strong sm:overflow-x-auto sm:break-normal sm:whitespace-pre"
      >
        {command}
      </pre>
      <Button
        size="sm"
        onClick={copy}
        className="min-w-20 gap-1 justify-self-end max-sm:h-10 max-sm:px-5"
      >
        {result === "copied" ? (
          <Check aria-hidden="true" className="size-3" />
        ) : (
          <Copy aria-hidden="true" className="size-3" />
        )}
        {result === "copied" ? "Copied" : "Copy"}
      </Button>
      <span role="status" className="sr-only">
        {result === "copied"
          ? "Copied to clipboard"
          : result === "failed"
            ? "Copy failed. The command is selected; copy it by hand."
            : ""}
      </span>
      {result === "failed" ? (
        <p className="text-xs text-xiv-text-dim sm:col-span-2">
          Copy failed: the command is selected, copy it by hand.
        </p>
      ) : null}
    </div>
  )
}

export { CopyCommand }
