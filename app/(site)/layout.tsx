import { SiteShell } from "@/app/_components/site-shell"

/* The shell lives in a layout so the sidebar, its scroll position and its filter survive navigation. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <SiteShell>{children}</SiteShell>
}
