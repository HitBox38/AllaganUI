"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { Settings, UserRound, X } from "lucide-react"
import { cn } from "cn"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import { Spinner } from "@/registry/allagan/ui/spinner"

const glow = "[text-shadow:0_0_3px_#1f7fd6,0_0_6px_rgb(31_127_214/70%)]"
/* The character bars set their names heavier than the title face, with a thin stroke, in a brighter cyan glow. */
const barText =
  "font-xiv-title text-lg leading-none text-white [-webkit-text-stroke:0.35px_currentColor] [text-shadow:0_0_3px_rgb(32_155_230/85%),0_0_6px_rgb(31_127_214/70%)]"

/* Stand-in for the lobby's character-settings icon: a filled bust with a gear. */
function CharacterIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block shrink-0 text-white drop-shadow-[0_0_3px_#1f7fd6]",
        className
      )}
    >
      <UserRound
        className="absolute bottom-0 left-0 size-[85%] fill-current"
        strokeWidth={1.5}
      />
      <Settings
        className="absolute top-0 right-0 size-[52%] fill-[#0b2340]"
        strokeWidth={2.5}
      />
    </span>
  )
}

function CharacterBar({
  tone,
  date,
}: {
  tone: "rule" | "fill"
  date?: string
}) {
  return (
    <div
      className={cn(
        "relative flex h-[2.8125rem] w-[32.4375rem] shrink-0 items-center gap-[7px] pr-8 pl-3",
        tone === "rule"
          ? "bg-[linear-gradient(to_right,transparent,rgb(40_120_110/18%)_8%,rgb(40_120_110/18%)_92%,transparent)] before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-[linear-gradient(to_right,transparent,#3a8f8c_8%,#3a8f8c_92%,transparent)] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[linear-gradient(to_right,transparent,#3a8f8c_8%,#3a8f8c_92%,transparent)]"
          : "bg-[linear-gradient(to_right,transparent,#06513a_11%,#06513a_89%,transparent)]"
      )}
    >
      <CharacterIcon className="size-[1.375rem]" />
      {/* The game face is taller and narrower than the stand-in: the name measures 81×23 in the reference, so it is set smaller and stretched upright. */}
      <span
        className={cn(barText, "inline-block scale-y-[1.16] text-[1.0625rem]")}
      >
        Warrior Light
      </span>
      {date && (
        <span className={cn("ml-auto [word-spacing:0.12em]", barText)}>
          Backup Date: {date}
        </span>
      )}
      <span className={cn(date ? "ml-2.5" : "ml-auto", barText)}>[Win]</span>
    </div>
  )
}

