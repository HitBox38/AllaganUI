import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const bannerVariants = cva(
  "group/banner relative isolate inline-flex flex-col items-center text-center select-none motion-safe:animate-in motion-safe:fade-in-0",
  {
    variants: {
      variant: {
        /* Zone and duty title cards: gold small caps over a gold rule. */
        location: "gap-1 font-xiv-serif motion-safe:duration-1000",
        /* QUEST ACCEPTED / QUEST COMPLETE, in the Cosmic Exploration style. */
        quest:
          "px-[1.8em] pt-[2.3em] pb-[0.75em] font-xiv-numeric text-[3rem] motion-safe:duration-500 motion-safe:zoom-in-110",
      },
    },
    defaultVariants: { variant: "location" },
  }
)

type BannerProps = React.ComponentProps<"div"> &
  VariantProps<typeof bannerVariants>

/* The large text that flashes up mid-screen: a zone or duty name, or a quest milestone. */
function Banner({ className, variant = "location", ...props }: BannerProps) {
  return (
    <div
      role="status"
      data-slot="banner"
      data-variant={variant}
      className={cn(bannerVariants({ variant }), className)}
      {...props}
    />
  )
}

/* Two layers of the same text: a stroked, glowing back and a gradient-filled front. */
function LayeredText({
  children,
  back,
  front,
  className,
}: {
  children: React.ReactNode
  back: string
  front: string
  className?: string
}) {
  return (
    <span className={cn("relative inline-block", className)}>
      <span aria-hidden="true" className={cn("absolute inset-0", back)}>
        {children}
      </span>
      <span className={cn("relative bg-clip-text text-transparent", front)}>
        {children}
      </span>
    </span>
  )
}

/*
 * Champagne gold, sampled down a small-cap T of neon-banners-dungeon-title-wiki-03:
 * a pale top edge (#faf1dc), a dip (#b59b72), the peak (#e6cc98), then down to
 * #ae9358 with a bright lip on the baseline serif (#fde894). Stops are placed
 * on the line box: capitals span about 8–79%, small capitals 24–79%.
 *
 * The bloom is amber, not pale gold, and hugs the letters: across the A of
 * SASTASHA it runs #71552d, #543d21, #4a3317, #3d2920, #38241b out from the
 * stroke over a #201c27 floor, gone by about 0.09em.
 */
const goldBack =
  "text-[#5e3c10] [-webkit-text-stroke:0.028em_#5e3c10] [filter:drop-shadow(0_0_0.025em_rgb(196_120_32/80%))_drop-shadow(0_0_0.06em_rgb(180_104_24/40%))_drop-shadow(0_0.03em_0.05em_rgb(0_0_0/60%))]"
const goldFront =
  "bg-[linear-gradient(to_bottom,#fffbe8_8%,#f2e2bc_16%,#f8ebc8_24%,#c8ae7c_29.5%,#e6cc98_36.5%,#d8be86_46%,#c9ae73_54%,#baa065_64%,#ae9358_73.5%,#d5bf72_77%,#fde894_79%,#bca35f_83%)]"

