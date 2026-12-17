import {
  TargetBar,
  TargetBarArrow,
  TargetBarHeader,
  TargetBarHp,
  TargetBarLevel,
  TargetBarMarker,
  TargetBarName,
  TargetBarPercent,
  TargetBarTarget,
} from "@/registry/allagan/ui/target-bar"

export default function TargetBarDemo() {
  return (
    <div className="flex flex-col gap-14">
      <TargetBar aria-label="Target">
        <TargetBarTarget>
          <TargetBarHeader>
            <TargetBarLevel>6</TargetBarLevel>
            <TargetBarMarker>A</TargetBarMarker>
            <TargetBarName>Black Eft</TargetBarName>
          </TargetBarHeader>
          <TargetBarHp value={77} />
        </TargetBarTarget>
        <TargetBarArrow />
        <TargetBarTarget
          tone="player"
          variant="target-of-target"
          aria-label="Target of target"
        >
          <TargetBarHeader>
            <TargetBarName>Square Enix</TargetBarName>
          </TargetBarHeader>
          <TargetBarHp value={42} />
        </TargetBarTarget>
      </TargetBar>
      <TargetBar aria-label="Target">
        <TargetBarTarget>
          <TargetBarHeader>
            <TargetBarPercent value={41.7} />
            <TargetBarMarker>A</TargetBarMarker>
            <TargetBarName>Tiny Mandragora</TargetBarName>
          </TargetBarHeader>
          <TargetBarHp value={41.7} />
        </TargetBarTarget>
      </TargetBar>
    </div>
  )
}
