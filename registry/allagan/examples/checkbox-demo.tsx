"use client"

import { useEffect, useRef, useState } from "react"
import { SparklesIcon, SwordIcon } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/allagan/ui/card"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowDescription,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

function ActionCard({
  name,
  level,
  tone,
  icon,
}: {
  name: string
  level: number
  tone: IconTone
  icon: React.ReactElement
}) {
  return (
    <Card
      size="sm"
      className="h-[3.375rem] w-[14.5rem] flex-row items-center gap-2.5 py-0 pl-1.5"
    >
      <span className="size-[2.625rem] shrink-0 overflow-hidden rounded-[0.25rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/30%),0_1px_2px_rgb(0_0_0/60%)]">
        <IconTile tone={tone} icon={icon} />
      </span>
      <CardHeader className="gap-0 px-0">
        <CardTitle className="text-base">{name}</CardTitle>
        <CardDescription className="text-[0.9375rem]">
          Lv. {level}
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

export default function CheckboxDemo() {
  /* Close hides the window; the button opens it again. Confirm saves the boxes, Cancel and X drop
     the changes, so reopening shows what was saved. Closing moves focus to that button, and
     reopening moves it back into the window. */
  const [open, setOpen] = useState(true)
  const [saved, setSaved] = useState({ change: true, recast: false })
  const [draft, setDraft] = useState(saved)
  const reopened = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])
  const close = (save: boolean) => {
    if (save) setSaved(draft)
    setOpen(false)
  }
  if (!open)
    return (
      <Button
        autoFocus
        onClick={() => {
          setDraft(saved)
          reopened.current = true
          setOpen(true)
        }}
      >
        Action Change Settings
      </Button>
    )
  return (
    <Window
      /* The reference editor is 305×345px with a 255px recast line; ours is 323px, so at our type
         scale it is 24.25×27.5rem. 24.5rem keeps the recast line on one line, as the game does,
         inside our window padding. */
      className="min-h-[27.5rem] w-[24.5rem] shrink-0"
      // At narrow widths the stage pans: keep whatever takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <WindowHeader>
        <WindowTitle>Action Change Settings</WindowTitle>
        <WindowClose ref={closeRef} onClick={() => close(false)} />
      </WindowHeader>
      <WindowContent className="gap-2">
        <WindowDescription>
          Adjust settings for the actions below when requirements for execution
          are met.
        </WindowDescription>
        <div className="flex flex-col gap-0.5">
          <label className="flex items-center gap-2 pl-0.5 text-[0.9375rem] xiv-outline">
            <Checkbox
              checked={draft.change}
              onCheckedChange={(checked) =>
                setDraft({ ...draft, change: checked === true })
              }
            />
            Enable action change.
          </label>
          <label className="flex items-center gap-2 pl-4 text-[0.9375rem] xiv-outline">
            <Checkbox
              checked={draft.recast}
              onCheckedChange={(checked) =>
                setDraft({ ...draft, recast: checked === true })
              }
            />
            Enable recast timer to prevent erroneous input.
          </label>
        </div>
        <div className="mt-6 flex flex-col items-center gap-3.5">
          <ActionCard
            name="Geirskogul"
            level={60}
            tone="tank"
            icon={<SparklesIcon aria-hidden="true" />}
          />
          {/* A white chevron in an amber glow. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 40 14"
            className="h-3.5 w-10 drop-shadow-[0_0_2px_rgb(232_156_40/85%)]"
          >
            <path
              d="M4 3 20 11 36 3"
              fill="none"
              stroke="#c8841a"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4 3 20 11 36 3"
              fill="none"
              stroke="#fffaf0"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <ActionCard
            name="Nastrond"
            level={70}
            tone="dps"
            icon={<SwordIcon aria-hidden="true" />}
          />
        </div>
      </WindowContent>
      <WindowFooter className="justify-center gap-7.5 pb-3">
        <Button className="w-34" onClick={() => close(true)}>
          Confirm
        </Button>
        <Button className="w-34" onClick={() => close(false)}>
          Cancel
        </Button>
      </WindowFooter>
    </Window>
  )
}