/* The main line: Sastasha, QUEST ACCEPTED. */
function BannerTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="banner-title"
      className={cn(
        "relative leading-none whitespace-nowrap",
        /* The game's capitals are thin: a stem is 0.06 of the cap height. */
        "group-data-[variant=location]/banner:text-[4.5rem] group-data-[variant=location]/banner:font-normal",
        /* Michroma pressed flat to the game's extended caps. */
        "group-data-[variant=quest]/banner:origin-bottom group-data-[variant=quest]/banner:scale-y-[0.83] group-data-[variant=quest]/banner:text-[1em] group-data-[variant=quest]/banner:tracking-[0.04em] group-data-[variant=quest]/banner:uppercase",
        className
      )}
      {...props}
    >
      <span className="contents group-data-[variant=quest]/banner:hidden">
        <LayeredText back={goldBack} front={goldFront}>
          {children}
        </LayeredText>
      </span>
      <span className="hidden group-data-[variant=quest]/banner:contents">
        <LayeredText
          back="text-[#2a8fd4] [-webkit-text-stroke:0.11em_#2a8fd4] [filter:drop-shadow(0_0_0.12em_rgb(70_170_255/90%))_drop-shadow(0_0_0.3em_rgb(110_190_255/55%))]"
          front="bg-[repeating-linear-gradient(to_bottom,transparent_0_0.05em,rgb(255_255_255/38%)_0.05em_0.08em),linear-gradient(to_bottom,#b8ffe3_15%,#b8fff9_34%,#bdffff_43%,#c4f8ff_52%,#deedff_58%,#e7e7ff_63%,#f4e0ff_68%,#ffdbff_72%,#ffd8ff_78%)] [-webkit-text-stroke:0.05em_rgb(214_236_252/50%)]"
        >
          {children}
        </LayeredText>
      </span>
    </h2>
  )
}

/* The smaller line above the title: the region, La Noscea. */
function BannerSubtitle({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="banner-subtitle"
      className={cn(
        "[margin-right:-0.4em] text-[1.875rem] leading-none font-normal tracking-[0.4em]",
        className
      )}
      {...props}
    >
      <LayeredText back={goldBack} front={goldFront}>
        {children}
      </LayeredText>
    </p>
  )
}

/*
 * The rule: thin gold under the region, or the long blue line with three
 * slanted dashes at each end.
 */
