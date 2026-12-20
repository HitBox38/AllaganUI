"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"
import { cn } from "cn"

import { siteHeading, siteLink } from "@/app/_components/site-link"
import { SiteIcon } from "@/app/_components/theme-color"
import { ThemePicker } from "@/app/_components/theme-picker"
import { Button } from "@/registry/allagan/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/allagan/ui/dropdown-menu"

const GITHUB = "https://github.com/HitBox38/AllaganUI"
const HIDDEN = "/aetheryte"

const SECTIONS = [
  { id: "themes", label: "Themes" },
  { id: "install", label: "Install" },
]

/* The section under the middle of the screen, so the bar can mark it. */
function useCurrentSection(path: string) {
  const [seen, setSeen] = React.useState({ path, id: "" })
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries)
          setSeen((current) =>
            isIntersecting
              ? { path, id: target.id }
              : current.id === target.id
                ? { path, id: "" }
                : current
          )
      },
      { rootMargin: "-45% 0px -54% 0px" }
    )
    for (const { id } of SECTIONS) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [path])
  return seen.path === path ? seen.id : ""
}

const barLink = cn(
  siteLink,
  "aria-[current]:text-(--site-heading) aria-[current]:underline aria-[current]:decoration-2"
)

function SiteHeader() {
  const path = usePathname()
  const section = useCurrentSection(path)
  const hidden = path === HIDDEN
  const links = [
    {
      href: "/components",
      label: "Components",
      current:
        path === "/components"
          ? ("page" as const)
          : path.startsWith("/components/")
            ? ("true" as const)
            : undefined,
    },
    /* The hidden page has both sections too, so its visitors stay on it. */
    ...SECTIONS.map(({ id, label }) => ({
      href: `${hidden ? HIDDEN : "/"}#${id}`,
      label,
      current: section === id ? ("location" as const) : undefined,
    })),
  ]

  /* A link to the page you are on goes back to its top. */
  const toTop = (href: string) => () => {
    if (path === href) window.scrollTo({ top: 0 })
  }

  return (
    <header
      className={cn(
        "site-bar sticky top-0 z-40 flex h-16 items-center gap-x-4 px-(--site-edge) text-[0.9375rem] font-medium sm:gap-x-8",
        /* The scene behind the resting bar is bright in places. */
        hidden && "xiv-hud-outline"
      )}
    >
      <Link
        href="/"
        aria-current={path === "/" ? "page" : undefined}
        translate="no"
        onClick={toTop("/")}
        className={cn(
          siteLink,
          siteHeading,
          "gap-2 text-[1.375rem] font-semibold"
        )}
      >
        <SiteIcon />
        <span className="max-[400px]:sr-only">AllaganUI</span>
      </Link>
      <nav
        aria-label="Site"
        className="flex items-center gap-x-6 font-xiv-serif text-[1.0625rem] max-md:hidden"
      >
        {links.map(({ href, label, current }) => (
          <Link
            key={label}
            href={href}
            aria-current={current}
            onClick={toTop(href)}
            className={barLink}
          >
            {label}
          </Link>
        ))}
        <a href={GITHUB} className={cn(barLink, "max-lg:hidden")}>
          GitHub
        </a>
      </nav>
      <div className="ml-auto flex min-w-0 items-center gap-x-2 sm:gap-x-3">
        <ThemePicker
          labelClassName="text-[0.9375rem] text-(--site-ink) max-md:sr-only"
          selectClassName="text-sm data-[size=default]:h-8 max-lg:data-[size=default]:h-11 max-sm:w-32 max-sm:min-w-0 max-sm:pr-3"
        />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button className="h-11 gap-2 px-4 text-sm max-sm:w-11 max-sm:min-w-0 max-sm:px-0 md:hidden" />
            }
          >
            <MenuIcon aria-hidden="true" className="size-4.5" />
            <span className="max-sm:sr-only">Menu</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-52">
            {[
              ...links,
              { href: GITHUB, label: "GitHub", current: undefined },
            ].map(({ href, label, current }) => (
              <DropdownMenuItem
                key={label}
                render={<Link href={href} aria-current={current} />}
                onClick={toTop(href)}
                className="min-h-11 px-4 text-[1.0625rem] aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-4"
              >
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export { SiteHeader }
