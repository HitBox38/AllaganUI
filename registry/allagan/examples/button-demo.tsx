"use client"

import { useEffect, useRef, useState } from "react"
import {
  FlameIcon,
  LayoutListIcon,
  ListTreeIcon,
  SparklesIcon,
  SwordIcon,
  SwordsIcon,
  WandSparklesIcon,
} from "lucide-react"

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
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/allagan/ui/toggle-group"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowDescription,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

type Action = {
  name: string
  level: number
  tone: IconTone
  icon: React.ReactElement
  /* The action this one changes into when its conditions are met, if the reference shows it. */
  changesInto?: string
  /* Has an Action Change Settings button under it. */
  change?: boolean
  gapBefore?: boolean
}

const ACTIONS: Action[] = [
  {
    name: "Doom Spike",
    level: 40,
    tone: "fire",
    icon: <SwordsIcon aria-hidden="true" />,
  },
  {
    name: "Battle Litany",
    level: 52,
    tone: "steel",
    icon: <WandSparklesIcon aria-hidden="true" />,
    gapBefore: true,
  },
  {
    name: "Geirskogul",
    level: 60,
    /* Indigo-blue art (#6167b9, #323979, lit #bdccfb in the reference): the tank blue. */
    tone: "tank",
    icon: <SparklesIcon aria-hidden="true" />,
    change: true,
    changesInto: "Nastrond",
    gapBefore: true,
  },
  {
    name: "Nastrond",
    level: 70,
    tone: "dps",
    icon: <SwordIcon aria-hidden="true" />,
  },
  {
    name: "Stardiver",
    level: 80,
    /* Crimson-magenta art (#be4466, #b23870, #943044 in the reference). */
    tone: "dps",
    icon: <FlameIcon aria-hidden="true" />,
    change: true,
  },
]

