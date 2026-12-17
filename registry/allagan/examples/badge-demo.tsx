import { Badge } from "@/registry/allagan/ui/badge"

export default function BadgeDemo() {
  return (
    <div className="flex shrink-0 items-center gap-2.5 rounded-sm bg-black px-7 py-5">
      <Badge>LT</Badge>
      <time
        dateTime="17:51"
        className="text-[1.5625rem] leading-none text-[#fbfaf7] [text-shadow:0_0_2px_#8c6c26,0_0_4px_rgb(140_108_38/80%),0_0_1px_#5a4412]"
      >
        5:51 p.m.
      </time>
    </div>
  )
}
