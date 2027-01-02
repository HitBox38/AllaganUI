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
  source,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  text: string
  label: string
  onCopied?: () => void
  /* The element that shows the text. It is selected when copying fails. */
  source?: React.RefObject<HTMLElement | null>
}) {
  const [result, copy] = useCopy(text, { onCopied, source })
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
            ? source
              ? "Copy by hand"
              : "Select and copy"
            : label}
      </Button>
      <span role="status" className="sr-only">
        {result === "copied"
          ? "Copied to clipboard"
          : result === "failed"
            ? source
              ? "Copy failed. The text is selected, so you can copy it by hand."
              : "Copying failed. Select the text and copy it by hand."
            : ""}
      </span>
    </>
  )
}

export { CopyButton }
