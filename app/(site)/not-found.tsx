import Link from "next/link"
import { cn } from "cn"

import { siteHeading, siteLink } from "@/app/_components/site-link"
import { buttonVariants } from "@/registry/allagan/ui/button"

export default function NotFound() {
  return (
    <main
      id="content"
      tabIndex={-1}
      className="px-(--site-edge) pt-16 outline-none lg:pt-24"
    >
      <h1
        className={cn(
          siteHeading,
          "text-[clamp(1.75rem,1.25rem+2vw,2.75rem)] leading-[1.12]"
        )}
      >
        Page not found
      </h1>
      <p className="mt-4 text-[1.125rem] leading-7">
        This address doesn&apos;t match a page or component.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
        <Link
          href="/components"
          className={cn(buttonVariants(), "h-12 px-8 text-base")}
        >
          Browse components
        </Link>
        <Link
          href="/"
          className={cn(siteLink, "text-base font-medium underline")}
        >
          Home
        </Link>
      </div>
    </main>
  )
}
