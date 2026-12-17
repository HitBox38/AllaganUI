import {
  ParameterBar,
  ParameterBars,
  ParameterBarsExp,
  ParameterBarsTag,
} from "@/registry/allagan/ui/parameter-bars"

export default function ParameterBarsDemo() {
  return (
    <div className="flex flex-col gap-10">
      <ParameterBars>
        <ParameterBarsTag>ALL</ParameterBarsTag>
        <ParameterBar kind="hp" value={144} max={144} />
        <ParameterBar kind="mp" value={10000} max={10000} />
        <ParameterBarsExp job="LNC" level={6} value={500} max={1940} rested />
      </ParameterBars>
      {/* The gatherer and crafter forms at the level cap. No reference shows
          these two; the values are examples. Every crop that shows the
          parameter bar (the manual, the HP/MP crop, the Viper HUD and the
          French Samurai HUD's TOUS) draws the ALL tag over HP, so both
          keep it. */}
      <ParameterBars aria-label="Miner">
        <ParameterBarsTag>ALL</ParameterBarsTag>
        <ParameterBar kind="hp" value={30472} max={30472} />
        <ParameterBar kind="gp" value={952} max={952} />
        <ParameterBarsExp job="MIN" level={100} value={0} capped />
      </ParameterBars>
      <ParameterBars aria-label="Carpenter">
        <ParameterBarsTag>ALL</ParameterBarsTag>
        <ParameterBar kind="hp" value={30472} max={30472} />
        <ParameterBar kind="cp" value={708} max={708} />
        <ParameterBarsExp job="CRP" level={100} value={0} capped />
      </ParameterBars>
    </div>
  )
}
