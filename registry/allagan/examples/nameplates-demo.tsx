import {
  Nameplate,
  NameplateHealth,
  NameplateIcon,
  NameplateLevel,
  NameplateMarker,
  NameplateName,
  NameplateRow,
} from "@/registry/allagan/ui/nameplates"

export default function NameplatesDemo() {
  return (
    <div className="flex w-[42rem] flex-col items-center gap-12 rounded-lg bg-[radial-gradient(ellipse_at_30%_20%,rgb(150_170_80/60%),transparent_60%),radial-gradient(ellipse_at_80%_90%,rgb(60_90_30/80%),transparent_60%),linear-gradient(to_bottom,#5a7a2c,#40601c)] px-8 py-12">
      <Nameplate kind="engaged">
        <NameplateRow>
          <NameplateIcon />
          <NameplateLevel>3</NameplateLevel>
          <NameplateName>Lost Lamb</NameplateName>
          <NameplateMarker>A</NameplateMarker>
        </NameplateRow>
        <NameplateHealth value={72} aria-label="Lost Lamb HP" />
      </Nameplate>
      <Nameplate kind="enemy">
        <NameplateRow>
          <NameplateIcon />
          <NameplateLevel>4</NameplateLevel>
          <NameplateName>Lost Lamb</NameplateName>
        </NameplateRow>
      </Nameplate>
      <Nameplate kind="player">
        <NameplateRow>
          <NameplateIcon icon="sprout" />
          <NameplateName>Square Enix</NameplateName>
        </NameplateRow>
      </Nameplate>
    </div>
  )
}
