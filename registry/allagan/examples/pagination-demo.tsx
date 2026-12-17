"use client"

import * as React from "react"
import {
  CircleDotIcon,
  CircleIcon,
  Columns2Icon,
  DiamondIcon,
  FootprintsIcon,
  GemIcon,
  HandIcon,
  HardHatIcon,
  ShieldIcon,
  ShirtIcon,
  SwordsIcon,
} from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationCount,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/allagan/ui/pagination"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const SLOTS = [
  { label: "Weapons", icon: SwordsIcon },
  { label: "Off Hand", icon: ShieldIcon },
  { label: "Head", icon: HardHatIcon },
  { label: "Body", icon: ShirtIcon },
  { label: "Hands", icon: HandIcon },
  { label: "Legs", icon: Columns2Icon },
  { label: "Feet", icon: FootprintsIcon },
  { label: "Earrings", icon: GemIcon },
  { label: "Necklace", icon: CircleDotIcon },
  { label: "Bracelets", icon: CircleIcon },
  { label: "Rings", icon: DiamondIcon },
]

export default function PaginationDemo() {
  const [open, setOpen] = React.useState(true)
  /*
   * Outside the game composition: what Edit Glamour Plates and the other slot
   * tabs would show. The reference shows Weapons, empty, while the dresser
   * holds 6 glamours elsewhere, so the other tabs' lists aren't known.
   */
  const [note, post, revision] = useStageNote()
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  React.useEffect(() => {
    if (open && reopened.current) closeRef.current?.focus()
  }, [open])

  const dresser = (
    <Window className="w-[29rem] shrink-0">
      <WindowHeader>
        <WindowTitle>Glamour Dresser</WindowTitle>
        <WindowClose
          ref={closeRef}
          onClick={() => {
            post("")
            setOpen(false)
          }}
        />
      </WindowHeader>
      <WindowContent className="gap-2 px-3 pt-1.5 pb-1">
        <div
          role="group"
          aria-label="Equipment slot"
          className="flex gap-1 px-1"
        >
          {SLOTS.map(({ label, icon: Icon }, index) => (
            <Button
              key={label}
              variant="slot"
              size="icon-sm"
              aria-label={label}
              aria-pressed={index === 0}
              onClick={() =>
                post(
                  index === 0
                    ? "Weapons is already shown."
                    : `Lists the ${label} glamours. Not part of this example.`
                )
              }
              className="rounded-[0.25rem] aria-pressed:border-[#3a2a0c] aria-pressed:bg-[linear-gradient(to_bottom,#f6e3a0,#d9b24e_55%,#b48830)] aria-pressed:text-[#3a2508] aria-pressed:shadow-[0_0_0_1px_#e8c66e,0_0_5px_1px_rgb(232_198_110/70%)] forced-colors:aria-pressed:focus-visible:outline-[Highlight]! [&_svg]:size-3.5"
            >
              <Icon aria-hidden="true" strokeWidth={2.25} />
            </Button>
          ))}
        </div>
        {/* The list well is a dark warm grey in every theme (#423c31 in the Light reference). */}
        <div className="relative flex h-[15.75rem] flex-col rounded-[0.5rem] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--xiv-inset-edge)_18%,#22201c),color-mix(in_oklab,var(--xiv-inset-edge)_22%,#272420))] shadow-[inset_0_0_0_1px_rgb(0_0_0/55%),inset_0_2px_6px_rgb(0_0_0/40%),0_0_0_1px_color-mix(in_oklab,var(--xiv-frame-hi)_45%,transparent)]">
          <p className="m-auto text-[0.875rem] text-[#adaaa4] [text-shadow:0_1px_1px_rgb(0_0_0/70%)]">
            There are no glamours.
          </p>
          <Pagination pageCount={1} className="relative pb-0.5">
            <PaginationContent className="gap-0.5">
              <PaginationItem>
                <PaginationPrevious />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext />
              </PaginationItem>
            </PaginationContent>
            <PaginationCount className="absolute right-3.5 bottom-2.5">
              6/200
            </PaginationCount>
          </Pagination>
        </div>
      </WindowContent>
      <WindowFooter className="pt-1.5 pb-2">
        <Button
          className="w-[12.5rem]"
          onClick={() =>
            post("Opens the glamour plate editor. Not part of this example.")
          }
        >
          Edit Glamour Plates
        </Button>
      </WindowFooter>
    </Window>
  )

  return (
    <div className="flex flex-col">
      {open ? (
        dresser
      ) : (
        <Button
          autoFocus
          className="self-start"
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          Glamour Dresser
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
