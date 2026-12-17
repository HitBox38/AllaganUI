"use client"

import * as React from "react"
import {
  FilterIcon,
  LassoIcon,
  NotebookTextIcon,
  ScaleIcon,
} from "lucide-react"

import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  MarketBoard,
  MarketBoardContent,
  MarketBoardFooter,
  MarketBoardGil,
  MarketBoardHits,
  MarketBoardIconButton,
  MarketBoardItemHeader,
  MarketBoardPrice,
  MarketBoardQuantity,
  MarketBoardTable,
  MarketBoardTableBody,
  MarketBoardTableCaption,
  MarketBoardTableCell,
  MarketBoardTableHead,
  MarketBoardTableHeader,
  MarketBoardTableRow,
} from "@/registry/allagan/ui/market-board"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/allagan/ui/tooltip"
import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"

const FEE_NOTE =
  "The fee depends on the market's tax rate, which this example doesn't have: prices stay as listed."

/* Bring a window's leading edge into view on a narrow screen and move focus to its title there. */
function reveal(frame: HTMLElement | null) {
  if (!frame) return
  frame.scrollIntoView({ block: "nearest", inline: "start" })
  frame
    .querySelector<HTMLElement>("[data-window-heading]")
    ?.focus({ preventScroll: true })
}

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

/* Whether an element is fully inside every box that clips it, and the viewport. */
function onScreen(element: HTMLElement) {
  const box = element.getBoundingClientRect()
  const outside = (area: {
    left: number
    top: number
    right: number
    bottom: number
  }) =>
    box.left < area.left ||
    box.top < area.top ||
    box.right > area.right ||
    box.bottom > area.bottom
  for (
    let parent = element.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    const style = getComputedStyle(parent)
    if (style.overflowX === "visible" && style.overflowY === "visible") continue
    if (outside(parent.getBoundingClientRect())) return false
  }
  return !outside({ left: 0, top: 0, right: innerWidth, bottom: innerHeight })
}

/*
 * The Search Results window from the reference. History opens the item's History window under it, with
 * the transaction the same UI guide page shows for it (neon-table-market-history-uiguide-01). The filter
 * window and the market's tax rate aren't in any reference: the filter button and the fee checkbox say
 * so in a note under the scene (nothing shows there at rest), and the prices stay as listed. History
 * opens with focus on its title; Escape or the close button closes it and focus returns to History.
 * The scene pans inside its own box on a narrow or short screen, so the note under it stays in view.
 */
