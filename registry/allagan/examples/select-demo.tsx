"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const POSITIONS = [
  { value: "bottom-left", label: "Type 1: Bottom Left" },
  { value: "centered", label: "Type 2: Centered" },
]

const SETTINGS = [
  { label: "Hide unassigned slots.", checked: false },
  { label: "Display hotbar numbers.", checked: true },
  { label: "Enable hotbar cycling button.", checked: true },
  { label: "Include pet hotbar when cycling.", checked: true },
  { label: "Enable drag-and-drop repositioning.", checked: true },
]

function Setting({ label, checked }: { label: string; checked: boolean }) {
  return (
    <label className="flex h-[1.4rem] items-center gap-2.5 pl-5 text-[0.9375rem] xiv-outline">
      <Checkbox defaultChecked={checked} />
      {label}
    </label>
  )
}

export default function SelectDemo() {
  /* Close hides the window and focus moves to the main-menu entry that opens it again;
     reopening moves focus back into the window. */
  const [open, setOpen] = useState(true)
  const reopened = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  if (!open)
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Character Configuration
      </Button>
    )
  // A fixed-size game window: shrink-0 keeps its full 40rem, so at narrow widths the stage pans
  // instead of squeezing the Recast Timer Position row into its neighbours.
  return (
    <Window
      className="w-[40rem] shrink-0"
      // At narrow widths the stage pans: keep whatever takes focus, including the trigger when the list gives focus back, in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <WindowHeader>
        <WindowTitle>Character Configuration</WindowTitle>
        <WindowClose ref={closeRef} onClick={() => setOpen(false)} />
      </WindowHeader>
      <WindowContent className="gap-0 pt-1 pb-4">
        <h3 className="text-[0.9375rem] leading-[1.4rem] text-xiv-label xiv-outline">
          Hotbar Display Settings
        </h3>
        <Setting label="Display recast times." checked />
        <div className="flex h-[1.4rem] items-center">
          <span className="w-[20.875rem] shrink-0 pl-[2.625rem] text-[0.9375rem] xiv-outline">
            Recast Timer Position
          </span>
          <Select defaultValue="bottom-left" items={POSITIONS}>
            <SelectTrigger
              aria-label="Recast Timer Position"
              className="w-[16.625rem] shrink-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {POSITIONS.map((position) => (
                  <SelectItem key={position.value} value={position.value}>
                    {position.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        {SETTINGS.map((setting) => (
          <Setting key={setting.label} {...setting} />
        ))}
      </WindowContent>
    </Window>
  )
}
