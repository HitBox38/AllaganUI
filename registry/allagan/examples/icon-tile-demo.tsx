import {
  CircleIcon,
  CloudLightningIcon,
  DropletIcon,
  FlameIcon,
  GemIcon,
  HeartIcon,
  MoonIcon,
  MountainIcon,
  ScrollTextIcon,
  ShieldIcon,
  SkullIcon,
  SnowflakeIcon,
  SparklesIcon,
  SunIcon,
  SwordIcon,
  SwordsIcon,
  WindIcon,
} from "lucide-react"

import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"

/* Every tone, as the stand-in art inside a bevelled action frame. */
const TILES: { tone: IconTone; icon: typeof FlameIcon }[] = [
  { tone: "fire", icon: FlameIcon },
  { tone: "ice", icon: SnowflakeIcon },
  { tone: "wind", icon: WindIcon },
  { tone: "earth", icon: MountainIcon },
  { tone: "lightning", icon: CloudLightningIcon },
  { tone: "water", icon: DropletIcon },
  { tone: "light", icon: SunIcon },
  { tone: "dark", icon: MoonIcon },
  { tone: "steel", icon: SwordIcon },
  { tone: "gold", icon: GemIcon },
  { tone: "heal", icon: SparklesIcon },
  { tone: "poison", icon: SkullIcon },
  { tone: "tank", icon: ShieldIcon },
  { tone: "healer", icon: HeartIcon },
  { tone: "dps", icon: SwordsIcon },
  { tone: "lacquer", icon: ScrollTextIcon },
  { tone: "empty", icon: CircleIcon },
]

export default function IconTileDemo() {
  return (
    <div className="grid grid-cols-9 gap-2">
      {TILES.map(({ tone, icon }) => (
        <span
          key={tone}
          title={tone}
          className="size-10 overflow-hidden rounded-[0.3125rem] shadow-[0_0_0_1px_rgb(0_0_0/85%),0_1px_2px_rgb(0_0_0/60%)]"
        >
          <IconTile tone={tone} icon={icon} />
        </span>
      ))}
    </div>
  )
}
