import { GlobeIcon } from "lucide-react"

import { Badge } from "@/registry/allagan/ui/badge"
import { Window, WindowContent } from "@/registry/allagan/ui/window"

/* The four markers: the HUD clock's plate, a portrait's home World, a Duty Finder count and a Party Finder tag. */
export default function BadgeDemo() {
  return (
    <div className="flex shrink-0 flex-col gap-4">
      <div className="flex items-center gap-2.5 rounded-sm bg-black px-7 py-5">
        <Badge className="text-[1.125rem]">LT</Badge>
        <time
          dateTime="17:51"
          className="text-[1.5625rem] leading-none text-[#fbfaf7] [text-shadow:0_0_2px_#8c6c26,0_0_4px_rgb(140_108_38/80%),0_0_1px_#5a4412]"
        >
          5:51 p.m.
        </time>
        <Badge variant="secondary" className="ml-6">
          <GlobeIcon />
          Gilgamesh
        </Badge>
      </div>
      <Window>
        <WindowContent className="gap-2 px-4 py-3">
          <span className="flex items-center justify-between gap-3">
            <span className="xiv-outline">Frontline</span>
            <Badge variant="outline">0</Badge>
          </span>
          <span className="flex gap-1.5">
            <Badge variant="tag">Duty Complete</Badge>
            <Badge variant="tag">Loot</Badge>
          </span>
        </WindowContent>
      </Window>
    </div>
  )
}
