import { LimitBreak, LimitBreakLabel } from "@/registry/allagan/ui/limit-break"

/* A light party has one bar, here full. A full party has three, here the first full and the second half charged. */
export default function LimitBreakDemo() {
  return (
    <div className="flex flex-col gap-12">
      <LimitBreak value={1} bars={1}>
        <LimitBreakLabel>Limit Break</LimitBreakLabel>
      </LimitBreak>
      <LimitBreak value={1.5} bars={3}>
        <LimitBreakLabel>Limit Break</LimitBreakLabel>
      </LimitBreak>
    </div>
  )
}
