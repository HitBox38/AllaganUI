"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { MessageCircle, Settings } from "lucide-react"
import { cn } from "cn"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { Input } from "@/registry/allagan/ui/input"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowFooter,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const MAX_LENGTH = 31
const CHANNELS = ["Say", "Yell", "Shout", "Tell", "Custom Emotes"] as const
type Channel = (typeof CHANNELS)[number]
type Filter = { term: string; channels: Record<Channel, boolean> }

const ALL_CHANNELS: Record<Channel, boolean> = {
  Say: true,
  Yell: true,
  Shout: true,
  Tell: true,
  "Custom Emotes": true,
}
const SLOTS = 10

/*
 * The limit counts characters as you see them (grapheme clusters), so an emoji
 * with a variation selector or a joined family counts once, as it reads.
 */
const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null
function* graphemes(text: string): Generator<string> {
  if (!segmenter) {
    yield* Array.from(text)
    return
  }
  for (const { segment } of segmenter.segment(text)) yield segment
}
function countCharacters(text: string) {
  let count = 0
  const walk = graphemes(text)
  while (!walk.next().done) count++
  return count
}

/*
 * An echoed command is cut at a grapheme boundary with an ellipsis, so a long
 * paste can't fill the stage; the field keeps every character. The loop stops
 * at the first grapheme past the cap.
 */
const ECHO_LIMIT = 24
function capEcho(text: string) {
  let kept = ""
  let count = 0
  for (const grapheme of graphemes(text)) {
    if (count === ECHO_LIMIT) return `${kept}…`
    kept += grapheme
    count++
  }
  return kept
}

/* The list as the patch notes show it: Potion filtered everywhere but Tell. */
const INITIAL_FILTERS: (Filter | null)[] = [
  { term: "Potion", channels: { ...ALL_CHANNELS, Tell: false } },
  ...Array.from({ length: SLOTS - 1 }, () => null),
]

/* What the five squares say, for a screen reader: the channels a filter applies to. */
function describeChannels(channels: Record<Channel, boolean>) {
  const on = CHANNELS.filter((channel) => channels[channel])
  if (on.length === CHANNELS.length) return "Filters all five channels."
  if (on.length === 0) return "Filters no channels."
  const off = CHANNELS.filter((channel) => !channels[channel])
  return `Filters ${on.join(", ")}. Not ${off.join(", ")}.`
}

/*
 * Five squares after a term, one per chat channel it filters. A lit one is
 * cream; an unlit one sinks to a muted tone of the theme's label colour: grey
 * (#858385 sampled) in Dark, a muted tan on the pale themes.
 */
function ChannelMarks({ channels }: { channels: Record<Channel, boolean> }) {
  return (
    <span aria-hidden="true" className="ml-auto flex gap-1">
      {CHANNELS.map((channel) => (
        <span
          key={channel}
          className={cn(
            "size-[0.5625rem] shadow-[0_0_0_1px_rgb(0_0_0/70%)]",
            channels[channel]
              ? "bg-[#fffbd2] shadow-[0_0_0_1px_rgb(0_0_0/70%),0_0_3px_rgb(255_240_170/45%)] forced-colors:bg-[CanvasText]"
              : "bg-[color-mix(in_oklab,var(--xiv-label)_58%,var(--xiv-window-bottom))] forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText] forced-colors:outline-solid"
          )}
        />
      ))}
    </span>
  )
}

/*
 * At narrow widths the stage pans, and the browser scrolls a focused control
 * into view only when it is wholly hidden. Bring keyboard focus fully on
 * screen, inside the stage and the page.
 */
function revealFocus(event: React.FocusEvent<HTMLElement>) {
  const target = event.target
  if (target instanceof HTMLElement && target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest" })
  }
}

