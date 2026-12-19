"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { useCopy } from "@/app/_components/home/use-copy"
import { Button } from "@/registry/allagan/ui/button"

/* Copies `text`, and says how it went in the label and to screen readers. */
function CopyButton({
  text,
  label,
  onCopied,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  text: string
  label: string
  onCopied?: () => void
}) {
  const [result, copy] = useCopy(text, onCopied)
  return (
    <>
      <Button onClick={() => void copy()} {...props}>
        {result === "copied" ? (
          <CheckIcon aria-hidden="true" className="size-3.5" />
        ) : (
          <CopyIcon aria-hidden="true" className="size-3.5" />
        )}
        {result === "copied"
          ? "Copied"
          : result === "failed"
            ? "Select and copy"
            : label}
      </Button>
      <span role="status" className="sr-only">
        {result === "copied"
          ? "Copied to clipboard"
          : result === "failed"
            ? "Copying failed. Select the text and copy it by hand."
            : ""}
      </span>
    </>
  )
}

export { CopyButton }
