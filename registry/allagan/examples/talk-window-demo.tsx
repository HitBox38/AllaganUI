"use client"

import * as React from "react"

import { Button } from "@/registry/allagan/ui/button"
import {
  TalkChoices,
  TalkChoicesHeader,
  TalkChoicesItem,
  TalkChoicesList,
} from "@/registry/allagan/ui/talk-window"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

const OPTIONS = [
  "Entrust or withdraw items. (Slots filled: 170)",
  "Entrust or withdraw gil. (Gil entrusted: 1,279,746)",
  "Sell items in your inventory on the market.",
  "Sell items in your retainer's inventory on the market.",
  "View sale history.",
  "View venture report. (Complete)",
  "Assign venture. (In progress)",
  "View retainer attributes and gear.",
  "Reset retainer class. (Monk: Lv. 55)",
  "Cast glamours.",
  "Dye items.",
  "Edit retainer comment.",
  "Quit.",
]
const QUIT = "Quit."

/*
 * On a stage that shows only part of the scene, a control reached with the keyboard is scrolled fully into
 * view, also when the stage has panned it half out of sight.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (!event.currentTarget.contains(target)) return
  if (!target.matches(":focus-visible")) return
  target.scrollIntoView({ block: "nearest", inline: "nearest" })
}

/* "View sale history. (…)" → "View sale history": the command without its period or status. */
const command = (option: string) => option.slice(0, option.indexOf("."))

/*
 * The retainer's option list from the reference. Arrow keys move the cursor; a press, Enter or Space
 * chooses. Quit dismisses the retainer and closes the list. Every other command opens a window this
 * example doesn't include, and a note under the scene says so (nothing shows there at rest).
 */
export default function TalkWindowDemo() {
  const [open, setOpen] = React.useState(true)
  const [note, post, revision] = useStageNote()
  const list = React.useRef<HTMLElement>(null)
  const reopened = React.useRef(false)

  /* Summoning the retainer again puts the cursor on the first option. */
  React.useEffect(() => {
    if (!open || !reopened.current) return
    reopened.current = false
    list.current?.querySelector<HTMLElement>("[role=option]")?.focus()
  }, [open])

  const choose = (option: string) => {
    if (option === QUIT) {
      setOpen(false)
      post("")
      return
    }
    post(`${command(option)} opens a window that isn't part of this example.`)
  }

  return (
    <div
      className="flex max-w-full flex-col items-start"
      onFocusCapture={revealFocus}
    >
      {open ? (
        <TalkChoices ref={list}>
          <TalkChoicesHeader>
            <p>Retainer: Storm&apos;blood</p>
            <p>Ventures: 227</p>
            <p>Select an option.</p>
          </TalkChoicesHeader>
          <TalkChoicesList
            aria-label="Select an option."
            value={null}
            onValueChange={(value) => {
              if (typeof value === "string") choose(value)
            }}
          >
            {OPTIONS.map((option) => (
              <TalkChoicesItem key={option} value={option}>
                {option}
              </TalkChoicesItem>
            ))}
          </TalkChoicesList>
        </TalkChoices>
      ) : (
        /* Mounts only after Quit, so focus lands here rather than on the page. */
        <Button
          autoFocus
          onClick={() => {
            reopened.current = true
            setOpen(true)
          }}
        >
          Summon retainer
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
