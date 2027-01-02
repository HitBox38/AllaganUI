"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { useCopy } from "@/app/_components/home/use-copy"
import { Button } from "@/registry/allagan/ui/button"

/* An install command with a copy button. The status line tells screen readers how the copy went. */
function CopyCommand({ command }: { command: string }) {
  const commandRef = React.useRef<HTMLPreElement>(null)
  const [result, copy] = useCopy(command, { source: commandRef })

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
        onClick={() => void copy()}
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
            ? "Copy failed. The command is selected, so you can copy it by hand."
            : ""}
      </span>
      {result === "failed" ? (
        <p
          aria-hidden="true"
          className="text-xs text-xiv-text-dim sm:col-span-2"
        >
          Copy failed. The command is selected, so you can copy it by hand.
        </p>
      ) : null}
    </div>
  )
}

export { CopyCommand }
