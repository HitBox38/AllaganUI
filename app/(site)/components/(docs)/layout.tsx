import { DocsShell } from "@/app/_components/docs-shell"

/* The shell lives in a layout so the sidebar, its scroll position and its filter survive navigation. */
export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DocsShell>{children}</DocsShell>
}
