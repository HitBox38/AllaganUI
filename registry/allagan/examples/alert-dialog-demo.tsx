"use client"

import { AlertDialogClose } from "@ui-sdk/react/alert-dialog"

import { StageNote, useStageNote } from "@/registry/allagan/examples/stage-note"
import { Button } from "@/registry/allagan/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/allagan/ui/alert-dialog"

/* What each answer does in game; the example has no party, so it says so. */
const ANSWERS = {
  yes: "Your party would be told you are ready. Not part of this example.",
  hold: "The ready check would wait among your notices. Not part of this example.",
  no: "Your party would be told you are not ready. Not part of this example.",
} as const

/* As in the reference the three answers rest alike; the one under the keyboard cursor lights, so Yes
   is lit when the check opens from the keyboard. */
const lit = "focus-visible:brightness-[var(--xiv-button-hover-lift,1.15)]"

export default function AlertDialogDemo() {
  const [note, post, revision] = useStageNote()
  return (
    <div className="flex flex-col items-center">
      <AlertDialog onOpenChange={(open) => open && post("")}>
        <AlertDialogTrigger render={<Button />}>Ready Check</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              A ready check has been commenced.
            </AlertDialogTitle>
            <AlertDialogDescription>
              Inform your comrades that you are ready?
              <br />
              ※You may choose to respond later by selecting the relevant notice.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* Answering Yes closes the check, so the action is composed inside a Close. */}
            <AlertDialogClose
              value="confirm"
              render={<AlertDialogAction className={lit} />}
              onClick={() => post(ANSWERS.yes)}
            >
              Yes
            </AlertDialogClose>
            <AlertDialogCancel
              value="hold"
              className={lit}
              onClick={() => post(ANSWERS.hold)}
            >
              Hold
            </AlertDialogCancel>
            <AlertDialogCancel
              value="no"
              className={lit}
              onClick={() => post(ANSWERS.no)}
            >
              No
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Outside the game composition: shown under the trigger only after an answer. */}
      <StageNote revision={revision}>{note}</StageNote>
    </div>
  )
}
