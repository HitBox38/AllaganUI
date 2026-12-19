import { ViewTransition } from "react"

/* Goes around a page's content, inside the page, so it leaves and arrives while the bar and footer stay. */
function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="site-page" exit="site-page" default="none">
      {children}
    </ViewTransition>
  )
}

/* Pairs a gallery picture with the stage on that component's page. */
function PictureTransition({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  return (
    <ViewTransition
      name={`component-${name}`}
      share="site-picture"
      default="none"
    >
      {children}
    </ViewTransition>
  )
}

export { PageTransition, PictureTransition }
