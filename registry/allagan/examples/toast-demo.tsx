"use client"

import * as React from "react"
import { MountainSnowIcon } from "lucide-react"

import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { Toaster, createToaster } from "@/registry/allagan/ui/toast"

const NOTICE = "You sense a level 50 unspoiled rocky outcrop to the southwest."

export default function ToastDemo() {
  const [toaster] = React.useState(() => createToaster())
  /* Bumped on every use of the action so the flytext plays again. */
  const [cast, setCast] = React.useState(0)

  const announce = React.useCallback(() => {
    toaster(NOTICE, { id: "unspoiled-node", duration: Infinity })
  }, [toaster])

  /* The scene opens with the notice already up, as in the game when the node is sensed. */
  React.useEffect(() => {
    announce()
    return () => toaster.dismiss()
  }, [announce, toaster])

  return (
    <div className="flex min-h-[20rem] w-[34.125rem] max-w-full flex-col items-center">
      {/*
       * The notice is drawn in the top layer. Where CSS anchor positioning is
       * supported its bottom edge sits on this placeholder's, right above the
       * flytext it goes with, so a notice that wraps on a narrow screen grows
       * upward instead of over the flytext; elsewhere it keeps the region's
       * default spot near the bottom.
       */}
      <div
        aria-hidden="true"
        className="mt-[8.75rem] h-6 w-full [anchor-name:--unspoiled-notice]"
      />
      <p
        key={cast}
        className="mt-1.5 flex animate-in items-center gap-1.5 self-end text-[1.0625rem] leading-6 text-[#eef8e6] duration-500 [text-shadow:0_0_1px_#0c1a04,0_0_3px_#4a8a1c] fade-in slide-in-from-bottom-2"
      >
        <IconTile
          aria-hidden="true"
          tone="earth"
          icon={<MountainSnowIcon />}
          className="h-5 w-[1.125rem] shrink-0 border border-black/70 [clip-path:polygon(50%_0,100%_22%,100%_100%,0_100%,0_22%)]"
        />
        + Truth of Mountains
      </p>
      <ActionSlot
        size="lg"
        keybind="1"
        aria-label="Truth of Mountains"
        className="mt-auto"
        onClick={() => {
          setCast((count) => count + 1)
          announce()
        }}
      >
        <IconTile tone="earth" icon={<MountainSnowIcon />} />
      </ActionSlot>
      <Toaster
        toaster={toaster}
        side="bottom"
        className="[position-anchor:--unspoiled-notice] supports-[top:anchor(top)]:bottom-[anchor(bottom)]! supports-[top:anchor(top)]:left-[anchor(center)]!"
      />
    </div>
  )
}
