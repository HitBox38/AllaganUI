"use client"

import { AlertDialogClose } from "@ui-sdk/react/alert-dialog"

import {
  Playground,
  attrs,
  controlled,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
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
import { Button } from "@/registry/allagan/ui/button"

/* The ready check's answers: the first agrees, the rest close the window. */
const ANSWERS = ["Yes / Hold / No", "Yes / No"] as const

export default function AlertDialogPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          default: false,
          note: "Asks the question over the page. The trigger, an answer, the cross and Escape set it too.",
        },
        triggerDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "AlertDialogTrigger",
          default: false,
          note: "Greys out the button that asks.",
        },
        actionDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "AlertDialogAction",
          default: false,
          note: "Greys out the agreeing answer, until a condition is met.",
        },
        cancelDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "AlertDialogCancel",
          default: false,
          note: "Greys out the other answers.",
        },
      }}
      controls={{
        size: {
          type: "select",
          options: ["default", "sm"],
          default: "default",
        },
        title: { type: "text", default: "A ready check has been commenced." },
        description: {
          type: "text",
          default: "Inform your comrades that you are ready?",
        },
        answers: {
          type: "select",
          options: ANSWERS,
          default: "Yes / Hold / No",
        },
        showCloseButton: {
          type: "boolean",
          label: "Close cross",
          default: true,
        },
      }}
      render={(
        {
          open,
          triggerDisabled,
          actionDisabled,
          cancelDisabled,
          size,
          title,
          description,
          answers,
          showCloseButton,
        },
        set
      ) => {
        const [yes, ...rest] = answers.split(" / ")
        return (
          <AlertDialog open={open} onOpenChange={(next) => set("open", next)}>
            <AlertDialogTrigger disabled={triggerDisabled} render={<Button />}>
              Ready Check
            </AlertDialogTrigger>
            <AlertDialogContent size={size} showCloseButton={showCloseButton}>
              <AlertDialogHeader>
                <AlertDialogTitle>{title}</AlertDialogTitle>
                {description ? (
                  <AlertDialogDescription>{description}</AlertDialogDescription>
                ) : null}
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose
                  value="confirm"
                  render={<AlertDialogAction disabled={actionDisabled} />}
                >
                  {yes}
                </AlertDialogClose>
                {rest.map((answer) => (
                  <AlertDialogCancel key={answer} disabled={cancelDisabled}>
                    {answer}
                  </AlertDialogCancel>
                ))}
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      }}
      code={({
        open,
        triggerDisabled,
        actionDisabled,
        cancelDisabled,
        size,
        title,
        description,
        answers,
        showCloseButton,
      }) => {
        const [yes, ...rest] = answers.split(" / ")
        return [
          'import { AlertDialogClose } from "@ui-sdk/react/alert-dialog"\n',
          `${stateLine("open", open)}<AlertDialog${attrs(controlled("open", "onOpenChange"))}>`,
          `  <AlertDialogTrigger${attrs({ disabled: triggerDisabled })} render={<Button />}>Ready Check</AlertDialogTrigger>`,
          `  <AlertDialogContent${attrs(
            { size, showCloseButton },
            { size: "default", showCloseButton: true }
          )}>`,
          "    <AlertDialogHeader>",
          `      <AlertDialogTitle>${jsxText(title)}</AlertDialogTitle>`,
          ...(description
            ? [
                `      <AlertDialogDescription>${jsxText(description)}</AlertDialogDescription>`,
              ]
            : []),
          "    </AlertDialogHeader>",
          "    <AlertDialogFooter>",
          `      <AlertDialogClose value="confirm" render={<AlertDialogAction${attrs({ disabled: actionDisabled })} />}>${yes}</AlertDialogClose>`,
          ...rest.map(
            (answer) =>
              `      <AlertDialogCancel${attrs({ disabled: cancelDisabled })}>${answer}</AlertDialogCancel>`
          ),
          "    </AlertDialogFooter>",
          "  </AlertDialogContent>",
          "</AlertDialog>",
        ].join("\n")
      }}
    />
  )
}
