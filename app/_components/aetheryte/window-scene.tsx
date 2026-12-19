import Image from "next/image"

import { WindowViewer } from "@/app/_components/aetheryte/windows"
import { DiamondRule, Eyebrow } from "@/app/_components/home/ornament"
import lake from "@/public/aetheryte/lake.webp"

function WindowScene() {
  return (
    <section
      aria-labelledby="windows-title"
      className="relative isolate mt-24 overflow-clip px-(--site-edge) pt-20 pb-24 lg:mt-32 lg:pt-28 lg:pb-32"
    >
      <Image
        src={lake}
        alt=""
        fill
        placeholder="blur"
        sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
        className="-z-10 object-cover object-[94%_50%] lg:object-right"
      />
      {/* Dusk closes in from the night ground above and below, and from the side the text is on. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,#0a0e0c,transparent_22%,transparent_74%,#0a0e0c),linear-gradient(to_right,rgb(10_14_12/80%),rgb(10_14_12/30%)_55%,rgb(10_14_12/12%))] max-lg:bg-[#0a0e0c]/30"
      />
      <DiamondRule className="mb-12 lg:mb-16" />
      <Eyebrow className="mb-3 xiv-hud-outline">Full windows</Eyebrow>
      <h2
        id="windows-title"
        className="font-xiv-serif text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.16] font-medium text-balance text-(--site-heading) xiv-hud-outline"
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
