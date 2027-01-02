"use client"

import { cn } from "cn"

import { siteHeading } from "@/app/_components/site-link"
import { Button } from "@/registry/allagan/ui/button"

/* A page that broke. The bar and footer around it still work. */
export default function PageError({ retry }: { retry: () => void }) {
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
        This page failed to load
      </h1>
      <Button onClick={() => retry()} className="mt-7 h-12 px-8 text-base">
        Try again
      </Button>
    </main>
  )
}
