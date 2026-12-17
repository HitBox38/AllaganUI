import {
  CastBar,
  CastBarInterrupted,
  CastBarName,
} from "@/registry/allagan/ui/cast-bar"

export default function CastBarDemo() {
  return (
    <div className="flex flex-col items-center gap-14">
      <CastBar value={25} interruptible>
        <CastBarName>Thunder</CastBarName>
      </CastBar>
      <CastBarInterrupted />
      {/* The player's own cast bar. No reference shows it; it is drawn from the
          game's layout, so it carries no remaining time (CastBarTime) either. */}
      <CastBar variant="player" value={50} className="mt-4">
        <CastBarName>Fire</CastBarName>
      </CastBar>
    </div>
  )
}
