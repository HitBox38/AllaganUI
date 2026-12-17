import Link from "next/link"

import { SiteNav } from "@/app/_components/site-nav"
import { ThemePicker } from "@/app/_components/theme-picker"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

function SiteShell({
  current,
  children,
}: {
  current?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-[radial-gradient(ellipse_at_top,#1d2630,#0b0e12_70%)] text-xiv-text">
      <div className="mx-auto flex max-w-[90rem] gap-6 p-6">
        <aside className="sticky top-6 h-[calc(100svh-3rem)] w-60 shrink-0">
          <Window className="h-full">
            <WindowHeader>
              <WindowTitle>
                <Link href="/">AllaganUI</Link>
              </WindowTitle>
            </WindowHeader>
            <WindowContent className="xiv-scrollbar overflow-y-auto px-1.5">
              <SiteNav current={current} />
            </WindowContent>
          </Window>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex items-center justify-end gap-4">
            <ThemePicker />
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}

export { SiteShell }