export default function MarketBoardDemo() {
  const [open, setOpen] = React.useState(true)
  const [history, setHistory] = React.useState(false)
  const [feeIncluded, setFeeIncluded] = React.useState(false)
  /* The reference shows History's label; on a stage too narrow to show the button, it starts closed. */
  const [historyTip, setHistoryTip] = React.useState(true)
  const [note, post, revision] = useStageNote()
  const results = React.useRef<HTMLElement>(null)
  const historyFrame = React.useRef<HTMLElement>(null)
  const historyButton = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  /* Reopening Search Results moves focus into it; the first render keeps the page's focus. */
  React.useEffect(() => {
    if (!open || !reopened.current) return
    reopened.current = false
    reveal(results.current)
  }, [open])
  React.useLayoutEffect(() => {
    if (historyButton.current && !onScreen(historyButton.current)) {
      setHistoryTip(false)
    }
  }, [])
  React.useEffect(() => {
    if (history) reveal(historyFrame.current)
  }, [history])

  const closeHistory = () => {
    setHistory(false)
    historyButton.current?.focus()
  }

  return (
    <div
      className="flex max-h-[calc(100svh-4rem)] max-w-full flex-col items-start overflow-auto"
      onFocusCapture={revealFocus}
    >
      {open ? null : (
        <Button
          autoFocus
          onClick={() => {
            reopened.current = true
            setOpen(true)
            /* The checkbox keeps its setting, and the reopened results say again why the prices don't change. */
            if (feeIncluded) post(FEE_NOTE)
          }}
        >
          Search Results
        </Button>
      )}
      {open ? (
        <MarketBoard
          ref={results}
          title="Search Results"
          actions={<MarketBoardGil>708</MarketBoardGil>}
          onClose={() => {
            setHistory(false)
            setOpen(false)
            post("")
          }}
          className="h-[26rem] w-[46.5rem]"
        >
          <MarketBoardContent>
            <MarketBoardItemHeader
              icon={
                <IconTile
                  icon={<LassoIcon />}
                  className="text-[#dfe5bd] [&>svg]:size-[74%]"
                  style={{
                    background:
                      "linear-gradient(to bottom, #8c8c89, #5c5c55 50%, #3c3c37)",
                  }}
                />
              }
            >
              Bone Hora
            </MarketBoardItemHeader>
            <MarketBoardTable className="table-fixed">
              <colgroup>
                <col className="w-10" />
                <col className="w-[6.5rem]" />
                <col className="w-[4.125rem]" />
                <col className="w-[6.5rem]" />
                <col className="w-[7.5625rem]" />
                <col />
                <col className="w-20" />
              </colgroup>
              <MarketBoardTableHeader>
                <MarketBoardTableRow>
                  <MarketBoardTableHead className="text-center">
                    HQ
                  </MarketBoardTableHead>
                  <MarketBoardTableHead>Materia</MarketBoardTableHead>
                  <MarketBoardTableHead className="text-right">
                    Price
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pl-[1.9375rem]">
                    Qty.
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="text-right">
                    Total
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pl-[1.375rem]">
                    Retainer
                  </MarketBoardTableHead>
                  <MarketBoardTableHead>
                    <span className="flex justify-end gap-[0.5625rem]">
                      <Tooltip
                        open={historyTip}
                        onOpenChange={setHistoryTip}
                        type="label"
                      >
                        <TooltipTrigger
                          ref={historyButton}
                          render={<MarketBoardIconButton />}
                          aria-expanded={history}
                          onClick={() =>
                            history
                              ? reveal(historyFrame.current)
                              : setHistory(true)
                          }
                        >
                          <NotebookTextIcon />
                        </TooltipTrigger>
                        <TooltipContent sideOffset={10}>History</TooltipContent>
                      </Tooltip>
                      <Tooltip type="label">
                        <TooltipTrigger
                          render={<MarketBoardIconButton />}
                          onClick={() =>
                            post(
                              "Filter opens a window that isn't part of this example."
                            )
                          }
                        >
                          <FilterIcon />
                        </TooltipTrigger>
                        <TooltipContent sideOffset={10}>Filter</TooltipContent>
                      </Tooltip>
                    </span>
                  </MarketBoardTableHead>
                </MarketBoardTableRow>
              </MarketBoardTableHeader>
              <MarketBoardTableBody>
                <MarketBoardTableRow>
                  <MarketBoardTableCell />
                  <MarketBoardTableCell />
                  <MarketBoardTableCell className="text-right">
                    <MarketBoardPrice strong>555</MarketBoardPrice>
                  </MarketBoardTableCell>
                  <MarketBoardTableCell className="pl-12">
                    <MarketBoardQuantity>1</MarketBoardQuantity>
                  </MarketBoardTableCell>
                  <MarketBoardTableCell className="text-right">
                    <MarketBoardPrice>555</MarketBoardPrice>
                  </MarketBoardTableCell>
                  <MarketBoardTableCell className="pl-0 text-[1rem] tracking-[0.02em]">
                    <span className="-ml-0.5 flex items-center gap-[0.4375rem]">
                      {/* The retainer's city-state crest: Ul'dah's scales in cream on a bright gold plate (#f8c42d to #cb9000 in the reference). */}
                      <IconTile
                        icon={<ScaleIcon />}
                        className="size-[1.0625rem] rounded-[0.15rem] text-[#fff4d0] shadow-[0_0_0_1px_rgb(0_0_0/70%),inset_0_0_0_1px_rgb(151_113_13/80%)] [&>svg]:size-[80%] [&>svg]:drop-shadow-[0_0_1px_rgb(70_45_0/90%)]"
                        style={{
                          background:
                            "linear-gradient(to bottom, #f8c42d, #d99f12 45%, #cb9000)",
                        }}
                      />
                      Lyco
                    </span>
                  </MarketBoardTableCell>
                  <MarketBoardTableCell />
                </MarketBoardTableRow>
              </MarketBoardTableBody>
            </MarketBoardTable>
          </MarketBoardContent>
          <MarketBoardFooter>
            <label className="flex items-center gap-2 text-[1rem] tracking-[0.02em] text-xiv-text xiv-outline">
              <Checkbox
                checked={feeIncluded}
                onCheckedChange={(checked) => {
                  setFeeIncluded(checked === true)
                  post(checked === true ? FEE_NOTE : "")
                }}
              />
              Display price with fee included.
            </label>
            <MarketBoardHits>1 hit</MarketBoardHits>
          </MarketBoardFooter>
        </MarketBoard>
      ) : null}
      {open && history ? (
        <MarketBoard
          ref={historyFrame}
          title="History"
          onClose={closeHistory}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault()
              closeHistory()
            }
          }}
          className="mt-3 h-[16.5rem] w-[36rem]"
        >
          <MarketBoardContent className="px-1.5 pt-[0.6875rem]">
            <MarketBoardTable className="table-fixed">
              <MarketBoardTableCaption>
                Recent Transactions
              </MarketBoardTableCaption>
              <colgroup>
                <col className="w-[4.25rem]" />
                <col className="w-[3.9375rem]" />
                <col className="w-12" />
                <col />
                <col className="w-[9.5rem]" />
              </colgroup>
              <MarketBoardTableHeader>
                <MarketBoardTableRow>
                  <MarketBoardTableHead>HQ</MarketBoardTableHead>
                  <MarketBoardTableHead className="text-right">
                    Price
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pr-0 text-right">
                    Qty.
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pl-1.5">
                    Buyer
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pr-[2.6875rem] text-right">
                    Date
                  </MarketBoardTableHead>
                </MarketBoardTableRow>
              </MarketBoardTableHeader>
              <MarketBoardTableBody>
                <MarketBoardTableRow>
                  <MarketBoardTableCell />
                  <MarketBoardTableCell className="text-right">
                    <MarketBoardPrice strong>5</MarketBoardPrice>
                  </MarketBoardTableCell>
                  <MarketBoardTableCell className="pr-0 text-right">
                    1
                  </MarketBoardTableCell>
                  <MarketBoardTableCell className="pl-1.5">
                    Square Enix
                  </MarketBoardTableCell>
                  <MarketBoardTableCell className="pr-[2.6875rem] text-right">
                    1/19 5:41 p.m.
                  </MarketBoardTableCell>
                </MarketBoardTableRow>
              </MarketBoardTableBody>
            </MarketBoardTable>
          </MarketBoardContent>
        </MarketBoard>
      ) : null}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
