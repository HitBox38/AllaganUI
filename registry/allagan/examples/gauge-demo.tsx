"use client"

import { Gauge, GaugeLabel, GaugeValue } from "@/registry/allagan/ui/gauge"

/* Each meter reads out the figures it draws ("144 of 144", "500 of 1,940"), not a rounded
   percentage of them. */
const ofMax = (value: number, { max }: { max: number }) =>
  `${value.toLocaleString("en-US")} of ${max.toLocaleString("en-US")}`

/* Each variant in the place the game draws it, with the reference screenshots' text. */
export default function GaugeDemo() {
  return (
    <div className="flex w-[34rem] flex-col gap-7">
      {/* Parameter bar: framed HP and MP capsules with the large thin numbers under them. In
          neon-parameter-bars-manual-01 the figures' tops touch the capsule's lower rim; the row sits
          above the track so a figure that meets the rim is never clipped by it. In forced colours the
          figures move clear of the bar, or their text plates would cut a full bar short. */}
      <div className="grid grid-cols-2 gap-x-6 pl-20">
        <Gauge
          value={144}
          max={144}
          getValueLabel={ofMax}
          tone="hp"
          size="lg"
          className="flex-col-reverse gap-0"
        >
          <div className="relative z-[1] -mt-[0.3125rem] flex items-center pl-0.5 forced-colors:mt-2">
            <GaugeLabel className="w-16 text-base">HP</GaugeLabel>
            <GaugeValue className="text-[1.6875rem] leading-none xiv-hud-outline">
              144
            </GaugeValue>
          </div>
        </Gauge>
        <Gauge
          value={10000}
          max={10000}
          getValueLabel={ofMax}
          tone="mp"
          size="lg"
          className="flex-col-reverse gap-0"
        >
          <div className="relative z-[1] -mt-[0.3125rem] flex items-center pl-0.5 forced-colors:mt-2">
            <GaugeLabel className="w-16 text-base">MP</GaugeLabel>
            <GaugeValue className="text-[1.6875rem] leading-none xiv-hud-outline">
              10000
            </GaugeValue>
          </div>
        </Gauge>
      </div>
      {/* EXP: the thin gold line on teal, drawn as the EXP Bar draws it: 3px tall in a dark brown
          rim (#423121 above, #463100 below in the reference) with a soft gold glow round the fill,
          and the label in the warm HUD glow. Only this track lets the glow out (overflow-visible),
          so it isn't clipped to the 3px line; other gauges keep their fill inside the frame. */}
      <Gauge
        value={500}
        max={1940}
        getValueLabel={ofMax}
        tone="exp"
        variant="line"
        size="sm"
        className="flex-col-reverse gap-0.5"
        trackClassName="h-[3px] overflow-visible shadow-[0_0_0_1px_rgb(68_50_24/90%),0_0_3px_1px_rgb(40_28_10/55%)] before:absolute before:inset-y-0 before:left-0 before:z-1 before:w-[1.5px] before:bg-[linear-gradient(to_bottom,#f7b652,#ffffff_50%,#f79e08)] after:absolute after:inset-y-0 after:right-0 after:z-1 after:w-[1.5px] after:bg-[linear-gradient(to_bottom,#f7b652,#ffffff_50%,#f79e08)]"
        indicatorClassName="shadow-[0_0_3px_1px_rgb(246_166_58/65%)]"
      >
        <div className="flex items-baseline gap-2 xiv-gold-glow">
          <GaugeLabel className="font-xiv-body text-[0.875rem] font-semibold tracking-normal normal-case [text-shadow:inherit]!">
            LNC{" "}
            <span className="xiv-wide text-[0.625rem] normal-case">Lv6</span>
          </GaugeLabel>
          <GaugeValue className="font-xiv-body text-[0.875rem] font-semibold [text-shadow:inherit]!">
            EXP 500/1,940
          </GaugeValue>
        </div>
      </Gauge>
      {/* Party list: the thin glowing HP bar. */}
      <div className="flex w-48 flex-col gap-0.5">
        <Gauge
          value={2646}
          max={2646}
          getValueLabel={ofMax}
          tone="party"
          variant="glow"
          size="sm"
          aria-label="Square Enix HP"
        />
        {/* The meter reads this figure out, so the drawn copy is hidden from screen readers. */}
        <span
          aria-hidden="true"
          className="self-end font-xiv-numeric text-base leading-none text-white xiv-party-glow"
        >
          2646
        </span>
      </div>
      {/* Target: the enemy's pink glowing bar, its header drawn as the Target Bar draws it. In
          neon-target-bar-uiguide-02 the letters stand 0.09 of their cap height above the bar's
          outer rim and the "g" of Mandragora hangs over the bar, so the header overlaps it and is
          drawn on top. In forced colours it stands clear, so its text plates don't cut the frame. */}
      <div className="flex w-80 flex-col">
        <div className="relative z-[1] -mb-[0.1875rem] flex items-end gap-1 pl-0.5 forced-colors:mb-0">
          {/* The meter below reads the share out. */}
          <span
            aria-hidden="true"
            className="mr-2 text-base font-semibold whitespace-nowrap text-[#ffbdbf] tabular-nums xiv-enemy-glow"
          >
            41.7%
          </span>
          {/* The enemy's letter marker: a #ffbdbf face whose letter fills the box top to bottom. */}
          <span className="mb-[0.3125rem] inline-grid size-[0.9375rem] shrink-0 place-items-center rounded-[2px] bg-[#ffbdbf] text-[1.125rem] leading-[0.8] font-semibold text-[#a80a08] shadow-[inset_0_1px_0_#d56969,inset_0_-1px_0_#ed9798,0_0_0_1px_#850d0e,0_0_2px_1px_rgb(150_15_20/55%)]">
            A
          </span>
          <span className="-mb-0.5 pb-0.5 text-base font-semibold whitespace-nowrap text-[#ffbdbf] xiv-enemy-glow">
            Tiny Mandragora
          </span>
        </div>
        <Gauge
          value={41.7}
          getValueLabel={(value) => `${value}%`}
          tone="enemy"
          variant="glow"
          size="sm"
          aria-label="Tiny Mandragora HP"
          className="px-0.5"
        />
      </div>
    </div>
  )
}
