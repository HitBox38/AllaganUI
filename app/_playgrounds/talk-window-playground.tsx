"use client"

import { Playground, attrs } from "@/app/_components/playground"
import {
  TalkChoices,
  TalkChoicesHeader,
  TalkChoicesItem,
  TalkChoicesList,
  TalkWindow,
  TalkWindowNext,
  TalkWindowSpeaker,
  TalkWindowText,
} from "@/registry/allagan/ui/talk-window"

/* The retainer's options from neon-talk-window-retainer-choice-patch71-01, Quit always last. */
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
]
const QUIT = "Quit."

const optionsFor = (count: number) => [...OPTIONS.slice(0, count - 1), QUIT]

export default function TalkWindowPlayground() {
  return (
    <Playground
      controls={{
        view: {
          type: "select",
          options: [
            { value: "choices", label: "Option list" },
            { value: "dialogue", label: "Dialogue box" },
          ],
          default: "choices",
        },
        speaker: { type: "text", default: "Storm'blood" },
        text: {
          type: "text",
          label: "Prompt / line",
          default: "Select an option.",
        },
        options: {
          type: "number",
          label: "Options (list)",
          min: 2,
          max: 13,
          default: 6,
        },
        more: {
          type: "boolean",
          label: "Next arrow (dialogue)",
          default: true,
        },
      }}
      stageClassName="min-h-[28rem]"
      render={({ view, speaker, text, options, more }) =>
        view === "dialogue" ? (
          <TalkWindow>
            <TalkWindowSpeaker>{speaker}</TalkWindowSpeaker>
            <TalkWindowText>{text}</TalkWindowText>
            {more ? <TalkWindowNext /> : null}
          </TalkWindow>
        ) : (
          <TalkChoices>
            <TalkChoicesHeader>
              {speaker ? <p>Retainer: {speaker}</p> : null}
              <p>{text}</p>
            </TalkChoicesHeader>
            <TalkChoicesList aria-label={text} value={null}>
              {optionsFor(options).map((option) => (
                <TalkChoicesItem key={option} value={option}>
                  {option}
                </TalkChoicesItem>
              ))}
            </TalkChoicesList>
          </TalkChoices>
        )
      }
      code={({ view, speaker, text, options, more }) => {
        if (view === "dialogue")
          return [
            "<TalkWindow>",
            speaker
              ? `  <TalkWindowSpeaker>${speaker}</TalkWindowSpeaker>`
              : null,
            `  <TalkWindowText>${text}</TalkWindowText>`,
            more ? "  <TalkWindowNext />" : null,
            "</TalkWindow>",
          ]
            .filter(Boolean)
            .join("\n")
        const list = optionsFor(options)
        const shown =
          list.length > 3
            ? [
                `  ${JSON.stringify(list[0])},`,
                `  // …${list.length - 2} more`,
                `  ${JSON.stringify(QUIT)},`,
              ]
            : list.map((option) => `  ${JSON.stringify(option)},`)
        return [
          "const options = [",
          ...shown,
          "]",
          "",
          "<TalkChoices>",
          "  <TalkChoicesHeader>",
          speaker ? `    <p>Retainer: ${speaker}</p>` : null,
          `    <p>${text}</p>`,
          "  </TalkChoicesHeader>",
          `  <TalkChoicesList${attrs({ "aria-label": text })} value={null}>`,
          "    {options.map((option) => (",
          "      <TalkChoicesItem key={option} value={option}>",
          "        {option}",
          "      </TalkChoicesItem>",
          "    ))}",
          "  </TalkChoicesList>",
          "</TalkChoices>",
        ]
          .filter((line) => line !== null)
          .join("\n")
      }}
    />
  )
}
