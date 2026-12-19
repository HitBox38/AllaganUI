import { MobileNav, SiteNav, type NavItem } from "@/app/_components/site-nav"
import { registryEntries } from "@/app/_registry/entries"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* Only what the list shows and searches goes to the client. */
const NAV_ITEMS: NavItem[] = registryEntries.map(
  ({ name, title, group, ffxiv, shadcn, description }) => ({
    name,
    title,
    group,
    ffxiv,
    shadcn,
    description,
  })
)

/* A component's page beside the list of all of them. The list keeps its place and filter between pages. */
function DocsShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-x-10 px-(--site-edge) pt-6 lg:pt-8">
      <aside className="sticky top-22 hidden h-[calc(100svh-7rem)] w-60 shrink-0 lg:block">
        <Window className="h-full">
          <WindowHeader>
            <WindowTitle>Components</WindowTitle>
          </WindowHeader>
          <WindowContent className="flex min-h-0 flex-col gap-2 px-1.5 pb-1.5">
            <SiteNav items={NAV_ITEMS} />
          </WindowContent>
        </Window>
      </aside>
      <main
        id="content"
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col gap-8 outline-none"
      >
        <MobileNav items={NAV_ITEMS} />
        {children}
      </main>
    </div>
  )
}

export { DocsShell }
