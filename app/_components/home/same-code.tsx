"use client"

import * as React from "react"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { FileCode2Icon, Link2Icon } from "lucide-react"
import { cn } from "cn"

import * as StockButton from "@/components/ui/button"
import * as StockSelect from "@/components/ui/select"
import * as StockSlider from "@/components/ui/slider"
import * as StockSwitch from "@/components/ui/switch"
import * as StockTabs from "@/components/ui/tabs"
import * as XivButton from "@/registry/allagan/ui/button"
import * as XivSelect from "@/registry/allagan/ui/select"
import * as XivSlider from "@/registry/allagan/ui/slider"
import * as XivSwitch from "@/registry/allagan/ui/switch"
import * as XivTabs from "@/registry/allagan/ui/tabs"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const CODE = `<Tabs value={tab} onValueChange={setTab}>
  <TabsList>
    <TabsTrigger value="hotbar">Hotbar</TabsTrigger>
    <TabsTrigger value="cross">Cross</TabsTrigger>
  </TabsList>
</Tabs>

<Select items={layouts} value={layout} onValueChange={setLayout}>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    {layouts.map((item) => (
      <SelectItem key={item} value={item}>{item}</SelectItem>
    ))}
  </SelectContent>
</Select>

<Slider value={size} onValueChange={setSize} />

<Switch checked={numbers} onCheckedChange={setNumbers} />

<Button onClick={reset}>Reset</Button>`

/* Component names in gold and strings in blue: enough to find the parts by eye. */
const TOKENS = /(<\/?)([A-Z]\w*)|("[^"]*")/g

function Code() {
  const parts: React.ReactNode[] = []
  let end = 0
  for (const match of CODE.matchAll(TOKENS)) {
    parts.push(CODE.slice(end, match.index))
    parts.push(
      match[2] ? (
        <React.Fragment key={match.index}>
          {match[1]}
          <span className="text-(--code-name)">{match[2]}</span>
        </React.Fragment>
      ) : (
        <span key={match.index} className="text-(--code-string)">
          {match[3]}
        </span>
      )
    )
    end = match.index + match[0].length
  }
  parts.push(CODE.slice(end))
  return <code>{parts}</code>
}

const LAYOUTS = ["12 by 1", "6 by 2", "4 by 3", "3 by 4"]
const START = { tab: "hotbar", layout: "6 by 2", size: 70, numbers: true }

/* shadcn's own neutral light theme, so the stock panel isn't drawn in the site's in-game colours. */
const STOCK_THEME = {
  "--background": "oklch(1 0 0)",
  "--foreground": "oklch(0.145 0 0)",
  "--popover": "oklch(1 0 0)",
  "--popover-foreground": "oklch(0.145 0 0)",
  "--primary": "oklch(0.205 0 0)",
  "--primary-foreground": "oklch(0.985 0 0)",
  "--muted": "oklch(0.97 0 0)",
  "--muted-foreground": "oklch(0.5 0 0)",
  "--accent": "oklch(0.97 0 0)",
  "--accent-foreground": "oklch(0.205 0 0)",
  "--border": "oklch(0.922 0 0)",
  "--input": "oklch(0.87 0 0)",
  "--ring": "oklch(0.55 0 0)",
  "--radius": "0.625rem",
  colorScheme: "light",
} as React.CSSProperties

type Settings = typeof START
type PanelProps = {
  label: string
  settings: Settings
  change: (next: Partial<Settings>) => void
}

