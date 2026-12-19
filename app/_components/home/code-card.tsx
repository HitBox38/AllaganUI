import { FileCode2Icon, TerminalIcon } from "lucide-react"
import { cn } from "cn"

import { CopyButton } from "@/app/_components/home/copy-button"
import { keepWhole } from "@/app/_components/home/keep-whole"

/* Code to copy, under a bar that says where it goes: a file's name, or the terminal. */
function CodeCard({
  code,
  copyLabel,
  file,
  className,
}: {
  code: string
  copyLabel: string
  file?: string
  className?: string
}) {
  const Icon = file ? FileCode2Icon : TerminalIcon
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-(--site-line) bg-(--site-raise)",
        className
      )}
    >
      <div className="flex min-h-12 items-center justify-between gap-4 border-b border-(--site-line) py-1.5 pr-2 pl-4">
        <span className="flex min-w-0 items-center gap-2 text-[0.875rem] text-(--site-soft)">
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          <span translate={file ? "no" : undefined} className="truncate">
            {file ?? "Terminal"}
          </span>
        </span>
        <CopyButton
          text={code}
          label="Copy"
          aria-label={copyLabel}
          className="h-8 min-w-24 text-[0.875rem] max-lg:h-10"
        />
      </div>
      <pre className="p-4 font-mono text-[0.875rem] leading-6 break-words whitespace-pre-wrap">
        <code translate="no">{keepWhole(code)}</code>
      </pre>
    </div>
  )
}

export { CodeCard }
