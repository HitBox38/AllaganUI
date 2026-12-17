"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowBigLeftIcon, StarIcon } from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import { Separator } from "@/registry/allagan/ui/separator"
import { Window, WindowClose } from "@/registry/allagan/ui/window"

const DESTINATIONS = [
  { name: "Limsa Lominsa Aetheryte Plaza", aetheryte: true, previous: true },
  { name: "Arcanists' Guild" },
  { name: "Fishermen's Guild" },
]

const arrow =
  "size-4 shrink-0 fill-[#f4f4f4] stroke-[#3a3a3a] stroke-1 drop-shadow-[0_1px_1px_rgb(0_0_0/80%)]"

/* Aetheryte and aethernet shard markers: a pale cyan crystal on a gold foot. */
function Crystal({ aetheryte = false }: { aetheryte?: boolean }) {
  return aetheryte ? (
    <svg
      viewBox="0 0 14 18"
      aria-hidden="true"
      className="h-[1.125rem] w-3.5 drop-shadow-[0_1px_1px_rgb(0_0_0/70%)]"
    >
      <path d="M3 9.5 1 13l3.2.6Zm8 0 2 3.5-3.2.6Z" fill="#4fb6d6" />
      <path
        d="M7 0l4 9.2L7 13 3 9.2Z"
        fill="#a9ecfb"
        stroke="#2c7f9c"
        strokeWidth=".6"
      />
      <path d="M7 0v13l4-3.8Z" fill="#6fcde6" />
      <path
        d="M3.5 13h7l-1 3.4h-5Z"
        fill="#d1a845"
        stroke="#5a3e0e"
        strokeWidth=".6"
      />
    </svg>
  ) : (
    <svg
      viewBox="0 0 12 11"
      aria-hidden="true"
      className="h-[0.6875rem] w-3 drop-shadow-[0_1px_1px_rgb(0_0_0/70%)]"
    >
      <path
        d="M6 0l3.6 4.4L6 7.4 2.4 4.4Z"
        fill="#a9ecfb"
        stroke="#2c7f9c"
        strokeWidth=".6"
      />
      <path d="M6 0v7.4l3.6-3Z" fill="#6fcde6" />
      <path
        d="M3.4 7.4h5.2l-.8 3H4.2Z"
        fill="#d1a845"
        stroke="#5a3e0e"
        strokeWidth=".6"
      />
    </svg>
  )
}

export default function SeparatorDemo() {
  /* Close hides the window; the button opens it again. */
  const [open, setOpen] = useState(true)
  const closeRef = useRef<HTMLButtonElement>(null)
  const reopened = useRef(false)

  /* Closing focuses the reopen button (autoFocus); reopening returns focus to the window's close button. */
  useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  if (!open)
    return (
      <Button
        autoFocus
        onClick={() => {
          reopened.current = true
          setOpen(true)
        }}
      >
        Aethernet
      </Button>
    )
  return (
    <Window className="w-[32rem] shrink-0">
      <div className="flex min-h-6 items-center px-2.5 pt-1.5 pb-1">
        <h2 className="mr-auto xiv-title">Aethernet</h2>
        <WindowClose ref={closeRef} onClick={() => setOpen(false)} />
      </div>
      <div className="px-2">
        <Separator />
      </div>
      <div className="flex flex-col pt-3 pr-2 pb-2 pl-3 text-[0.9375rem] leading-6">
        <p className="flex items-center gap-1.5 text-xiv-message xiv-outline">
          <StarIcon
            aria-hidden="true"
            className="size-4 fill-[#f6c53a] stroke-[#7a4a08] stroke-1"
          />
          Current Location: The Aftcastle
        </p>
        <p className="flex items-center gap-1.5 text-xiv-message xiv-outline">
          <ArrowBigLeftIcon aria-hidden="true" className={arrow} />
          Previous Location: Limsa Lominsa Aetheryte Plaza
        </p>
        {/* The group bar fades from left to right (#807b74 to #625b53 in the reference); its text is the bar colour taken almost to black, so it reads in every theme. */}
        <h3 className="mt-1 mr-3 ml-[0.3125rem] rounded-full bg-[linear-gradient(to_right,color-mix(in_oklab,var(--bar),white_8%),var(--bar)_45%,color-mix(in_oklab,var(--bar),black_12%))] px-1 text-[0.8125rem] leading-[1.125rem] font-semibold text-[color-mix(in_oklab,var(--bar),black_80%)] shadow-[inset_0_1px_0_rgb(255_255_255/7%),inset_0_-1px_0_rgb(0_0_0/7%),0_1px_0_rgb(0_0_0/45%)] [--bar:color-mix(in_oklab,var(--xiv-text-dim)_57%,var(--xiv-window-bottom))]">
          ❖Limsa Lominsa Lower Decks
        </h3>
        <ul className="mt-[0.1875rem] flex flex-col">
          {DESTINATIONS.map((destination) => (
            <li
              key={destination.name}
              className="flex items-center text-xiv-text xiv-outline"
            >
              <span className="w-[1.625rem] shrink-0 pl-1.5">
                {destination.previous ? (
                  <ArrowBigLeftIcon
                    aria-label="Previous location"
                    className={arrow}
                  />
                ) : null}
              </span>
              <span className="mr-3 grid w-3.5 shrink-0 place-items-center">
                <Crystal aetheryte={destination.aetheryte} />
              </span>
              {destination.name}
            </li>
          ))}
        </ul>
      </div>
    </Window>
  )
}
