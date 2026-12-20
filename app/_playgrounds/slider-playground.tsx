"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import { Slider, SliderValue } from "@/registry/allagan/ui/slider"

export default function SliderPlayground() {
  return (
    <Playground
      framed
      states={{
        value: {
          type: "number",
          min: 0,
          max: 200,
          default: 50,
          note: "Where the ball stands. Drag it or use the arrow keys and this follows.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Dulls the fill and the ball and ignores the mouse and the keyboard.",
        },
        readOnly: {
          type: "boolean",
          default: false,
          note: "Looks the same and can be focused, but the ball no longer moves.",
        },
        hidden: hiddenState,
      }}
      controls={{
        max: { type: "number", min: 10, max: 200, step: 10, default: 100 },
        step: { type: "number", min: 1, max: 10, default: 1 },
        orientation: {
          type: "select",
          options: ["horizontal", "vertical"],
          default: "horizontal",
        },
        showValue: { type: "boolean", default: true },
      }}
      render={(
        {
          value,
          disabled,
          readOnly,
          hidden,
          max,
          step,
          orientation,
          showValue,
        },
        set
      ) => (
        <Slider
          value={Math.min(value, max)}
          onValueChange={(next) =>
            set("value", Array.isArray(next) ? next[0] : next)
          }
          max={max}
          step={step}
          orientation={orientation}
          disabled={disabled}
          readOnly={readOnly}
          hidden={hidden}
          aria-label="Filter Intensity"
          className="max-w-full data-horizontal:w-64 data-vertical:h-48"
        >
          {showValue ? <SliderValue /> : null}
        </Slider>
      )}
      code={({
        value,
        disabled,
        readOnly,
        hidden,
        max,
        step,
        orientation,
        showValue,
      }) => {
        const props = attrs(
          {
            ...controlled("value", "onValueChange"),
            max,
            step,
            orientation,
            disabled,
            readOnly,
            hidden,
            "aria-label": "Filter Intensity",
            className: "max-w-full data-horizontal:w-64 data-vertical:h-48",
          },
          { max: 100, step: 1, orientation: "horizontal", disabled: false }
        )
        const state = stateLine(
          "value",
          Math.min(value, max),
          "number | number[]"
        )
        return showValue
          ? `${state}<Slider${props}>\n  <SliderValue />\n</Slider>`
          : `${state}<Slider${props} />`
      }}
    />
  )
}
