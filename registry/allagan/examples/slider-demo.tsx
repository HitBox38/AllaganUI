"use client"

import * as React from "react"
import {
  Camera,
  Eye,
  Frame,
  Hand,
  LampCeiling,
  PersonStanding,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Settings,
  Sparkles,
  Timer,
  Users,
  WandSparkles,
  Wifi,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/allagan/ui/select"
import { Slider, SliderValue } from "@/registry/allagan/ui/slider"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const FILTERS = [
  { value: "normal", label: "Normal" },
  { value: "sepia", label: "Sepia" },
  { value: "monochrome", label: "Monochrome" },
]

/* Stand-in art for the Group Pose toolbar and category rail. */
const TOOLBAR = [
  { icon: <Eye />, lit: true },
  { icon: <LampCeiling />, lit: false },
  { icon: <Hand />, lit: false },
  { icon: <PersonStanding />, lit: false },
  { icon: <Timer />, lit: true },
  { icon: <WandSparkles />, lit: true },
  { icon: <PersonStanding />, lit: false },
]
const RAIL = [
  <Camera key="camera" />,
  <Frame key="frame" />,
  <LampCeiling key="lamp" />,
  <PersonStanding key="motion" />,
  <Sparkles key="effects" />,
  <Users key="actors" />,
  <Settings key="settings" />,
]

/* The game's charcoal icon plates, built on the theme's inset colour so they follow the theme. */
const PLATE =
  "linear-gradient(to bottom, color-mix(in oklab, var(--xiv-inset), white 14%), color-mix(in oklab, var(--xiv-inset), white 6%) 48%, color-mix(in oklab, var(--xiv-inset), black 18%) 52%, color-mix(in oklab, var(--xiv-inset), black 28%))"
const RAIL_PLATE =
  "linear-gradient(to bottom, color-mix(in oklab, var(--xiv-inset), white 4%), color-mix(in oklab, var(--xiv-inset), black 12%) 55%, color-mix(in oklab, var(--xiv-inset), black 34%))"
/*
 * The open category is a sunken tile in a bevelled ring (pale #c5b0b1 along the
 * top, #7c6563 at the sides, sampled), drawn like a selected
 * tab: in Dark #3e3f3d at the top to #141614 at the bottom (sampled), in Light
 * the theme's brown selected-tab face.
 */
const RAIL_PLATE_OPEN =
  "linear-gradient(to bottom, var(--xiv-tab-active-top), color-mix(in oklab, var(--xiv-tab-active-top), var(--xiv-tab-active-bottom) 45%) 50%, color-mix(in oklab, var(--xiv-tab-active-bottom), var(--xiv-tab-active-top) 8%))"

/*
 * The f-stop the guide shows beside each aperture position. Only one position
 * is verified: 14 reads "Value (f/2.5)" in the reference. Elsewhere the label
 * is plain "Value", rather than an f-stop we can't confirm.
 */
const APERTURE_STOPS: Record<number, string> = { 14: "f/2.5" }

function apertureLabel(position: number) {
  const stop = APERTURE_STOPS[position]
  return stop ? `Value (${stop})` : "Value"
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function Stepper({
  label,
  onStep,
  canDecrease,
  canIncrease,
  disabled = false,
}: {
  label: string
  onStep: (direction: -1 | 1) => void
  canDecrease: boolean
  canIncrease: boolean
  disabled?: boolean
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="ml-auto flex shrink-0 gap-[5px]"
    >
      {([-1, 1] as const).map((direction) => (
        /*
         * At a limit the step button dims but stays focusable (aria-disabled),
         * so pressing it there doesn't drop keyboard focus to the page. A row
         * that is disabled as a whole leaves the tab order.
         *
         * Each is a metal disc, 19px here for the reference's 42px in its
         * 855px window, lit across its upper half (#6a686b falling to
         * #525250, sampled) over a darker lower half (#39393b) with a faint
         * bounce near the foot (#454547), averaging about #4e4d4e. The
         * triangle is pressed into it: a dark well (#2e302d) inside a pale
         * rim (#a49da4, #d6d4d7 at its brightest), about 0.36 of the disc
         * wide and 0.54 tall. The rim takes the theme's dim button ink and
         * the well a deeper step of the face.
         */
        <Button
          key={direction}
          size="icon-sm"
          disabled={disabled || (direction < 0 ? !canDecrease : !canIncrease)}
          focusableWhenDisabled={!disabled}
          aria-label={`${direction < 0 ? "Decrease" : "Increase"} ${label}`}
          onClick={() => onStep(direction)}
          className="size-[1.1875rem] text-(--xiv-button-text-dim) before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:bg-[linear-gradient(to_bottom,rgb(255_255_255/10%),rgb(255_255_255/7%)_44%,transparent_50%,transparent_72%,rgb(255_255_255/3%)_80%,transparent_90%)] data-disabled:before:opacity-0"
        >
          <svg
            viewBox="0 0 10 10"
            aria-hidden="true"
            className="relative size-[0.6875rem] fill-[color-mix(in_oklab,var(--xiv-button-bottom),black_28%)] stroke-current stroke-[1.2] group-data-disabled/button:fill-none forced-colors:fill-[ButtonFace]"
          >
            <path
              d={
                direction < 0
                  ? "M7.8 0.8 2.2 5 7.8 9.2z"
                  : "M2.2 0.8 7.8 5 2.2 9.2z"
              }
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      ))}
    </div>
  )
}

function SliderRow({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  disabled = false,
  stepper = true,
  indicator,
}: {
  label: string
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  stepper?: boolean
  indicator?: React.ReactNode
}) {
  return (
    <div className="flex h-4 items-center pl-[22px]">
      <Slider
        value={value}
        onValueChange={(next) =>
          onValueChange(Array.isArray(next) ? next[0] : next)
        }
        min={min}
        max={max}
        disabled={disabled}
        aria-label={label}
        className="shrink-0 data-horizontal:w-[12.9375rem]"
      >
        <SliderValue />
      </Slider>
      {indicator && (
        <span
          aria-hidden="true"
          className="ml-1.5 grid size-3.5 place-items-center text-xiv-message"
        >
          {indicator}
        </span>
      )}
      {stepper && (
        <Stepper
          label={label}
          disabled={disabled}
          canDecrease={value > min}
          canIncrease={value < max}
          onStep={(direction) =>
            onValueChange(clamp(value + direction, min, max))
          }
        />
      )}
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="block pl-[26px] text-[0.875rem] leading-[1.125rem] text-xiv-text xiv-outline">
      {children}
    </span>
  )
}

function Heading({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <h4
      className={cn(
        "pl-1 text-[1rem] leading-[1.125rem] text-xiv-label xiv-outline",
        className
      )}
    >
      {children}
    </h4>
  )
}

function Toggle({
  className,
  checked,
  onCheckedChange,
  disabled = false,
  children,
}: {
  className?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <label
      className={cn(
        "flex h-5 w-fit items-center gap-2 pr-2 text-[1rem] xiv-outline",
        /* A dependent option that can't apply dims like the disabled rows above. */
        disabled &&
          "text-[color-mix(in_oklab,var(--xiv-label)_60%,var(--xiv-window-bottom))]",
        className
      )}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next === true)}
      />
      {children}
    </label>
  )
}

