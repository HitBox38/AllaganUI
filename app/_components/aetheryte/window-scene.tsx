import Image from "next/image"

import { WindowViewer } from "@/app/_components/aetheryte/windows"
import lake from "@/public/aetheryte/lake.webp"

function WindowScene() {
  return (
    <section
      aria-labelledby="windows-title"
      className="relative isolate mt-28 overflow-clip px-(--site-edge) pt-16 pb-16 lg:mt-40 lg:pt-24"
    >
      <Image
        src={lake}
        alt=""
        fill
        placeholder="blur"
        sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
        className="-z-10 object-cover object-[94%_50%] lg:object-right"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[#0a0e0c]/35 lg:hidden"
      />
      <h2
        id="windows-title"
        className="font-xiv-serif text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.16] font-medium text-balance text-white xiv-hud-outline"
      >
        Whole windows, ready to fill
      </h2>
      <p className="mt-4 max-w-[34rem] text-[1.125rem] leading-7 text-white xiv-hud-outline">
        The big screens come as components too, with their tabs, lists and
        tooltips working. Open one and try it.
      </p>
      <WindowViewer />
    </section>
  )
}

export { WindowScene }
