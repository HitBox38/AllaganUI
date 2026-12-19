"use client"

import * as React from "react"

type CopyResult = "copied" | "failed" | null

/* Copies `text` and reports how it went for a moment. A changed text starts clean. */
function useCopy(text: string, onCopied?: () => void) {
  const [state, setState] = React.useState<{
    text: string
    result: CopyResult
  } | null>(null)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    let result: CopyResult = "copied"
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      result = "failed"
    }
    setState({ text, result })
    if (result === "copied") onCopied?.()
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => setState(null),
      result === "copied" ? 1600 : 4000
    )
  }

  return [state?.text === text ? state.result : null, copy] as const
}

export { useCopy }
