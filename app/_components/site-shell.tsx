import Link from "next/link"

import { MobileNav, SiteNav, type NavItem } from "@/app/_components/site-nav"
import { ThemePicker } from "@/app/_components/theme-picker"
import { registryEntries } from "@/app/_registry/entries"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* Only what the nav shows goes to the client, not the demos. */
const NAV_ITEMS: NavItem[] = registryEntries.map(
  ({ name, title, group, ffxiv }) => ({ name, title, group, ffxiv })
)

function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-[radial-gradient(ellipse_at_top,#1d2630,#0b0e12_70%)] text-xiv-text">
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-16 xiv-button-face rounded-full px-4 py-1 text-sm transition-transform outline-none focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid motion-reduce:transition-none"
      >
        Skip to content
      </a>
      <div className="mx-auto flex max-w-[90rem] gap-6 p-4 lg:p-6">
        <aside className="sticky top-6 hidden h-[calc(100svh-3rem)] w-60 shrink-0 lg:block">
          <Window className="h-full">
            <WindowHeader>
              <WindowTitle>
                <Link
                  href="/"
                  className="rounded-[2px] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) focus-visible:outline-solid"
                >
                  AllaganUI
                </Link>
              </WindowTitle>
            </WindowHeader>
            <WindowContent className="flex min-h-0 flex-col gap-2 px-1.5 pb-1.5">
              <SiteNav items={NAV_ITEMS} />
            </WindowContent>
          </Window>
        </aside>
        <main
          id="content"
          tabIndex={-1}
          className="flex min-w-0 flex-1 flex-col gap-6 outline-none"
        >
          <div className="flex items-center justify-between gap-4 lg:justify-end">
            <MobileNav items={NAV_ITEMS} />
            <ThemePicker />
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}

export { SiteShell }
