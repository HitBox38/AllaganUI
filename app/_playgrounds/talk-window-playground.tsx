"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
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

/* The retainer's options, Quit always last. */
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

const VALUES = [
  { value: "", label: "null" },
  ...[...OPTIONS, QUIT].map((option) => ({ value: option, label: option })),
]

const optionsFor = (count: number) => [...OPTIONS.slice(0, count - 1), QUIT]

export default function TalkWindowPlayground() {
  return (
    <Playground
      states={{
        value: {
          type: "select",
          of: "TalkChoicesList",
          options: VALUES,
          default: "",
          note: "The chosen option, which keeps the amber band. Pick one and this follows. In the game the band only follows your cursor and a click runs the option, so nothing stays chosen: that is null.",
        },
        itemDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "TalkChoicesItem",
          default: false,
          note: "Greys out the second option. It can't be chosen and the arrow keys skip it. The grey is ours, not the game's.",
        },
        listDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "TalkChoicesList",
          default: false,
          note: "Greys out every option. The grey is ours, not the game's.",
        },
        nextDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "TalkWindowNext",
          default: false,
          note: "Dims the gem and stops it bobbing, a look the game doesn't have. Set View to Dialogue box to see it.",
        },
        hidden: {
          ...hiddenState,
          note: "Takes the list, or the dialogue box, off the screen.",
        },
      }}
      controls={{
        view: {
          type: "select",
          options: [
            { value: "choices", label: "Option list" },
            { value: "dialogue", label: "Dialogue box" },
          ],
          default: "choices",
        },
        variant: {
          type: "select",
          label: "Variant (dialogue)",
          options: [
            { value: "default", label: "default" },
            { value: "system", label: "system" },
          ],
          default: "default",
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
          label: "Next gem (dialogue)",
          default: true,
        },
      }}
      stageClassName="min-h-[28rem]"
      render={(
        {
          value,
          itemDisabled,
          listDisabled,
          nextDisabled,
          hidden,
          view,
          variant,
          speaker,
          text,
          options,
          more,
        },
        set
      ) =>
        view === "dialogue" ? (
          <TalkWindow variant={variant} hidden={hidden}>
            {speaker ? <TalkWindowSpeaker>{speaker}</TalkWindowSpeaker> : null}
            <TalkWindowText>{text}</TalkWindowText>
            {more ? <TalkWindowNext disabled={nextDisabled} /> : null}
          </TalkWindow>
        ) : (
          <TalkChoices hidden={hidden}>
            <TalkChoicesHeader>
              {speaker ? <p>Retainer: {speaker}</p> : null}
              <p>{text}</p>
            </TalkChoicesHeader>
            <TalkChoicesList
              aria-label={text}
              value={value || null}
              onValueChange={(next) => set("value", next ?? "")}
              disabled={listDisabled}
            >
              {optionsFor(options).map((option, index) => (
                <TalkChoicesItem
                  key={option}
                  value={option}
                  disabled={itemDisabled && index === 1}
                >
                  {option}
                </TalkChoicesItem>
              ))}
            </TalkChoicesList>
          </TalkChoices>
        )
      }
      code={({
        value,
        itemDisabled,
        listDisabled,
        nextDisabled,
        hidden,
        view,
        variant,
        speaker,
        text,
        options,
        more,
      }) => {
        if (view === "dialogue")
          return [
            `<TalkWindow${attrs({ variant: variant === "system" && variant, hidden })}>`,
            speaker
              ? `  <TalkWindowSpeaker>${jsxText(speaker)}</TalkWindowSpeaker>`
              : null,
            `  <TalkWindowText>${jsxText(text)}</TalkWindowText>`,
            more
              ? `  <TalkWindowNext${attrs({ disabled: nextDisabled })} />`
              : null,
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
          `${stateLine("value", value || null, "string | null")}const options = [`,
          ...shown,
          "]",
          "",
          `<TalkChoices${attrs({ hidden })}>`,
          "  <TalkChoicesHeader>",
          speaker ? `    <p>Retainer: ${jsxText(speaker)}</p>` : null,
          `    <p>${jsxText(text)}</p>`,
          "  </TalkChoicesHeader>",
          `  <TalkChoicesList${attrs({ "aria-label": text, ...controlled("value", "onValueChange"), disabled: listDisabled })}>`,
          `    {options.map((option${itemDisabled ? ", index" : ""}) => (`,
          `      <TalkChoicesItem key={option} value={option}${itemDisabled ? " disabled={index === 1}" : ""}>`,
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