function BannerRule({
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children">) {
  const dashes = (from: "start" | "end") => (
    <span
      className={cn("flex gap-[0.14em]", from === "end" && "flex-row-reverse")}
    >
      {["w-[0.26em]", "w-[0.34em]", "w-[0.44em]"].map((width) => (
        <span
          key={width}
          className={cn(
            "h-full rounded-[0.03em] bg-(image:--rule-fill) shadow-(--rule-glow)",
            width
          )}
        />
      ))}
    </span>
  )
  return (
    <div
      aria-hidden="true"
      data-slot="banner-rule"
      className={cn(
        "flex w-full items-stretch",
        /* A thin champagne line as wide as the region name (sampled #b6a696, #cdbdad, #928475). */
        "group-data-[variant=location]/banner:-mt-0.5 group-data-[variant=location]/banner:mb-2.5 group-data-[variant=location]/banner:h-[2px] group-data-[variant=location]/banner:w-[calc(100%-4.375rem)]",
        "group-data-[variant=location]/banner:[--rule-fill:linear-gradient(to_bottom,#b6a696,#cdbdad_50%,#928475)] group-data-[variant=location]/banner:[--rule-glow:0_1px_2px_rgb(0_0_0/70%),0_0_4px_rgb(230_210_170/25%)]",
        "group-data-[variant=quest]/banner:mt-[0.32em] group-data-[variant=quest]/banner:h-[0.11em] group-data-[variant=quest]/banner:w-[calc(100%+3.5em)] group-data-[variant=quest]/banner:-skew-x-[35deg] group-data-[variant=quest]/banner:gap-[0.14em]",
        "group-data-[variant=quest]/banner:[--rule-fill:linear-gradient(to_bottom,#2a8fd4_0_24%,#e9f8ff_24%_55%,#ffe0f6_55%_76%,#2a8fd4_76%)] group-data-[variant=quest]/banner:[--rule-glow:0_0_0.12em_rgb(60_160_255/90%)]",
        className
      )}
      {...props}
    >
      <span className="hidden group-data-[variant=quest]/banner:contents">
        {dashes("start")}
      </span>
      <span className="flex-1 rounded-full bg-(image:--rule-fill) shadow-(--rule-glow) group-data-[variant=quest]/banner:rounded-[0.03em]" />
      <span className="hidden group-data-[variant=quest]/banner:contents">
        {dashes("end")}
      </span>
    </div>
  )
}

/*
 * The Cosmic Exploration emblem behind a quest banner: a glowing globe in an
 * orbit with a small moon, and a pink arrow climbing a striped trail. The
 * four rays and their gaps are measured on neon-banners-quest-accepted-wiki-01
 * near their ends: 51px rays with 34, 40 and 44px between them; pink at both
 * ends of the trail and cyan between.
 */
function BannerEmblem({
  className,
  ...props
}: Omit<React.ComponentProps<"svg">, "children">) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg
      viewBox="740 70 570 470"
      aria-hidden="true"
      data-slot="banner-emblem"
      className={cn(
        "pointer-events-none absolute bottom-[0.09em] left-[calc(50%-2.75em)] -z-10 h-[4.45em] overflow-visible",
        className
      )}
      {...props}
    >
      <defs>
        <radialGradient id={`${id}-globe`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#3a8fe0" stopOpacity="0" />
          <stop offset="0.9" stopColor="#3a8fe0" stopOpacity="0.28" />
          <stop offset="1" stopColor="#3a8fe0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-moon`} cx="0.45" cy="0.45" r="0.55">
          <stop offset="0" stopColor="#6e6e6e" />
          <stop offset="1" stopColor="#c8c8c8" />
        </radialGradient>
        <linearGradient
          id={`${id}-trail`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="245"
          x2="0"
          y2="530"
        >
          <stop offset="0" stopColor="#fcb8ef" />
          <stop offset="0.1" stopColor="#d8baf7" />
          <stop offset="0.16" stopColor="#ced1ff" />
          <stop offset="0.21" stopColor="#94f7ff" />
          <stop offset="0.34" stopColor="#98deef" />
          <stop offset="0.7" stopColor="#89d3e9" />
          <stop offset="0.83" stopColor="#b2f1ff" />
          <stop offset="0.88" stopColor="#ffe3ff" />
          <stop offset="1" stopColor="#ffe7ff" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        {/* The rays keep crisp ends inside a soft blue halo. */}
        <filter id={`${id}-halo`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="blur" />
          <feFlood floodColor="#4aa8ff" floodOpacity="0.9" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g
        fill="none"
        stroke="#4aa8ff"
        strokeWidth="16"
        opacity="0.8"
        filter={`url(#${id}-glow)`}
      >
        <circle cx="980" cy="272" r="184" />
        <circle cx="947" cy="252" r="137" />
      </g>
      <circle cx="960" cy="262" r="160" fill={`url(#${id}-globe)`} />
      <circle
        cx="980"
        cy="272"
        r="184"
        fill="none"
        stroke="#d6d6da"
        strokeWidth="7"
      />
      <circle
        cx="947"
        cy="252"
        r="137"
        fill="none"
        stroke="#e2e2e6"
        strokeWidth="5"
      />
      <path
        d="M765 410C850 330 1050 212 1198 160 1262 140 1270 196 1172 262"
        fill="none"
        stroke="#a9a9ad"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="1153" cy="160" r="42" fill={`url(#${id}-moon)`} />
      <g fill={`url(#${id}-trail)`} opacity="0.9" filter={`url(#${id}-halo)`}>
        <path d="M900 250 912 246 1014 530H962z" />
        <path d="M914 246 928 248 1101 530H1049z" />
        <path d="M930 250 946 256 1195 530H1142z" />
        <path d="M948 258 966 268 1296 530H1240z" />
      </g>
      <g stroke="#ffffff" strokeOpacity="0.5" strokeWidth="3">
        <path d="M915 300H1010M935 360H1110M955 420H1190" />
      </g>
      <path
        d="M866 176 936 222 910 230 898 256z"
        fill="#ffc0e8"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export {
  Banner,
  BannerEmblem,
  BannerRule,
  BannerSubtitle,
  BannerTitle,
  bannerVariants,
}
