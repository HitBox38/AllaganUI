"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
  stateLine,
} from "@/app/_components/playground"
import { Button } from "@/registry/allagan/ui/button"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import {
  Window,
  WindowClose,
  WindowContent,
  WindowDescription,
  WindowFooter,
  WindowHeader,
  WindowMeta,
  WindowTitle,
} from "@/registry/allagan/ui/window"

const DESCRIPTION =
  "Adjust settings for the actions below when requirements for execution are met."
const SETTINGS = [
  { label: "Enable action change.", checked: true },
  { label: "Enable recast timer to prevent erroneous input.", checked: false },
]

export default function WindowPlayground() {
  return (
    <Playground
      states={{
        hidden: {
          ...hiddenState,
          note: "Takes the window off the screen. Its close cross sets this.",
        },
        closeDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "WindowClose",
          default: false,
          note: "Dims the close cross and ignores clicks on it.",
        },
      }}
      controls={{
        title: { type: "text", default: "Action Change Settings" },
        description: { type: "boolean", default: true },
        meta: { type: "boolean", label: "Level readout", default: false },
        close: { type: "boolean", label: "Close button", default: true },
        footer: { type: "boolean", default: true },
      }}
      render={(
        { hidden, closeDisabled, title, description, meta, close, footer },
        set
      ) => (
        <Window hidden={hidden} className="w-[24.5rem]">
          <WindowHeader>
            <WindowTitle>{title}</WindowTitle>
            {meta ? (
              <WindowMeta className="items-center gap-1.5 pr-1">
                <span className="font-xiv-numeric text-[0.75rem] tracking-wide xiv-outline">
                  LEVEL 100
                </span>
                <span className="xiv-heading text-xl leading-none text-xiv-gold xiv-outline">
                  Paladin
                </span>
              </WindowMeta>
            ) : null}
            {close ? (
              <WindowClose
                disabled={closeDisabled}
                onClick={() => set("hidden", true)}
              />
            ) : null}
          </WindowHeader>
          <WindowContent className="gap-2">
            {description ? (
              <WindowDescription>{DESCRIPTION}</WindowDescription>
            ) : null}
            {SETTINGS.map((setting) => (
              <label
                key={setting.label}
                className="flex items-center gap-2 text-[0.9375rem] xiv-outline"
              >
                <Checkbox defaultChecked={setting.checked} />
                {setting.label}
              </label>
            ))}
          </WindowContent>
          {footer ? (
            <WindowFooter>
              <Button>Confirm</Button>
              <Button>Cancel</Button>
            </WindowFooter>
          ) : null}
        </Window>
      )}
      code={({
        hidden,
        closeDisabled,
        title,
        description,
        meta,
        close,
        footer,
      }) => {
        const header = [
          `    <WindowTitle>${jsxText(title)}</WindowTitle>`,
          meta
            ? `    <WindowMeta className="items-center gap-1.5 pr-1">\n      <span className="font-xiv-numeric text-[0.75rem] tracking-wide xiv-outline">\n        LEVEL 100\n      </span>\n      <span className="xiv-heading text-xl leading-none text-xiv-gold xiv-outline">\n        Paladin\n      </span>\n    </WindowMeta>`
            : null,
          close
            ? `    <WindowClose${attrs({ disabled: closeDisabled })} onClick={() => setHidden(true)} />`
            : null,
        ]
        const content = [
          description
            ? `    <WindowDescription>\n      ${DESCRIPTION}\n    </WindowDescription>`
            : null,
          ...SETTINGS.map(
            (setting) =>
              `    <label className="flex items-center gap-2 text-[0.9375rem] xiv-outline">\n      <Checkbox${setting.checked ? " defaultChecked" : ""} />\n      ${setting.label}\n    </label>`
          ),
        ]
        return [
          `${stateLine("hidden", hidden)}<Window hidden={hidden} className="w-[24.5rem]">`,
          "  <WindowHeader>",
          ...header.filter(Boolean),
          "  </WindowHeader>",
          `  <WindowContent className="gap-2">`,
          ...content.filter(Boolean),
          "  </WindowContent>",
          footer
            ? "  <WindowFooter>\n    <Button>Confirm</Button>\n    <Button>Cancel</Button>\n  </WindowFooter>"
            : null,
          "</Window>",
        ]
          .filter(Boolean)
          .join("\n")
      }}
    />
  )
}
