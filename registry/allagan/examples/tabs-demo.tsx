"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/allagan/ui/tabs"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const SETTINGS = [
  { label: "Display recast times.", checked: true },
  { label: "Hide unassigned slots.", checked: false },
  { label: "Display hotbar numbers.", checked: true },
  { label: "Enable hotbar cycling button.", checked: true },
  { label: "Include pet hotbar when cycling.", checked: true },
  { label: "Enable drag-and-drop repositioning.", checked: true },
]

export default function TabsDemo() {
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
  return (
    <Window
      className="w-[40rem] shrink-0"
      // At narrow widths the stage pans: keep whatever takes focus in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <WindowHeader>
        <WindowTitle id="tabs-demo-title">Character Configuration</WindowTitle>
        <WindowClose ref={closeRef} onClick={() => setOpen(false)} />
      </WindowHeader>
      <WindowContent className="pt-1 pb-4">
        <Tabs defaultValue="display">
          <TabsList aria-labelledby="tabs-demo-title">
            <TabsTrigger value="display">Display</TabsTrigger>
            {/* The reference draws these as ordinary tabs. Their pages aren't in it, so they stay empty
                (no reference) rather than filled with made-up settings. */}
            <TabsTrigger value="sharing">Sharing</TabsTrigger>
            <TabsTrigger value="cross">Cross</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          {/* keepMounted: the boxes keep what was changed when you switch pages and come back. */}
          <TabsContent
            value="display"
            keepMounted
            className="flex flex-col pt-1"
          >
            <h3 className="text-[0.9375rem] leading-[1.4rem] text-xiv-label xiv-outline">
              Hotbar Display Settings
            </h3>
            {SETTINGS.map((setting) => (
              <label
                key={setting.label}
                className="flex h-[1.4rem] items-center gap-2.5 pl-5 text-[0.9375rem] xiv-outline"
              >
                <Checkbox defaultChecked={setting.checked} />
                {setting.label}
              </label>
            ))}
          </TabsContent>
          {/* An empty page takes focus with its ring and says what it holds. */}
          {["sharing", "cross", "custom"].map((page) => (
            <TabsContent
              key={page}
              value={page}
              className="min-h-[8.4rem] pt-1 pl-5"
            >
              <p className="text-[0.9375rem] leading-[1.4rem] text-xiv-label xiv-outline">
                This page isn&apos;t part of this example.
              </p>
            </TabsContent>
          ))}
        </Tabs>
      </WindowContent>
    </Window>
  )
}