/* The rows both panels share. Only the components passed in differ. */
function Rows({
  label,
  settings,
  change,
  ui: {
    Button,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Slider,
    Switch,
    Tabs,
    TabsList,
    TabsTrigger,
  },
  popupStyle,
}: PanelProps & {
  ui: typeof STOCK | typeof XIV
  popupStyle?: React.CSSProperties
}) {
  const id = React.useId()
  return (
    <div className="flex flex-1 flex-col gap-7 xl:group-data-stacked/panels:gap-5">
      <Tabs
        value={settings.tab}
        onValueChange={(tab) => change({ tab: String(tab) })}
      >
        <TabsList aria-label={`${label} hotbar type`}>
          <TabsTrigger value="hotbar">Hotbar</TabsTrigger>
          <TabsTrigger value="cross">Cross</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex min-h-8 items-center justify-between gap-4">
        <span id={`${id}-layout`}>Layout</span>
        <Select
          items={LAYOUTS}
          value={settings.layout}
          onValueChange={(layout) => change({ layout: String(layout) })}
        >
          <SelectTrigger aria-labelledby={`${id}-layout`} className="min-w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent style={popupStyle}>
            {LAYOUTS.map((layout) => (
              <SelectItem key={layout} value={layout}>
                {layout}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Field className="flex min-h-8 items-center justify-between gap-4">
        <FieldLabel>Size</FieldLabel>
        <div className="flex w-40 items-center gap-3">
          <Slider
            value={[settings.size]}
            onValueChange={(size) =>
              change({ size: Array.isArray(size) ? size[0] : Number(size) })
            }
          />
          <span className="w-8 text-right tabular-nums">{settings.size}</span>
        </div>
      </Field>
      <div className="flex min-h-9 items-center justify-between gap-4">
        <label htmlFor={`${id}-numbers`}>Slot numbers</label>
        <Switch
          id={`${id}-numbers`}
          checked={settings.numbers}
          onCheckedChange={(numbers) => change({ numbers })}
          {...(popupStyle ? {} : { orientation: "horizontal" })}
        />
      </div>
      <Button className="mt-auto self-end" onClick={() => change(START)}>
        Reset
      </Button>
    </div>
  )
}

const STOCK = {
  ...StockButton,
  ...StockSelect,
  ...StockSlider,
  ...StockSwitch,
  ...StockTabs,
}
const XIV = {
  ...XivButton,
  ...XivSelect,
  ...XivSlider,
  ...XivSwitch,
  ...XivTabs,
}

/*
 * The same rows twice, over one state: shadcn's own components and AllaganUI's.
 * `stacked` puts one above the other on wide screens, beside a tall code block.
 */
function SameCodePanels({
  stacked,
  className,
}: {
  stacked?: boolean
  className?: string
}) {
  const [settings, setSettings] = React.useState(START)
  const change = (next: Partial<Settings>) =>
    setSettings((current) => ({ ...current, ...next }))

  return (
    <div
      data-stacked={stacked ? "" : undefined}
      className={cn(
        "group/panels grid gap-5 sm:grid-cols-2 xl:data-stacked:grid-cols-1",
        className
      )}
    >
      <figure className="flex flex-col gap-3">
        <figcaption className="flex items-baseline justify-between gap-3 border-b border-(--site-line) pb-2 leading-6">
          <span className="font-xiv-serif text-[1.0625rem] font-semibold text-(--site-heading)">
            shadcn
          </span>
          <span className="text-[0.9375rem] text-(--site-soft)">
            Default style
          </span>
        </figcaption>
        <div
          data-ui=""
          style={STOCK_THEME}
          className="flex min-h-[21rem] flex-1 rounded-xl bg-background p-5 font-sans text-sm text-foreground ring-1 ring-(--site-line) xl:group-data-stacked/panels:min-h-0"
        >
          <Rows
            label="shadcn"
            settings={settings}
            change={change}
            ui={STOCK}
            popupStyle={STOCK_THEME}
          />
        </div>
      </figure>
      <figure className="flex flex-col gap-3">
        <figcaption className="flex items-baseline justify-between gap-3 border-b border-(--site-line) pb-2 leading-6">
          <span className="font-xiv-serif text-[1.0625rem] font-semibold text-(--site-heading)">
            AllaganUI
          </span>
          <span className="text-[0.9375rem] text-(--site-soft)">
            In-game style
          </span>
        </figcaption>
        <Window
          data-ui=""
          className="min-h-[21rem] flex-1 xl:group-data-stacked/panels:min-h-0"
        >
          <WindowHeader>
            <WindowTitle>HUD Layout</WindowTitle>
          </WindowHeader>
          <WindowContent className="p-4 text-[0.9375rem] text-xiv-text xiv-outline">
            <Rows
              label="AllaganUI"
              settings={settings}
              change={change}
              ui={XIV}
            />
          </WindowContent>
        </Window>
      </figure>
    </div>
  )
}

/* The code both panels run, as a file. `--code-name` and `--code-string` color its tokens. */
function SameCodeSource({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-lg border border-(--site-line) bg-(--site-raise)",
        className
      )}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-b border-(--site-line) px-5 py-2.5 text-[0.875rem] leading-6 sm:px-8">
        <span translate="no" className="flex items-center gap-2 font-medium">
          <FileCode2Icon
            aria-hidden="true"
            className="size-4 text-(--site-soft)"
          />
          hud-layout.tsx
        </span>
        <span className="flex items-center gap-2 text-(--site-soft)">
          <Link2Icon aria-hidden="true" className="size-4" />
          Both panels in sync
        </span>
      </div>
      <pre
        tabIndex={0}
        role="region"
        aria-label="The code both panels run"
        translate="no"
        className="flex-1 overflow-x-auto p-5 font-mono text-[0.875rem] leading-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid sm:p-8 xl:max-[88rem]:text-[0.8125rem]"
      >
        <Code />
      </pre>
    </div>
  )
}

export { SameCodePanels, SameCodeSource }
