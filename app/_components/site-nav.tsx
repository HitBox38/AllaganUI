"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/allagan/ui/button"
import { Input } from "@/registry/allagan/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/allagan/ui/sheet"

type NavItem = {
  name: string
  title: string
  group: "foundation" | "controls" | "hud"
  ffxiv: string
}

const GROUPS = [
  { key: "foundation", label: "Foundation" },
  { key: "controls", label: "Controls" },
  { key: "hud", label: "HUD" },
] as const

function useCurrentItem() {
  const pathname = usePathname()
  const match = /^\/components\/([^/]+)/.exec(pathname)
  return match?.[1]
}

function matches(item: NavItem, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [item.title, item.name, item.ffxiv].some((text) =>
    text.toLowerCase().includes(q)
  )
}

/* The filter and the grouped list. The list scrolls on its own; the filter stays on top. */
function NavList({
  items,
  onNavigate,
  className,
}: {
  items: NavItem[]
  onNavigate?: () => void
  className?: string
}) {
  const current = useCurrentItem()
  const [query, setQuery] = React.useState("")
  const scroller = React.useRef<HTMLDivElement>(null)
  const filterId = React.useId()
  const visible = items.filter((item) => matches(item, query))

  const unfiltered = query.trim() === ""

  /*
   * Bring the open page's link into view when it is out of sight: on a deep
   * link, when a filter is cleared, and when the list is shown again (a
   * breakpoint change). Only the list scrolls, never the page.
   */
  React.useEffect(() => {
    const box = scroller.current
    if (!box || !unfiltered) return
    const reveal = () => {
      const link = box.querySelector<HTMLElement>('[aria-current="page"]')
      if (!link || box.clientHeight === 0) return
      const outer = box.getBoundingClientRect()
      const inner = link.getBoundingClientRect()
      const margin = 24
      if (inner.top < outer.top + margin)
        box.scrollTop -= outer.top + margin - inner.top
      else if (inner.bottom > outer.bottom - margin)
        box.scrollTop += inner.bottom - outer.bottom + margin
    }
    reveal()
    let height = box.clientHeight
    const observer = new ResizeObserver(() => {
      if (height === 0) reveal()
      height = box.clientHeight
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [current, unfiltered])

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-2", className)}>
      <div className="px-1">
        <label htmlFor={filterId} className="sr-only">
          Filter components
        </label>
        <Input
          id={filterId}
          type="search"
          placeholder="Filter components"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.preventDefault()
              setQuery("")
            }
          }}
          className="h-6 text-[0.8125rem]"
        />
      </div>
      <div
        ref={scroller}
        className="min-h-0 flex-1 xiv-scrollbar overflow-y-auto overscroll-contain"
      >
        <nav aria-label="Components" className="flex flex-col gap-4 pb-2">
          {GROUPS.map((group) => {
            const entries = visible.filter((item) => item.group === group.key)
            if (entries.length === 0) return null
            return (
              <div key={group.key} className="flex flex-col">
                <span className="px-2.5 pb-1 xiv-wide text-[0.625rem] text-xiv-text-strong xiv-outline">
                  {group.label}
                </span>
                <ul className="flex flex-col">
                  {entries.map((entry) => (
                    <li key={entry.name}>
                      <Link
                        href={`/components/${entry.name}`}
                        aria-current={
                          entry.name === current ? "page" : undefined
                        }
                        onClick={onNavigate}
                        className="block rounded-[2px] px-2.5 xiv-heading text-[0.9375rem] leading-6 outline-none hover:brightness-125 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid aria-[current=page]:xiv-selected aria-[current=page]:text-xiv-selected-text forced-colors:aria-[current=page]:underline forced-colors:aria-[current=page]:decoration-2 forced-colors:aria-[current=page]:underline-offset-3"
                      >
                        {entry.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          {visible.length === 0 ? (
            <p className="px-2.5 text-[0.8125rem] text-xiv-text-dim">
              No component matches “{query.trim()}”.
            </p>
          ) : null}
        </nav>
      </div>
    </div>
  )
}

function SiteNav({ items }: { items: NavItem[] }) {
  return <NavList items={items} />
}

/* Below the lg breakpoint the sidebar moves into a sheet opened from the top bar. */
function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="default"
            size="sm"
            className="gap-1.5 max-lg:h-10 max-lg:px-4 lg:hidden"
          />
        }
      >
        <Menu aria-hidden="true" className="size-3.5" />
        Components
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-72 max-w-[85vw] gap-2 overflow-hidden"
      >
        <SheetHeader>
          <SheetTitle>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="rounded-[2px] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
            >
              AllaganUI
            </Link>
          </SheetTitle>
        </SheetHeader>
        <NavList
          items={items}
          onNavigate={() => setOpen(false)}
          className="px-1.5"
        />
      </SheetContent>
    </Sheet>
  )
}

export { MobileNav, SiteNav, type NavItem }
