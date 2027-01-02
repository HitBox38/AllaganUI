"use client"

import * as React from "react"

import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/registry/allagan/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowFooter,
  WindowHeader,
  WindowMeta,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const DISPLAYS = [{ value: "main", label: "NVIDIA_GeForce_RTX_4080" }]
const SCREEN_MODES = ["Windowed", "Borderless Windowed", "Full Screen"]
const FRAME_RATES = ["None", "Main Display Frame Rate", "60 fps", "30 fps"]
const LIMITS = {
  inactive: "Limit frame rate when client is inactive.",
  away: "Limit FPS when away from keyboard.",
}

const DEFAULTS = {
  mode: "Windowed",
  rate: "Main Display Frame Rate",
  inactive: false,
  away: false,
}

function Choices({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string
  options: string[]
  value: string
  onValueChange: (value: string) => void
}) {
  const id = React.useId()
  return (
    <div>
      <h3 id={id} className="text-xiv-label xiv-outline">
        {label}
      </h3>
      <RadioGroup
        value={value}
        onValueChange={(next) => onValueChange(String(next))}
        aria-labelledby={id}
        className="gap-0 pl-6"
      >
        {options.map((option) => (
          <label
            key={option}
            className="flex w-fit items-center gap-2.5 xiv-outline"
          >
            <RadioGroupItem value={option} />
            {option}
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}

/* System Configuration, without its rail of categories, which the sidebar item draws. */
export default function WindowDemo() {
  const [open, setOpen] = React.useState(true)
  const [saved, setSaved] = React.useState(DEFAULTS)
  const [draft, setDraft] = React.useState(DEFAULTS)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)
  const change = (next: Partial<typeof DEFAULTS>) =>
    setDraft((current) => ({ ...current, ...next }))
  /* Closing drops what wasn't applied. */
  const close = () => {
    setDraft(saved)
    setOpen(false)
  }

  /* Reopening moves focus into the window, to its close button. */
  React.useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  if (!open) {
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        System Configuration
      </Button>
    )
  }

  return (
    <Window className="w-[38rem] shrink-0">
      <WindowHeader>
        <WindowTitle>System Configuration</WindowTitle>
        <WindowMeta className="text-[0.9375rem]">60 fps</WindowMeta>
        <WindowClose ref={closeRef} onClick={close} />
      </WindowHeader>
      <WindowContent className="gap-4 px-5 pt-3 pb-4 text-[0.9375rem] leading-6">
        <div>
          <h3 className="text-xiv-label xiv-outline">Display Settings</h3>
          <div className="flex items-center justify-between pl-6">
            <span className="xiv-outline">Main Display</span>
            <Select defaultValue="main" items={DISPLAYS}>
              <SelectTrigger aria-label="Main Display" className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DISPLAYS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Choices
          label="Screen Mode"
          options={SCREEN_MODES}
          value={draft.mode}
          onValueChange={(mode) => change({ mode })}
        />
        <div>
          <Choices
            label="Frame Rate"
            options={FRAME_RATES}
            value={draft.rate}
            onValueChange={(rate) => change({ rate })}
          />
          {(["inactive", "away"] as const).map((limit) => (
            <label
              key={limit}
              className="flex w-fit items-center gap-2.5 pl-6 xiv-outline"
            >
              <Checkbox
                checked={draft[limit]}
                onCheckedChange={(checked) =>
                  change({ [limit]: checked === true })
                }
              />
              {LIMITS[limit]}
            </label>
          ))}
        </div>
      </WindowContent>
      <WindowFooter>
        <Button
          className="mr-auto min-w-[8rem]"
          onClick={() => setDraft(DEFAULTS)}
        >
          Default
        </Button>
        <Button
          className="min-w-[8rem]"
          disabled={!changed}
          focusableWhenDisabled
          onClick={() => setSaved(draft)}
        >
          Apply
        </Button>
        <Button className="min-w-[8rem]" onClick={close}>
          Close
        </Button>
      </WindowFooter>
    </Window>
  )
}
