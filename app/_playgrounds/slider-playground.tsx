"use client"

import { Playground, attrs } from "@/app/_components/playground"
import { Slider, SliderValue } from "@/registry/allagan/ui/slider"

export default function SliderPlayground() {
  return (
    <Playground
      controls={{
        defaultValue: { type: "number", min: 0, max: 200, default: 50 },
        max: { type: "number", min: 10, max: 200, step: 10, default: 100 },
        step: { type: "number", min: 1, max: 10, default: 1 },
        orientation: {
          type: "select",
          options: ["horizontal", "vertical"],
          default: "horizontal",
        },
        disabled: { type: "boolean", default: false },
        showValue: { type: "boolean", default: true },
      }}
      render={({
        defaultValue,
        max,
        step,
        orientation,
        disabled,
        showValue,
      }) => (
        <Slider
          /* Remount so a new default value or range starts over. */
          key={`${defaultValue}-${max}-${step}`}
          defaultValue={defaultValue}
          max={max}
          step={step}
          orientation={orientation}
          disabled={disabled}
          aria-label="Filter Intensity"
          className="data-horizontal:w-64 data-vertical:h-48"
        >
          {showValue ? <SliderValue /> : null}
        </Slider>
      )}
      code={({ defaultValue, max, step, orientation, disabled, showValue }) => {
        const props = attrs(
          {
            defaultValue,
            max,
            step,
            orientation,
            disabled,
            "aria-label": "Filter Intensity",
            className: "data-horizontal:w-64 data-vertical:h-48",
          },
          { max: 100, step: 1, orientation: "horizontal", disabled: false }
        )
        return showValue
          ? `<Slider${props}>\n  <SliderValue />\n</Slider>`
          : `<Slider${props} />`
      }}
    />
  )
}
