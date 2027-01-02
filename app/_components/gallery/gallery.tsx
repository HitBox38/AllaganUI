"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { setPicks, togglePick, usePicks } from "@/app/_components/gallery/picks"
import { Preview } from "@/app/_components/gallery/preview"
import { CopyButton } from "@/app/_components/home/copy-button"
import { isTyping } from "@/app/_components/is-typing"
import { installCommand } from "@/app/_components/install-command"
import { PictureTransition } from "@/app/_components/page-transition"
import { search, type Searchable } from "@/app/_components/search"
import { siteHeading, siteLink } from "@/app/_components/site-link"
import type { RegistryEntry } from "@/app/_registry/entries"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { Input } from "@/registry/allagan/ui/input"
import { Kbd } from "@/registry/allagan/ui/kbd"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/allagan/ui/toggle-group"

type Group = RegistryEntry["group"]
type GalleryItem = Searchable & { group: Group }

const GROUPS: { key: Group; label: string; text: string }[] = [
  {
    key: "foundation",
    label: "Foundation",
    text: "The window frame, bars and slots the other components are built from.",
  },
  {
    key: "controls",
    label: "Controls",
    text: "Everyday controls with shadcn's part names, drawn as the game draws them.",
  },
  {
    key: "hud",
    label: "HUD",
    text: "What shadcn has no match for, from the hotbar to whole game windows.",
  },
]

const SUGGESTIONS = ["modal", "health", "menu", "form", "quests"]

const INDEX = "/components"

/* The address of a search, so it can be shared and the back button returns to it. */
function address(query: string, group: string) {
  const params = new URLSearchParams()
  if (query.trim()) params.set("q", query.trim())
  if (group !== "all") params.set("group", group)
  const text = params.toString()
  return text ? `${INDEX}?${text}` : INDEX
}

/* Reports the search in the address. Reading it apart from the gallery lets the gallery prerender. */
function Address({
  onChange,
}: {
  onChange: (query: string, group: string) => void
}) {
  const params = useSearchParams()
  const query = params.get("q") ?? ""
  const asked = params.get("group")
  const group = GROUPS.some(({ key }) => key === asked) ? asked! : "all"
  const report = React.useEffectEvent(onChange)
  React.useLayoutEffect(() => {
    report(query, group)
  }, [query, group])
  return null
}

function look(items: GalleryItem[], query: string, group: string) {
  const inGroup = items.filter(
    (item) => group === "all" || item.group === group
  )
  const found = search(query, inGroup)
  return { found, searching: found !== inGroup }
}

const Card = React.memo(function Card({
  item,
  picked,
}: {
  item: GalleryItem
  picked: boolean
}) {
  return (
    <li className="group/card relative flex flex-col">
      <PictureTransition name={item.name}>
        <Preview
          name={item.name}
          className="h-52 [clip-path:polygon(1.25rem_0,100%_0,100%_100%,0_100%,0_1.25rem)]"
        />
      </PictureTransition>
      <div className="flex items-start justify-between gap-4 pt-3">
        <div className="min-w-0">
          <h3
            className={cn(
              siteHeading,
              "text-[1.1875rem] leading-7 font-semibold"
            )}
          >
            <Link
              href={`${INDEX}/${item.name}`}
              className="underline-offset-4 outline-none group-hover/card:underline group-hover/card:decoration-2 after:absolute after:inset-0 after:rounded-sm focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-(--site-focus) focus-visible:after:outline-solid"
            >
              {item.title}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-[0.9375rem] leading-[1.375rem] text-(--site-soft)">
            {/* Where the game has the same name for it, what it is says more. */}
            {item.ffxiv === item.title ? item.description : item.ffxiv}
          </p>
        </div>
        {/* Above the link that covers the card. */}
        <label className="relative z-10 -my-1.5 -mr-2 flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 px-2 text-[0.9375rem]">
          <Checkbox
            checked={picked}
            onCheckedChange={() => togglePick(item.name)}
            aria-label={`Add ${item.title} to the install command`}
            className="size-4"
          />
          Add
        </label>
      </div>
    </li>
  )
})

const grid =
  "mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-x-6 gap-y-10"