/*
 * At narrow widths the stage pans, and the browser scrolls a focused control
 * into view only when it is wholly hidden. Bring keyboard focus fully on
 * screen, inside the stage and the page.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest" })
  }
}

export default function SliderDemo() {
  const [open, setOpen] = React.useState(true)
  const [zoom, setZoom] = React.useState(100)
  const [roll, setRoll] = React.useState(0)
  const [aberration, setAberration] = React.useState(0)
  const [manualBrightness, setManualBrightness] = React.useState(false)
  const [brightness, setBrightness] = React.useState(100)
  const [filter, setFilter] = React.useState("normal")
  const [intensity, setIntensity] = React.useState(100)
  const [depthOfField, setDepthOfField] = React.useState(true)
  const [aperture, setAperture] = React.useState(14)
  const [manualFocus, setManualFocus] = React.useState(false)
  const filterIndex = FILTERS.findIndex((item) => item.value === filter)
  const closeButton = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  /* Reopening puts focus on the window's close button. */
  React.useEffect(() => {
    if (open && reopened.current) {
      reopened.current = false
      closeButton.current?.focus()
    }
  }, [open])

  if (!open) {
    /* Mounts only after the window closes, so focus lands here rather than on the page. */
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Group Pose Settings
      </Button>
    )
  }

  return (
    <Window className="w-[24.3125rem] shrink-0" onFocusCapture={revealFocus}>
      <WindowHeader>
        <WindowTitle>Group Pose Settings</WindowTitle>
        <WindowClose ref={closeButton} onClick={() => setOpen(false)} />
      </WindowHeader>
      <div aria-hidden="true" className="flex gap-[7px] pt-[9px] pl-[17.5px]">
        {TOOLBAR.map(({ icon, lit }, index) => (
          <IconTile
            key={index}
            icon={icon}
            style={{ background: PLATE }}
            className={cn(
              "size-8 rounded-[5px] text-[color-mix(in_oklab,var(--xiv-text-strong),#c8b48a_25%)] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_1px_0_rgb(255_255_255/16%)] [&>svg]:size-[62%] [&>svg]:[stroke-width:2.5]",
              /* A lit toggle's rim is a muted tan, brightest along the top and bottom (#bfad7b, #c8b07a) and dimmer at the sides (#816d4b), as sampled. */
              lit &&
                "shadow-[0_0_0_1px_rgb(0_0_0/75%),inset_0_1.5px_0_#c2ad7a,inset_0_-1.5px_0_#c2ad7a,inset_1.5px_0_0_#8c7650,inset_-1.5px_0_0_#8c7650,inset_0_0_3px_2px_rgb(0_0_0/30%)]"
            )}
          />
        ))}
        {/*
         * The two camera resets sit on the same neutral plates as the toggles
         * (#636562 to #474748, sampled); only their glyphs differ, an ice blue
         * (#cce7f1 sampled) at the theme's strong-text lightness.
         */}
        {[<RotateCcw key="undo" />, <RotateCw key="redo" />].map(
          (icon, index) => (
            <IconTile
              key={index}
              icon={icon}
              style={{ background: PLATE }}
              className={cn(
                "size-8 rounded-[5px] text-[oklch(from_var(--xiv-text-strong)_l_0.04_222)] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_1px_0_rgb(255_255_255/16%)] [&>svg]:size-[62%] [&>svg]:[stroke-width:2.75]",
                index === 0 && "ml-[14px]"
              )}
            />
          )
        )}
      </div>
      <div className="flex">
        <div
          aria-hidden="true"
          className="flex flex-col gap-[3.5px] pt-[15px] pr-[7px] pl-[11px]"
        >
          {RAIL.map((icon, index) => (
            <IconTile
              key={index}
              icon={icon}
              style={{ background: index === 0 ? RAIL_PLATE_OPEN : RAIL_PLATE }}
              className={cn(
                "h-10 w-[2.9375rem] rounded-[4px] text-[color-mix(in_oklab,var(--xiv-text-strong),#8f8a52_55%)] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_1px_0_rgb(255_255_255/12%)] [&>svg]:size-[58%] [&>svg]:[stroke-width:2.5]",
                index === 0 &&
                  "text-[color-mix(in_oklab,var(--xiv-header-from),#b2ad84_60%)] shadow-[0_0_0_1px_rgb(0_0_0/80%),inset_0_1.5px_0_#c9c1bd,inset_0_0_0_1.5px_#77716f]"
              )}
            />
          ))}
        </div>
        <div aria-hidden="true" className="mt-[7px] xiv-rule-vertical" />
        <WindowContent className="w-[19.375rem] gap-0 pt-5 pr-0 pb-2 pl-[7px]">
          {/*
           * The section band is flat in the reference (#756f68 under black
           * text, about 4.1:1). It keeps the theme header hue, nearly flat and
           * a step lighter, so its dark text reads 4.5:1 or better down to the
           * lower edge of the band in every theme.
           */}
          <h3 className="w-[18.75rem] rounded-full bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-header-from),white_30%),color-mix(in_oklab,var(--xiv-header-from),white_28%)_45%,color-mix(in_oklab,var(--xiv-header-to),white_31%))] px-2 text-[0.875rem] leading-[1.0625rem] text-[color-mix(in_oklab,var(--xiv-header-to),black_80%)] shadow-[inset_0_1px_0_rgb(255_255_255/18%),0_1px_1px_rgb(0_0_0/45%)]">
            ❖ Camera Settings
          </h3>
          <div className="flex w-[18.75rem] flex-col">
            <Heading className="mt-[5px]">Camera Position</Heading>
            <Label>Zoom (Camera Distance)</Label>
            <SliderRow
              label="Zoom (Camera Distance)"
              value={zoom}
              onValueChange={setZoom}
              max={200}
              indicator={<Wifi className="size-3.5 stroke-[3]" />}
            />
            <div className="mt-px">
              <Label>Roll Angle</Label>
            </div>
            <SliderRow
              label="Roll Angle"
              value={roll}
              onValueChange={setRoll}
              min={-180}
              max={180}
              indicator={<RefreshCcw className="size-3 stroke-[3]" />}
            />
            <div className="mt-px">
              <Label>Chromatic Aberration</Label>
            </div>
            <SliderRow
              label="Chromatic Aberration"
              value={aberration}
              onValueChange={setAberration}
              indicator={
                <span className="size-2.5 rounded-full bg-[radial-gradient(circle,#ffffff_25%,#c64dff_55%,#2fd8ff)]" />
              }
            />
            <Toggle
              className="mt-1 pl-[11px]"
              checked={manualBrightness}
              onCheckedChange={setManualBrightness}
            >
              Manual brightness adjustment
            </Toggle>
            <SliderRow
              label="Manual brightness adjustment"
              value={brightness}
              onValueChange={setBrightness}
              max={200}
              disabled={!manualBrightness}
              stepper={false}
            />
            <Heading className="mt-px">Color Filter</Heading>
            <div className="mt-[4.5px] flex items-center pl-[13px]">
              <Select
                value={filter}
                onValueChange={(value) => setFilter(String(value))}
                items={FILTERS}
              >
                <SelectTrigger
                  aria-label="Color Filter"
                  className="w-[14.625rem] data-[size=default]:h-5"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FILTERS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Stepper
                label="Color Filter"
                canDecrease={filterIndex > 0}
                canIncrease={filterIndex < FILTERS.length - 1}
                onStep={(direction) =>
                  setFilter(
                    FILTERS[
                      clamp(filterIndex + direction, 0, FILTERS.length - 1)
                    ].value
                  )
                }
              />
            </div>
            <div className="mt-[2.5px]">
              <Label>Filter Intensity</Label>
            </div>
            <SliderRow
              label="Filter Intensity"
              value={intensity}
              onValueChange={setIntensity}
              disabled={filter === "normal"}
            />
            <Heading className="mt-[3.5px]">Depth of Field</Heading>
            <Toggle
              className="mt-[3px] pl-[11px]"
              checked={depthOfField}
              onCheckedChange={setDepthOfField}
            >
              Enable depth of field.
            </Toggle>
            <div className="mt-[1.5px]">
              <Label>{apertureLabel(aperture)}</Label>
            </div>
            {/* The visible annotation and the accessible name come from the same lookup. */}
            <SliderRow
              label={`Depth of field ${apertureLabel(aperture).toLowerCase()}`}
              value={aperture}
              onValueChange={setAperture}
              min={1}
              max={31}
              disabled={!depthOfField}
              stepper={false}
            />
            {/* Manual focus depends on depth of field: it is unavailable while depth of field is off, and keeps its setting for when it returns. */}
            <Toggle
              className="mt-1 pl-[27px]"
              checked={manualFocus}
              onCheckedChange={setManualFocus}
              disabled={!depthOfField}
            >
              Enable manual focus.
            </Toggle>
          </div>
        </WindowContent>
      </div>
    </Window>
  )
}
