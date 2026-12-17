"use client"

import * as React from "react"
import { FunnelIcon } from "lucide-react"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/allagan/ui/popover"

const FILTERS = [
  { id: "recordable", label: "Display Only Recordable Recipes" },
  { id: "hideCompleted", label: "Hide Completed Recipes", nested: true },
  { id: "recent", label: "Display Only Recent Recipes" },
] as const

type FilterId = (typeof FILTERS)[number]["id"]
type Filters = Record<FilterId, boolean>

const INITIAL: Filters = {
  recordable: true,
  hideCompleted: true,
  recent: false,
}

export default function PopoverDemo() {
  // The Crafting Log keeps the applied filters; the popup edits a draft of them.
  const [applied, setApplied] = React.useState<Filters>(INITIAL)
  const [draft, setDraft] = React.useState<Filters>(INITIAL)
  const [note, post, revision] = useStageNote()

  return (
    <div className="flex flex-col items-start">
      <Popover
        onOpenChange={(open) => {
          if (open) {
            setDraft(applied)
            post("")
          }
        }}
      >
        <PopoverTrigger
          render={<Button size="icon" aria-label="Filter Conditions" />}
        >
          <FunnelIcon />
        </PopoverTrigger>
        <PopoverContent className="w-[27.25rem]">
          <PopoverHeader>
            <PopoverTitle>Filter Conditions</PopoverTitle>
          </PopoverHeader>
          <div className="flex flex-col gap-[0.6875rem] pt-2">
            {FILTERS.map((filter) => (
              <label
                key={filter.id}
                className={`flex items-center gap-2 text-[0.9375rem] tracking-[0.015em] text-xiv-text-strong xiv-outline ${"nested" in filter ? "pl-5" : ""}`}
              >
                <Checkbox
                  checked={draft[filter.id]}
                  onCheckedChange={(next) =>
                    setDraft((current) => ({
                      ...current,
                      [filter.id]: next === true,
                    }))
                  }
                />
                {filter.label}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-3 sm:gap-x-[3.25rem]">
            <PopoverClose
              render={<Button className="h-[1.375rem] min-w-[9rem]" />}
              onClick={() => {
                setApplied(draft)
                post(
                  "The filters are kept. The recipe list they filter isn't part of this example."
                )
              }}
            >
              Apply
            </PopoverClose>
            <PopoverClose
              render={<Button className="h-[1.375rem] min-w-[9rem]" />}
            >
              Cancel
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      {/* Outside the game composition: shown under the trigger only after Apply. */}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
