import type * as React from "react"
import { BirdIcon, ClockIcon, FlaskConicalIcon, SwordIcon } from "lucide-react"

import {
  Flytext,
  FlytextDamageType,
  FlytextIcon,
  FlytextLabel,
  FlytextNote,
  FlytextUnit,
  FlytextValue,
} from "@/registry/allagan/ui/flytext"
import { IconTile } from "@/registry/allagan/ui/icon-tile"

/*
 * The in-world cluster from neon-flytext-damage-uiguide-01: positions are the
 * screenshot's (y 60–680 of 896 × 704) at 0.93 scale, in percent of the box.
 */
function CombatCluster() {
  return (
    <div
      role="group"
      aria-label="Combat flying text"
      className="relative h-[36rem] w-[52rem] shrink-0 overflow-hidden rounded-lg bg-black"
    >
      {/*
        An earlier hit, fading out behind the new one: pale tan with almost no
        glow (the reference's strokes peak at #cbad9c). Its 2 starts at x 283,
        as in the reference. Our hanging 3 and 9 drop about 7px lower than the
        reference's, so the hit sits 4px higher and Bootshine 417! 4px lower
        to keep the reference's clear 3px gap over Bootshine.
      */}
      <Flytext
        kind="damage-dealt"
        className="absolute top-[1.5%] left-[26.8%] items-center"
        style={
          {
            "--fly-tint": "#cdae98",
            "--fly-glow": "rgb(120 70 30 / 35%)",
          } as React.CSSProperties
        }
      >
        <FlytextDamageType className="mr-1.5 size-[2.75rem] translate-y-1.5 opacity-45" />
        <FlytextValue directHit className="text-[3.75rem]">
          239
        </FlytextValue>
      </Flytext>
      {/* The fresh texts pop in as the scene opens; the earlier hit above is
          already fading, so it doesn't. */}
      <Flytext
        kind="damage-dealt"
        animated
        className="absolute top-[8.7%] left-[27.6%] items-center gap-x-2"
      >
        {/* The reference sets the name 2px lower against 417 than centring does. */}
        <FlytextLabel className="translate-y-0.5 text-[1.75rem] font-normal text-[#ffe7cc]">
          Bootshine
        </FlytextLabel>
        <FlytextDamageType className="size-10" />
        <FlytextValue critical className="text-[3.75rem]">
          417
        </FlytextValue>
      </Flytext>
      {/* The form's icon carries its numeral; the text after it is white in a 1px green edge. */}
      <Flytext
        kind="buff"
        animated
        className="absolute top-[55.6%] left-[69.2%] items-center gap-x-3"
      >
        <FlytextIcon
          shape="enhancement"
          rank="II"
          className="h-[2.3rem] w-[1.875rem]"
        >
          <IconTile
            tone="ice"
            icon={<BirdIcon strokeWidth={2.25} />}
            // Raptor Form's icon is pale blue-white with a violet swirl.
            style={{
              background:
                "radial-gradient(circle at 50% 35%, #f2f1ff, #a7a4ec 55%, #2e3478)",
            }}
          />
        </FlytextIcon>
        <FlytextLabel className="text-[1.75rem] font-normal text-[#eef3ea] [text-shadow:0_0_1px_#2f6410,0_0_1px_#2f6410,0_0_2px_#3c7a14,0_0_6px_rgb(132_204_64/60%),0_0_11px_rgb(110_188_48/35%)]">
          + Raptor Form<span className="sr-only"> (II)</span>
        </FlytextLabel>
      </Flytext>
      <Flytext
        kind="damage-dealt"
        animated
        className="absolute top-[82.9%] left-[48.2%] items-center gap-x-3"
      >
        <FlytextDamageType className="size-10" />
        <FlytextValue critical className="text-[3.75rem]">
          142
        </FlytextValue>
      </Flytext>
    </div>
  )
}

export default function FlytextDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid w-[52rem] shrink-0 grid-cols-3 place-items-center gap-x-6 gap-y-14 rounded-lg bg-black px-6 py-10">
        <Flytext kind="damage-dealt">
          <FlytextValue critical className="text-[5.75rem]">
            1234
          </FlytextValue>
        </Flytext>
        <Flytext kind="damage-taken">
          <FlytextValue critical className="text-[5.75rem]">
            1234
          </FlytextValue>
        </Flytext>
        <Flytext kind="heal">
          <FlytextValue critical className="text-[5.75rem]">
            1234
          </FlytextValue>
        </Flytext>
        <Flytext kind="mp">
          <FlytextValue className="text-[3rem]">1234</FlytextValue>
          <FlytextUnit className="text-[1.5rem]">MP</FlytextUnit>
        </Flytext>
        <Flytext kind="status">
          <FlytextValue className="text-[2.5rem]">Dodge</FlytextValue>
        </Flytext>
        <Flytext kind="status">
          <FlytextValue className="text-[2.5rem]">Miss</FlytextValue>
        </Flytext>
        <Flytext kind="status">
          <FlytextValue className="text-[2.125rem]">Invulnerable</FlytextValue>
        </Flytext>
        <Flytext kind="exp">
          {/* Same serif numerals and size as 1234 MP in the chart. */}
          <FlytextValue className="text-[3rem]">1234</FlytextValue>
          <FlytextUnit className="text-[1.5rem]">EXP</FlytextUnit>
          <FlytextNote className="text-[1.625rem]">(+49%)</FlytextNote>
        </Flytext>
        <Flytext kind="item">
          <FlytextIcon>
            <IconTile
              tone="water"
              icon={<FlaskConicalIcon strokeWidth={2.25} />}
            />
          </FlytextIcon>
          <FlytextLabel className="text-[2.125rem] font-bold text-[#5ab8ff]">
            2
          </FlytextLabel>
          <FlytextLabel className="text-[2.125rem]">Potions</FlytextLabel>
        </Flytext>
        <Flytext kind="buff">
          <FlytextIcon shape="enhancement">
            <IconTile tone="water" icon={<ClockIcon strokeWidth={2.25} />} />
          </FlytextIcon>
          {/*
           * Near-white (#fbfbf9) in a soft dark olive glow, sampled from the
           * chart: #3d4d30 at 1px, #1b2910 at 2px, #081400 at 3px, gone by 5px.
           */}
          <FlytextLabel className="text-[1.875rem] font-bold text-[#fbfbf9] [filter:drop-shadow(0_0_1px_#4a5c3a)_drop-shadow(0_0_2px_rgb(36_62_14))_drop-shadow(0_0_3px_rgb(14_36_0))] [text-shadow:none]">
            +
          </FlytextLabel>
        </Flytext>
        <Flytext kind="debuff">
          <FlytextIcon shape="enfeeblement">
            <IconTile tone="dps" icon={<SwordIcon strokeWidth={2.25} />} />
          </FlytextIcon>
          {/*
           * Pale pink (#fdbbbd) in a strong red halo, sampled from the chart:
           * #c47578 at 1px, #a45a5b at 2px, #541414 at 3px, #2c0a09 at 5px.
           */}
          <FlytextLabel className="self-start text-[1.875rem] leading-none font-bold text-[#fdbbbd] [filter:drop-shadow(0_0_1px_#e0707a)_drop-shadow(0_0_2px_#b8343c)_drop-shadow(0_0_3px_rgb(120_18_22))] [text-shadow:none]">
            +
          </FlytextLabel>
        </Flytext>
        <Flytext kind="progress">
          <FlytextValue className="text-[2.75rem]">1234</FlytextValue>
        </Flytext>
      </div>
      <CombatCluster />
    </div>
  )
}