function Side({ title, note }: { title: string; note: string }) {
  return (
    <span
      className={cn(
        "w-[9.5rem] shrink-0 text-right text-[0.8125rem] leading-tight text-[#d4ecfc]",
        glow
      )}
    >
      {title}
      <br />
      {note}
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

export default function SpinnerDemo() {
  const [open, setOpen] = React.useState(true)
  /* Outside the game composition: what a control would do. */
  const [note, post, revision] = useStageNote()
  const ok = React.useRef<HTMLButtonElement>(null)
  const reopened = React.useRef(false)

  /* Reopening puts focus on Ok, where the cursor rests. */
  React.useEffect(() => {
    if (open && reopened.current) {
      reopened.current = false
      ok.current?.focus()
    }
  }, [open])

  function close(message = "") {
    post(message)
    setOpen(false)
  }

  return (
    <div className="flex flex-col" onFocusCapture={revealFocus}>
      {open ? (
        <section
          aria-labelledby="backup-title"
          className="relative flex w-[46rem] shrink-0 flex-col rounded-[3px] bg-[linear-gradient(to_bottom,rgb(9_27_59/94%),rgb(8_30_52/90%))] pb-[30px] text-white shadow-[inset_0_0_0_1px_rgb(70_130_200/30%),0_0_0_1px_rgb(0_0_0/60%),0_8px_24px_rgb(0_0_0/50%)]"
        >
          <header className="flex items-start pr-[3px] pl-1.5">
            <div className="flex flex-col">
              <h2
                id="backup-title"
                className="origin-[0_35%] scale-y-[1.2] font-xiv-title text-[1.15rem] leading-[1.375rem] text-white [text-shadow:0_0_3px_#3196dc,0_0_7px_#3196dc]"
              >
                Character Settings Backup
              </h2>
              <CharacterIcon className="mt-[5px] ml-1.5 size-7" />
            </div>
            <ButtonPrimitive
              aria-label="Close"
              onClick={() => close()}
              className="mt-px ml-auto grid size-4 place-items-center rounded-sm text-[#9fb2c8] outline-none hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-[#7fd8ef] focus-visible:outline-solid"
            >
              <X aria-hidden="true" className="size-3" strokeWidth={3} />
            </ButtonPrimitive>
          </header>
          <p
            className={cn(
              "mt-[14.5px] pl-[3.25rem] text-[0.875rem] leading-[1.0625rem]",
              glow
            )}
          >
            Save selected{" "}
            <span className="text-[#78f564] [text-shadow:0_0_3px_#137a3a]">
              Character Settings
            </span>{" "}
            to the server.
            <br />
            ※Server data will only be overwritten if more than 23 hours have
            passed since last upload.
          </p>
          <div className="mt-8 flex items-center gap-4 pl-[13px]">
            <Side title="Server Backup" note="(Target)" />
            <CharacterBar tone="rule" date="1/22/2025 14:42" />
          </div>
          <div className="relative flex h-[9.5rem] items-center">
            <div className="flex items-center gap-2.5 pl-[56px]">
              {/*
               * The reference ring is 31px across in an 851px window (3.6%),
               * its band about 7px, 45% of the radius. Here the window is
               * 736px, so the ring is 27px with the same 45% band
               * (strokeWidth 5.4 of the 12-unit radius).
               */}
              <Spinner
                className="size-[1.6875rem] text-white"
                strokeWidth={5.4}
                aria-label="Preparing data"
              />
              <span className={cn("text-[0.8125rem] text-[#d4ecfc]", glow)}>
                Preparing data...
              </span>
            </div>
            <div className="absolute top-1/2 left-[27.375rem] flex -translate-1/2 flex-col items-center">
              {/*
               * Three stacked chevrons, as measured in the reference: 119px
               * wide, rising 29px to the apex, 9px apart. The top one is a
               * hollow tube 11px thick, bright cyan edges round a steel-blue
               * core (#305a84 sampled); the two behind show only their lower
               * edges over a dark core (#0d2f52), fading.
               */}
              <svg
                viewBox="0 0 124 60"
                aria-hidden="true"
                className="h-[3.75rem] w-[7.75rem] overflow-visible fill-none"
              >
                <g
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    filter:
                      "drop-shadow(0 0 2px #2fa8e0) drop-shadow(0 0 5px #40d4ff)",
                  }}
                >
                  {[18, 9, 0].map((offset) => {
                    const d = `M5.5 ${35 + offset}L62 ${6 + offset}L118.5 ${35 + offset}`
                    return (
                      <g key={offset} opacity={1 - offset / 26}>
                        <path d={d} stroke="#8ad0f4" strokeWidth="11" />
                        <path
                          d={d}
                          stroke={offset ? "#0d2a4c" : "#2f5a86"}
                          strokeWidth="8"
                        />
                      </g>
                    )
                  })}
                </g>
              </svg>
              <span
                className={cn(
                  "-mt-[18px] inline-block scale-y-[1.15] font-xiv-title text-lg leading-none text-white",
                  glow
                )}
              >
                Upload
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 pl-[13px]">
            <Side title="Client Data" note="(Source)" />
            <CharacterBar tone="fill" />
          </div>
          <footer className="mt-[52px] flex gap-[106px] pl-[179px]">
            {/*
             * The cursor rests on Ok, so it is lit: the game fills it flat cyan
             * (#10c3f3 sampled) under white type, about 1.9:1. The cyan stays at
             * its ends and rim; the band behind the label is deep blue (#0a5c92),
             * so the label reads at 6:1 or better.
             */}
            <Button
              ref={ok}
              variant="lobby"
              onClick={() =>
                close(
                  "Ok would upload the selected Character Settings to the server. Uploads aren't part of this example."
                )
              }
              className="h-[1.3125rem] w-[8.625rem] min-w-0 bg-[linear-gradient(to_right,#10c3f3,#0b7fbd_16%,#0a5c92_32%,#0a5c92_68%,#0b7fbd_84%,#10c3f3)] shadow-[0_0_8px_2px_rgb(64_196_255/55%),inset_0_1px_0_rgb(255_255_255/45%)] hover:bg-[linear-gradient(to_right,#10c3f3,#0b7fbd_16%,#0a5c92_32%,#0a5c92_68%,#0b7fbd_84%,#10c3f3)] focus-visible:bg-[linear-gradient(to_right,#10c3f3,#0b7fbd_16%,#0a5c92_32%,#0a5c92_68%,#0b7fbd_84%,#10c3f3)]"
            >
              Ok
            </Button>
            {/* The cursor rests on Ok, so Cancel sits back: a grey-blue rim (#44535e) and steel-blue text (#6d92ad–#7b9bb2), as sampled. It lights like Ok on hover. */}
            <Button
              variant="lobby"
              onClick={() => close()}
              className="h-[1.3125rem] w-[8.375rem] min-w-0 border-[#4a5963] bg-[rgb(6_24_42/70%)] text-[#7fa0b8] shadow-[0_0_2px_1px_rgb(6_70_110/45%)] [text-shadow:0_0_2px_rgb(24_96_150/75%),0_1px_1px_rgb(0_0_0/80%)] hover:border-white hover:text-xiv-lobby-text"
            >
              Cancel
            </Button>
          </footer>
        </section>
      ) : (
        /* Mounts only after the window closes, so focus lands here rather than on the page. */
        <Button
          autoFocus
          variant="lobby"
          className="self-center px-6"
          onClick={() => {
            reopened.current = true
            post("")
            setOpen(true)
          }}
        >
          Character Settings Backup
        </Button>
      )}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
