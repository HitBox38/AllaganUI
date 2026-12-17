"use client"

import { AlertDialogClose } from "@ui-sdk/react/alert-dialog"

import { Playground, attrs } from "@/app/_components/playground"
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
      render={({ size, title, description, answers, showCloseButton }) => {
        const [yes, ...rest] = answers.split(" / ")
        return (
          <AlertDialog>
            <AlertDialogTrigger render={<Button />}>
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
                  render={<AlertDialogAction />}
                >
                  {yes}
                </AlertDialogClose>
                {rest.map((answer) => (
                  <AlertDialogCancel key={answer}>{answer}</AlertDialogCancel>
                ))}
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      }}
      code={({ size, title, description, answers, showCloseButton }) => {
        const [yes, ...rest] = answers.split(" / ")
        return [
          "<AlertDialog>",
          "  <AlertDialogTrigger render={<Button />}>Ready Check</AlertDialogTrigger>",
          `  <AlertDialogContent${attrs(
            { size, showCloseButton },
            { size: "default", showCloseButton: true }
          )}>`,
          "    <AlertDialogHeader>",
          `      <AlertDialogTitle>${title}</AlertDialogTitle>`,
          ...(description
            ? [
                `      <AlertDialogDescription>${description}</AlertDialogDescription>`,
              ]
            : []),
          "    </AlertDialogHeader>",
          "    <AlertDialogFooter>",
          `      <AlertDialogClose value="confirm" render={<AlertDialogAction />}>${yes}</AlertDialogClose>`,
          ...rest.map(
            (answer) => `      <AlertDialogCancel>${answer}</AlertDialogCancel>`
          ),
          "    </AlertDialogFooter>",
          "  </AlertDialogContent>",
          "</AlertDialog>",
        ].join("\n")
      }}
    />
  )
}
