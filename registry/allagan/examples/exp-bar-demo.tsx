import {
  ExpBar,
  ExpBarJob,
  ExpBarLevel,
  ExpBarRested,
  ExpBarValue,
} from "@/registry/allagan/ui/exp-bar"

export default function ExpBarDemo() {
  return (
    <div className="flex flex-col gap-10">
      {/* The manual's bar: a resting Lancer, part way to level 7. */}
      <ExpBar value={500} max={1940} className="w-[35rem]">
        <ExpBarJob>LNC</ExpBarJob>
        <ExpBarLevel>6</ExpBarLevel>
        <ExpBarValue />
        <ExpBarRested />
      </ExpBar>
      {/* At the level cap, from a Limsa Lominsa HUD. */}
      <ExpBar capped className="w-[35rem]">
        <ExpBarJob>AST</ExpBarJob>
        <ExpBarLevel>100</ExpBarLevel>
        <ExpBarValue />
      </ExpBar>
    </div>
  )
}