export default function InputDemo() {
  const [listOpen, setListOpen] = React.useState(true)
  const [enabled, setEnabled] = React.useState(true)
  const [filters, setFilters] = React.useState(INITIAL_FILTERS)
  const [selected, setSelected] = React.useState(1)
  const [editorOpen, setEditorOpen] = React.useState(true)
  const [term, setTerm] = React.useState("Ether")
  /* Why the last edit to the term was refused, and the selection it left. */
  const [rejected, setRejected] = React.useState("")
  const [rejection, setRejection] = React.useState(0)
  const selection = React.useRef<[number, number]>([0, 0])
  const [channels, setChannels] = React.useState(ALL_CHANNELS)
  /* Outside the game composition: what a control would do. */
  const [note, post, revision] = useStageNote()
  /* Bumped by every edit request, so the term field takes focus even when the editor is already open. */
  const [editRequest, setEditRequest] = React.useState(0)
  /* The term's length as the user sees it, counted once per render. */
  const used = countCharacters(term)
  const rows = React.useRef<(HTMLButtonElement | null)[]>([])
  const termField = React.useRef<HTMLInputElement>(null)
  const listClose = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)
  /* Whether the note on screen is about the chat line. */
  const chatNote = React.useRef(false)

  /* Reopening the list puts focus on its close button, inside the window. */
  React.useEffect(() => {
    if (listOpen && reopened.current) {
      reopened.current = false
      listClose.current?.focus()
    }
  }, [listOpen])

  /* Each edit request puts focus in the term field and scrolls it into view, wherever the stage has panned. */
  React.useEffect(() => {
    if (editRequest === 0) return
    const field = termField.current
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [editRequest])

  /* A refused edit leaves the term as it was, with the selection the user had. */
  React.useLayoutEffect(() => {
    if (rejection === 0) return
    termField.current?.setSelectionRange(...selection.current)
  }, [rejection])

  /* Remembers the selection before an edit, so a refused edit can restore it. */
  function keepSelection(event: React.SyntheticEvent<HTMLInputElement>) {
    const field = event.currentTarget
    selection.current = [field.selectionStart ?? 0, field.selectionEnd ?? 0]
  }

  function changeTerm(next: string) {
    const count = countCharacters(next)
    if (count <= MAX_LENGTH) {
      setTerm(next)
      clearRejection()
      return
    }
    const reason = `Filtered terms can be up to ${MAX_LENGTH} characters. That edit would make ${count}, so it wasn't made.`
    setRejected(reason)
    setRejection((value) => value + 1)
    chatNote.current = false
    post(reason)
  }

  /* The refusal ends with the first edit that fits, or with the editor. Its note goes too, unless the chat line has posted over it. */
  function clearRejection() {
    if (!rejected) return
    setRejected("")
    if (!chatNote.current) post("")
  }

  /* The editor hands focus back to the filter that opened it, scrolled into view. */
  function closeEditor() {
    clearRejection()
    const row = rows.current[selected]
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: "nearest", inline: "nearest" })
    setEditorOpen(false)
  }

  function edit(index: number) {
    const filter = filters[index]
    clearRejection()
    setSelected(index)
    setTerm(filter?.term ?? "")
    setChannels(filter?.channels ?? ALL_CHANNELS)
    setEditorOpen(true)
    setEditRequest((request) => request + 1)
  }

  function register() {
    const trimmed = term.trim()
    setFilters((current) =>
      current.map((filter, index) =>
        index === selected
          ? trimmed
            ? { term: trimmed, channels }
            : null
          : filter
      )
    )
    closeEditor()
  }

  return (
    <div className="flex flex-col" onFocusCapture={revealFocus}>
      <div className="flex flex-col items-center gap-10">
        {listOpen ? (
          <div className="flex items-start gap-2.5">
            <Window className="w-[25.5rem] shrink-0">
              <WindowHeader>
                <WindowTitle id="term-filter-list">
                  Term Filter List
                </WindowTitle>
                <WindowClose
                  ref={listClose}
                  onClick={() => {
                    clearRejection()
                    setEditorOpen(false)
                    setListOpen(false)
                  }}
                />
              </WindowHeader>
              <WindowContent className="gap-0 px-3 pt-0 pb-2.5">
                <div className="flex h-[1.375rem] items-center justify-between">
                  <label className="flex items-center gap-2 pl-[3px] text-[0.8125rem] xiv-outline">
                    <Checkbox
                      checked={enabled}
                      onCheckedChange={(checked) =>
                        setEnabled(checked === true)
                      }
                    />
                    Enable Term Filters
                  </label>
                  <span
                    aria-hidden="true"
                    className="grid size-4 place-items-center rounded-full bg-[radial-gradient(circle_at_45%_35%,color-mix(in_oklab,var(--xiv-button-top),white_10%),var(--xiv-button-bottom)_70%)] text-[color-mix(in_oklab,var(--xiv-button-text),var(--xiv-button-top)_30%)] shadow-[0_0_0_1px_var(--xiv-button-edge)]"
                  >
                    <Settings className="size-3" strokeWidth={2.5} />
                  </span>
                </div>
                <ol
                  aria-labelledby="term-filter-list"
                  className="mt-[3px] flex flex-col"
                >
                  {filters.map((filter, index) => (
                    <li
                      key={index}
                      className="flex h-[1.35rem] items-center gap-0.5"
                    >
                      <span
                        aria-hidden="true"
                        className="w-4 shrink-0 text-center xiv-title text-[1.375rem] leading-none"
                      >
                        {index + 1}
                      </span>
                      <ButtonPrimitive
                        ref={(node) => {
                          rows.current[index] = node
                        }}
                        aria-label={`Filter ${index + 1}: ${filter?.term ?? "Empty"}`}
                        aria-describedby={
                          filter ? `term-filter-${index}-channels` : undefined
                        }
                        aria-pressed={index === selected}
                        onClick={() => edit(index)}
                        className={cn(
                          "flex h-[1.125rem] flex-1 items-center rounded-[3px] pr-0.5 pl-0.5 text-left text-[0.8125rem] text-xiv-text outline-none xiv-outline hover:bg-[color-mix(in_oklab,var(--xiv-select)_45%,transparent)] hover:text-xiv-selected-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ring) focus-visible:outline-solid",
                          /* The chosen row is the theme's selection colour (#5f503c in Dark; the reference bar samples #63533e). */
                          index === selected &&
                            "bg-(--xiv-select) text-xiv-selected-text hover:bg-(--xiv-select) forced-colors:bg-[SelectedItem] forced-colors:text-[SelectedItemText]"
                        )}
                      >
                        {filter?.term}
                        {filter && <ChannelMarks channels={filter.channels} />}
                        {filter && (
                          <span
                            id={`term-filter-${index}-channels`}
                            className="sr-only"
                          >
                            {describeChannels(filter.channels)}
                          </span>
                        )}
                      </ButtonPrimitive>
                    </li>
                  ))}
                </ol>
                <div aria-hidden="true" className="mt-[13px] xiv-rule" />
                <p className="mt-2 flex h-[3.0625rem] items-center rounded-[4px] bg-[color-mix(in_oklab,var(--xiv-window-bottom),black_15%)] px-1 text-[0.75rem] text-xiv-message xiv-outline">
                  Hide messages containing user-defined terms.
                </p>
              </WindowContent>
            </Window>

            {editorOpen && (
              <Window className="mt-[4.375rem] w-[25.5rem] shrink-0">
                <WindowHeader>
                  <WindowTitle>Term Filter Editor</WindowTitle>
                  <WindowClose onClick={closeEditor} />
                </WindowHeader>
                <WindowContent className="gap-0.5 px-3 pt-0 pb-0">
                  <label
                    htmlFor="filtered-term"
                    className="text-[0.6875rem] leading-[0.8125rem] text-xiv-label xiv-outline"
                  >
                    Filtered Term
                  </label>
                  <Input
                    ref={termField}
                    id="filtered-term"
                    autoFocus
                    value={term}
                    onValueChange={changeTerm}
                    onKeyDown={keepSelection}
                    onPaste={keepSelection}
                    onCut={keepSelection}
                    onDrop={keepSelection}
                    onSelect={keepSelection}
                    aria-describedby={
                      rejected
                        ? "filtered-term-count filtered-term-error"
                        : "filtered-term-count"
                    }
                  />
                  <p
                    id="filtered-term-count"
                    aria-live="polite"
                    className="-mt-0.5 mr-1 self-end font-xiv-body text-base leading-none font-semibold text-xiv-message tabular-nums xiv-outline"
                  >
                    <span aria-hidden="true">
                      {used}/{MAX_LENGTH}
                    </span>
                    <span className="sr-only">
                      {used} of {MAX_LENGTH} characters used
                    </span>
                  </p>
                  <span id="filtered-term-error" className="sr-only">
                    {rejected}
                  </span>
                  <h3 className="pl-1 text-[0.8125rem] text-xiv-heading xiv-outline">
                    Chat Log to Be Filtered
                  </h3>
                  <div className="mt-[5px] grid grid-cols-[repeat(3,7.3125rem)] gap-y-0.5 pl-[7px]">
                    {CHANNELS.map((channel) => (
                      <label
                        key={channel}
                        className="flex w-fit items-center gap-2 text-[0.8125rem] whitespace-nowrap xiv-outline"
                      >
                        <Checkbox
                          checked={channels[channel]}
                          onCheckedChange={(checked) =>
                            setChannels((current) => ({
                              ...current,
                              [channel]: checked === true,
                            }))
                          }
                        />
                        {channel}
                      </label>
                    ))}
                  </div>
                </WindowContent>
                <WindowFooter className="gap-7 pt-2 pb-2">
                  <Button
                    size="sm"
                    className="min-w-[6.5rem]"
                    onClick={register}
                  >
                    Register
                  </Button>
                  <Button
                    size="sm"
                    className="min-w-[6.5rem]"
                    onClick={closeEditor}
                  >
                    Cancel
                  </Button>
                </WindowFooter>
              </Window>
            )}
          </div>
        ) : (
          /* Mounts only after the list closes, so focus lands here rather than on the page. */
          <Button
            autoFocus
            onClick={() => {
              reopened.current = true
              setListOpen(true)
            }}
          >
            Term Filter List
          </Button>
        )}

        <div className="flex w-[20rem] shrink-0 flex-col gap-0.5">
          {/* The channel name: a cream core (#e0d7c0–#e8d8c9 sampled) in a gold halo that is brightest against the letters (#a08746 one pixel out at 2×) and fades over about 3px. */}
          <span className="ml-11 w-fit text-[0.875rem] leading-none text-[#f2e6c6] [-webkit-text-stroke:1px_#a08746] [paint-order:stroke_fill] [text-shadow:0_0_1px_#c89a32,0_0_2px_#d8a23a,0_0_4px_rgb(216_156_36/85%),0_0_7px_rgb(232_170_48/45%)]">
            Say
          </span>
          <div className="flex items-center">
            <span
              aria-hidden="true"
              className="mr-[5px] grid size-5 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_45%_25%,#858784,#5a5f59_50%,#3a3d3a)] text-[#c8c8c8] shadow-[0_0_0_1px_rgb(0_0_0/80%)]"
            >
              <MessageCircle className="size-3.5 fill-current" />
            </span>
            <Input
              variant="chat"
              aria-label="Chat input"
              defaultValue="/gpose"
              /* Commands and names aren't dictionary words; the game marks none. */
              spellCheck={false}
              onValueChange={() => {
                /* A note about the line ("nothing to send", the echoed command) ends when the line changes. */
                if (!chatNote.current) return
                chatNote.current = false
                post("")
              }}
              onKeyDown={(event) => {
                /* An Enter that confirms an IME composition belongs to the composition. */
                if (event.key !== "Enter" || event.nativeEvent.isComposing) {
                  return
                }
                event.preventDefault()
                const text = event.currentTarget.value.trim()
                chatNote.current = true
                post(
                  !text
                    ? "There is nothing to send."
                    : text.startsWith("/")
                      ? `The ${capEcho(text.split(/\s/)[0])} command would run now. Commands don't run in this example.`
                      : "This would be said in the Say channel now. Chat isn't sent in this example."
                )
              }}
            />
          </div>
        </div>
      </div>
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
