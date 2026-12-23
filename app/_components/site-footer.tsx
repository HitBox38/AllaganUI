"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

import { siteLink } from "@/app/_components/site-link"

/* A small aetheryte crystal. It is the only way into the hidden page and, lit, the way back. */
function Crystal({ lit }: { lit: boolean }) {
  return (
    <Link
      href={lit ? "/" : "/aetheryte"}
      prefetch={false}
      aria-label={lit ? "Return home" : "Aetheryte"}
      className="group -mr-3 grid size-11 place-items-center rounded-sm text-(--site-soft) outline-none focus-visible:outline-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid"
    >
      <svg
        viewBox="0 0 14 24"
        aria-hidden="true"
        className={cn(
          "h-6 overflow-visible transition-[color,filter] duration-200 group-hover:text-[#3f9be0] group-hover:drop-shadow-[0_0_6px_rgb(63_155_224/60%)]",
          lit && "text-[#3f9be0] group-hover:text-[#8fc9f5]"
        )}
      >
        <path d="M7 0 14 8 7 24Z" fill="currentColor" opacity="0.55" />
        <path d="M7 0 0 8 7 24Z" fill="currentColor" opacity="0.8" />
        <path d="M7 0 10 8.6 7 24 4 8.6Z" fill="currentColor" />
      </svg>
    </Link>
  )
}

function SiteFooter() {
  const hidden = usePathname() === "/aetheryte"
  return (
    <footer className="flex flex-wrap items-center gap-x-8 gap-y-3 px-(--site-edge) pt-28 pb-8 text-[0.9375rem] leading-6 lg:pt-40">
      <div className="basis-full lg:flex-1">
        <p className="max-w-[46rem] text-pretty text-(--site-soft)">
          Final Fantasy XIV is a trademark of Square Enix. This project is not
          affiliated with or endorsed by Square Enix.
        </p>
        <p className="text-(--site-soft)">© SQUARE ENIX</p>
      </div>
      <nav aria-label="Footer" className="flex gap-x-6">
        <Link href="/" className={siteLink}>
          Home
        </Link>
        <Link href="/components" className={siteLink}>
          Components
        </Link>
        <a href="https://github.com/HitBox38/AllaganUI" className={siteLink}>
          GitHub
        </a>
      </nav>
      <div className="max-lg:ml-auto">
        <Crystal lit={hidden} />
      </div>
    </footer>
  )
}

export { SiteFooter }