/* One command for everything ticked. It stays in reach at the foot of the screen. */
function Tray({ picks }: { picks: string[] }) {
  const command = installCommand(picks)
  return (
    <>
      <p role="status" className="sr-only">
        {picks.length > 0 &&
          `${picks.length} ${picks.length === 1 ? "component" : "components"} in the install command`}
      </p>
      {picks.length > 0 && (
        <section
          aria-label="Install command"
          className="xiv-window sticky bottom-4 z-30 mt-12 grid items-center gap-x-6 gap-y-3 px-5 py-4 text-xiv-text motion-safe:animate-[xiv-window-open_160ms_ease-out] md:grid-cols-[minmax(0,1fr)_auto]"
        >
          {/* The status above already says it to screen readers. */}
          <p
            aria-hidden="true"
            className="text-[0.9375rem] leading-6 font-medium md:col-span-2"
          >
            {picks.length} selected
          </p>
          <pre
            tabIndex={0}
            aria-label="Command"
            className="max-h-18 [scrollbar-width:thin] overflow-y-auto rounded-sm font-mono text-[0.875rem] leading-6 break-words whitespace-pre-wrap text-xiv-text-strong outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
          >
            <code translate="no">{command}</code>
          </pre>
          <div className="flex items-center gap-3">
            <CopyButton
              text={command}
              label="Copy command"
              className="h-11 min-w-38 text-[0.9375rem]"
            />
            <Button
              onClick={() => setPicks([])}
              className="h-11 px-5 text-[0.9375rem]"
            >
              Clear
            </Button>
          </div>
        </section>
      )}
    </>
  )
}