function ActionCard({
  action,
  badge,
  className,
}: {
  action: Action
  /* The small gold mark on the icon in the list: "change" on an action that changes, "target" on the action it becomes. */
  badge?: "change" | "target"
  className?: string
}) {
  return (
    <Card
      size="sm"
      className={[
        "h-[2.875rem] flex-row items-center gap-2.5 py-0 pl-1",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="relative size-[2.375rem] shrink-0 overflow-hidden rounded-[0.25rem] border border-black/80 shadow-[inset_0_1px_0_rgb(255_255_255/30%),0_1px_2px_rgb(0_0_0/60%)]">
        <IconTile tone={action.tone} icon={action.icon} />
        {badge ? (
          <ActionChangeBadge
            target={badge === "target"}
            className="absolute bottom-[0.0625rem] left-[0.1875rem] h-[0.4375rem] w-[0.75rem]"
          />
        ) : null}
      </span>
      <CardHeader className="gap-0 px-0">
        <CardTitle>{action.name}</CardTitle>
        <CardDescription>Lv. {action.level}</CardDescription>
      </CardHeader>
    </Card>
  )
}

type ActionSettings = { change: boolean; recast: boolean }
const DEFAULT_SETTINGS: ActionSettings = { change: true, recast: false }

/* The action-change mark, sampled from neon-checkbox-recast-setting-patch70-01 at 10×6 px: a gold
   square with a cream rim and a white dot, and a cream arrowhead pointing right. It sits before the
   "Action Change Settings" label and in the bottom-left corner of the icons in the list. On the
   action that is changed into, the arrow comes first and points into the square. */
function ActionChangeBadge({
  className,
  target = false,
}: {
  className?: string
  target?: boolean
}) {
  const box = target ? 4.5 : 0.5
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 6"
      className={[
        "drop-shadow-[0_0_0.5px_rgb(40_25_0/90%)] drop-shadow-[0_1px_0_rgb(0_0_0/60%)]",
        className,
      ].join(" ")}
    >
      <rect
        x={box}
        y="0.5"
        width="5"
        height="5"
        rx="1"
        fill="#d6a23c"
        stroke="#efdcaa"
      />
      <rect
        x={box + 1.5}
        y="2.1"
        width="1.6"
        height="1.8"
        rx="0.3"
        fill="#fffef2"
      />
      <path
        d={target ? "M0.4 0.9 4.3 3 0.4 5.1z" : "M5.7 0.9 9.6 3 5.7 5.1z"}
        fill="#fff4cf"
      />
    </svg>
  )
}

export default function ButtonDemo() {
  /* Close hides the window and focus moves to the main-menu entry that opens it again;
     reopening moves focus back into the window. */
  const [open, setOpen] = useState(true)
  const reopened = useRef(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])
  /* The settings window takes focus when it opens, scrolled into view on narrow screens; Confirm,
     Cancel and X give focus back to the Action Change Settings button that opened it. */
  const editorRef = useRef<HTMLElement>(null)
  const firstControlRef = useRef<HTMLButtonElement>(null)
  const openers = useRef<Record<string, HTMLButtonElement | null>>({})
  const returnTo = useRef<string | null>(null)
  /* Display Mode: the plain list, or a tree that nests each action under the one it changes from. */
  const [view, setView] = useState<string[]>(["list"])
  /* The action whose Action Change Settings window is open beside the list. */
  const [settingsFor, setSettingsFor] = useState<Action | null>(null)
  /* Each action's saved settings, and the draft the open window edits: Confirm saves it, Cancel and X drop it. */
  const [saved, setSaved] = useState<Record<string, ActionSettings>>({})
  const [draft, setDraft] = useState<ActionSettings>(DEFAULT_SETTINGS)
  const openSettings = (action: Action | null) => {
    if (action) setDraft(saved[action.name] ?? DEFAULT_SETTINGS)
    setSettingsFor(action)
  }
  const closeSettings = () => {
    returnTo.current = settingsFor?.name ?? null
    setSettingsFor(null)
  }
  useEffect(() => {
    if (settingsFor) {
      editorRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" })
      firstControlRef.current?.focus({ preventScroll: true })
    } else if (returnTo.current) {
      openers.current[returnTo.current]?.focus()
      returnTo.current = null
    }
  }, [settingsFor])

  if (!open)
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Actions &amp; Traits
      </Button>
    )

  const tree = view[0] === "tree"
  const target = settingsFor?.changesInto
    ? ACTIONS.find((a) => a.name === settingsFor.changesInto)
    : undefined

  return (
    <div
      className="flex items-start gap-8"
      // At narrow widths the stage pans: keep whatever takes focus, and the settings window it opens, in view.
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
      }}
    >
      <Window className="w-[16rem] shrink-0">
        <WindowHeader>
          <span className="font-xiv-numeric text-[0.6875rem] whitespace-nowrap text-xiv-text-strong xiv-outline">
            LEVEL 90
          </span>
          {/* The Dragoon crest: a lance head with two swept horns over a dark pointed body,
              1.3× the DRAGOON cap height (17 against 13px in the reference). */}
          <svg
            aria-hidden="true"
            viewBox="0 0 12 20"
            className="h-[1.125rem] w-[0.675rem] shrink-0 drop-shadow-[0_1px_0_rgb(0_0_0/80%)]"
          >
            <path
              d="M2.4 8.2 6 19.2 9.6 8.2C8.4 9.3 7.2 9.7 6 9.7S3.6 9.3 2.4 8.2Z"
              fill="#20180f"
              stroke="#cab077"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path
              d="M1.4 1.2C1.2 5 2.6 7.6 6 8.4 9.4 7.6 10.8 5 10.6 1.2M6 0.6V16.4"
              fill="none"
              stroke="#cab077"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="mr-auto xiv-heading text-xl leading-none text-xiv-gold xiv-outline">
            Dragoon
          </span>
          <WindowClose
            ref={closeRef}
            onClick={() => {
              setOpen(false)
              setSettingsFor(null)
            }}
          />
        </WindowHeader>
        {/* The reference keeps a 13px gutter right of the cards (15px at our 46px card) for the
            list's scrollbar. Ours holds only the five actions the reference shows, which fit the
            window, so the gutter stays empty: a thumb would promise rows that aren't there. */}
        <WindowContent className="gap-1 py-1.5 pr-[0.9375rem] pl-2">
          {ACTIONS.map((action) => {
            const child =
              tree && ACTIONS.some((a) => a.changesInto === action.name)
            return (
              <div
                key={action.name}
                className={[
                  "relative flex flex-col gap-0.5",
                  action.gapBefore && !child ? "mt-5" : "",
                  child
                    ? "ml-5 before:absolute before:top-0 before:-left-3 before:h-1/2 before:w-2.5 before:rounded-bl-[3px] before:border-b before:border-l before:border-(color:--xiv-frame-hi)/70"
                    : "",
                ].join(" ")}
              >
                <ActionCard
                  action={action}
                  badge={
                    action.change
                      ? "change"
                      : ACTIONS.some((a) => a.changesInto === action.name)
                        ? "target"
                        : undefined
                  }
                />
                {action.change ? (
                  <Button
                    size="sm"
                    className="w-full"
                    aria-label={`Action Change Settings: ${action.name}`}
                    aria-expanded={settingsFor?.name === action.name}
                    ref={(node) => {
                      openers.current[action.name] = node
                    }}
                    onClick={() =>
                      settingsFor?.name === action.name
                        ? closeSettings()
                        : openSettings(action)
                    }
                  >
                    {/* The label stays centred; the arrow sits just before it, as in game. */}
                    <span className="relative">
                      <ActionChangeBadge className="absolute top-1/2 right-full mr-1.5 h-[0.5rem] w-[0.8125rem] -translate-y-1/2" />
                      Action Change Settings
                    </span>
                  </Button>
                ) : null}
              </div>
            )
          })}
        </WindowContent>
        <WindowFooter className="justify-start gap-2 px-2.5 pb-2">
          <span
            id="dragoon-display-mode"
            className="mr-auto xiv-wide text-[0.875rem] xiv-glow-orange"
          >
            Display Mode
          </span>
          <ToggleGroup
            value={view}
            onValueChange={(value: string[]) => value.length && setView(value)}
            deselectable={false}
            aria-labelledby="dragoon-display-mode"
          >
            <ToggleGroupItem value="list" aria-label="List view">
              <LayoutListIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="tree" aria-label="Tree view">
              <ListTreeIcon />
            </ToggleGroupItem>
          </ToggleGroup>
        </WindowFooter>
      </Window>

      {/* In the reference the editor is 305×345px, 1.13× as tall as it is wide, and the recast line
          is 255px; ours is 323px, so at our type scale the editor is 24.25×27.5rem. 24.5rem keeps
          the recast line on one line, as the game does, inside our window padding. Its cards are
          the same size as the list's. */}
      {settingsFor ? (
        <Window
          ref={editorRef}
          className="min-h-[27.5rem] w-[24.5rem] shrink-0"
        >
          <WindowHeader>
            <WindowTitle>Action Change Settings</WindowTitle>
            <WindowClose onClick={closeSettings} />
          </WindowHeader>
          <WindowContent className="gap-2">
            <WindowDescription>
              Adjust settings for the actions below when requirements for
              execution are met.
            </WindowDescription>
            <div className="flex flex-col gap-0.5">
              <label className="flex items-center gap-2 pl-0.5 text-[0.9375rem] xiv-outline">
                <Checkbox
                  ref={firstControlRef}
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
            <div className="mt-5 flex flex-col items-center gap-3.5">
              <ActionCard action={settingsFor} className="w-[14.75rem]" />
              {target ? (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 40 14"
                    className="h-3 w-9 drop-shadow-[0_0_2px_rgb(232_156_40/85%)]"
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
                  <ActionCard action={target} className="w-[14.75rem]" />
                </>
              ) : null}
            </div>
          </WindowContent>
          <WindowFooter className="justify-center gap-7.5 pb-3">
            <Button
              className="w-34"
              onClick={() => {
                if (settingsFor)
                  setSaved({ ...saved, [settingsFor.name]: draft })
                closeSettings()
              }}
            >
              Confirm
            </Button>
            <Button className="w-34" onClick={closeSettings}>
              Cancel
            </Button>
          </WindowFooter>
        </Window>
      ) : null}
    </div>
  )
}