/* Kept apart from the field: the list is heavy, and redrawing it must not hold up typing. */
const Results = React.memo(function Results({
  items,
  query,
  group,
  picks,
  onSearch,
}: {
  items: GalleryItem[]
  query: string
  group: string
  picks: string[]
  onSearch: (query: string, group: string) => void
}) {
  const card = (item: GalleryItem) => (
    <Card key={item.name} item={item} picked={picks.includes(item.name)} />
  )
  return query ? (
    <section aria-labelledby="results-title" className="pt-8">
      <h2
        id="results-title"
        className={cn(
          siteHeading,
          "line-clamp-2 text-[1.625rem] leading-9 [overflow-wrap:anywhere]"
        )}
      >
        {items.length ? "Results for" : "Nothing matches"} &quot;{query}&quot;
      </h2>
      {items.length ? (
        <ul className={grid}>{items.map(card)}</ul>
      ) : (
        <div className="mt-3 max-w-[40rem] text-[1.0625rem] leading-7">
          <p>
            {group === "all"
              ? "You can search by component name, by what the game calls it or by what it does. Try one of these:"
              : `Only ${GROUPS.find(({ key }) => key === group)?.label} components were searched. Look through all of them, or try one of these:`}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {group !== "all" && (
              <Button
                onClick={() => onSearch(query, "all")}
                className="h-11 px-5 text-[0.9375rem]"
              >
                Search all components
              </Button>
            )}
            {SUGGESTIONS.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => onSearch(word, "all")}
                className={cn(
                  siteLink,
                  "min-h-11 cursor-pointer font-medium underline"
                )}
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  ) : (
    GROUPS.map(({ key, label, text }) => {
      const entries = items.filter((item) => item.group === key)
      if (entries.length === 0) return null
      return (
        <section
          key={key}
          aria-labelledby={`${key}-title`}
          className="pt-8 [&+section]:pt-24"
        >
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
            <h2
              id={`${key}-title`}
              className={cn(
                siteHeading,
                "text-[1.75rem] leading-9 lg:text-[2.125rem] lg:leading-10"
              )}
            >
              {label}
            </h2>
            <p className="max-w-[44rem] text-[1.0625rem] leading-7 text-pretty">
              {text}
            </p>
          </div>
          <ul className={grid}>{entries.map(card)}</ul>
        </section>
      )
    })
  )
})

function Gallery({ items }: { items: GalleryItem[] }) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [group, setGroup] = React.useState("all")
  const field = React.useRef<HTMLInputElement>(null)
  const top = React.useRef<HTMLDivElement>(null)
  const picks = usePicks()
  /* The last address written here. Its echo must not overwrite what was typed since. */
  const written = React.useRef(INDEX)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  React.useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey)
        return
      if (isTyping(event.target)) return
      event.preventDefault()
      field.current?.focus()
      field.current?.select()
    }
    document.addEventListener("keydown", focus)
    return () => document.removeEventListener("keydown", focus)
  }, [])

  /*
   * The field keeps its own text. Controlled, React would put the last drawn
   * text back while the list is being redrawn, and fast typing lost letters.
   */
  const show = React.useCallback((nextQuery: string, nextGroup: string) => {
    if (field.current && field.current.value !== nextQuery)
      field.current.value = nextQuery
    setQuery(nextQuery)
    setGroup(nextGroup)
  }, [])

  const change = React.useCallback(
    (nextQuery: string, nextGroup: string) => {
      show(nextQuery, nextGroup)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        written.current = address(nextQuery, nextGroup)
        window.history.replaceState(null, "", written.current)
      }, 250)
      /* A new list is read from its start. */
      if (top.current && top.current.getBoundingClientRect().top < 64)
        top.current.scrollIntoView({ behavior: "instant" })
    },
    [show]
  )

  /* What was typed before the page could listen. */
  React.useEffect(() => {
    if (field.current?.value) setQuery(field.current.value)
  }, [])

  function readAddress(nextQuery: string, nextGroup: string) {
    const next = address(nextQuery, nextGroup)
    if (next === written.current) return
    window.clearTimeout(timer.current)
    written.current = next
    show(nextQuery, nextGroup)
  }

  /* The field answers at once; the list follows as soon as there is time to draw it. */
  const shownQuery = React.useDeferredValue(query)
  const shownGroup = React.useDeferredValue(group)
  const { found, searching } = React.useMemo(
    () => look(items, shownQuery, shownGroup),
    [items, shownQuery, shownGroup]
  )
  const count = `${found.length} ${found.length === 1 ? "component" : "components"}`

  return (
    <div data-gallery="" className="px-(--site-edge)">
      {/* Marks where the list starts: the toolbar itself sticks, so it can't. */}
      <div ref={top} className="-scroll-mt-4 lg:-scroll-mt-24" />
      <div className="site-toolbar z-30 mx-[calc(var(--site-edge)*-1)] lg:sticky lg:top-16">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            /* Asks again: the list may still be catching up with the field. */
            const now = look(items, field.current?.value ?? "", group)
            if (now.searching && now.found[0])
              router.push(`${INDEX}/${now.found[0].name}`)
          }}
          className="flex flex-wrap items-center gap-x-6 gap-y-4 px-(--site-edge) py-4"
        >
          <div className="relative min-w-0 flex-1 basis-72 lg:max-w-[34rem]">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-xiv-input-text"
            />
            <Input
              ref={field}
              type="search"
              name="q"
              aria-label="Search components"
              placeholder="Search components"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              onValueChange={(next) => change(String(next), group)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.value) {
                  event.preventDefault()
                  change("", group)
                }
              }}
              className="h-12 rounded-md pr-14 pl-12 text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  change("", group)
                  field.current?.focus()
                }}
                className="absolute top-0.5 right-0.5 grid size-11 cursor-pointer place-items-center rounded-md text-xiv-input-text outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--ring) focus-visible:outline-solid"
              >
                <XIcon aria-hidden="true" className="size-5" />
              </button>
            ) : (
              <Kbd
                aria-hidden="true"
                className="absolute top-1/2 right-4 -translate-y-1/2 justify-center pointer-coarse:hidden"
              >
                /
              </Kbd>
            )}
          </div>
          <ToggleGroup
            aria-label="Show"
            deselectable={false}
            value={[group]}
            onValueChange={([next]) => change(query, next ?? "all")}
            className="max-sm:w-full"
          >
            {[{ key: "all", label: "All" }, ...GROUPS].map(({ key, label }) => (
              <ToggleGroupItem
                key={key}
                value={key}
                className="h-11 cursor-pointer px-4 text-[0.9375rem] max-sm:flex-auto max-sm:px-1"
              >
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p role="status" className="text-[0.9375rem] lg:ml-auto">
            {/* The heading already counts all of them. */}
            {found.length === 0
              ? "No matches"
              : found.length < items.length && count}
          </p>
        </form>
      </div>
      {/* After the field, which has to be there when the address is read. */}
      <React.Suspense fallback={null}>
        <Address onChange={readAddress} />
      </React.Suspense>

      <Results
        items={found}
        query={searching ? shownQuery.trim() : ""}
        group={shownGroup}
        picks={picks}
        onSearch={change}
      />
      <Tray picks={picks} />
    </div>
  )
}

export { Gallery, type GalleryItem }
