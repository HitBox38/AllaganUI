"use client"

import {
  Playground,
  attrs,
  hiddenState,
  jsxText,
} from "@/app/_components/playground"
import {
  Banner,
  BannerEmblem,
  BannerRule,
  BannerSubtitle,
  BannerTitle,
} from "@/registry/allagan/ui/banners"

export default function BannersPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          default: true,
          note: "Off, the banner fades out and leaves the accessibility tree; it calls onOpenChangeComplete once it is gone.",
        },
        hidden: hiddenState,
      }}
      controls={{
        variant: {
          type: "select",
          options: ["location", "quest"],
          default: "location",
        },
        title: { type: "text", label: "Zone (location)", default: "Sastasha" },
        subtitle: {
          type: "text",
          label: "Region (location)",
          default: "La Noscea",
        },
        quest: {
          type: "select",
          label: "Milestone (quest)",
          options: ["Quest Accepted", "Quest Complete"],
          default: "Quest Accepted",
        },
        rule: { type: "boolean", default: true },
      }}
      stageClassName="min-h-80"
      render={({ open, hidden, variant, title, subtitle, quest, rule }) =>
        variant === "quest" ? (
          <Banner
            variant="quest"
            open={open}
            hidden={hidden}
            className="text-[2.75rem]"
          >
            <BannerEmblem />
            <BannerTitle>{quest}</BannerTitle>
            {rule ? <BannerRule /> : null}
          </Banner>
        ) : (
          <Banner variant="location" open={open} hidden={hidden}>
            {subtitle ? <BannerSubtitle>{subtitle}</BannerSubtitle> : null}
            {rule ? <BannerRule /> : null}
            <BannerTitle>{title}</BannerTitle>
          </Banner>
        )
      }
      code={({ open, hidden, variant, title, subtitle, quest, rule }) =>
        variant === "quest"
          ? `<Banner${attrs({ variant, open, hidden }, { open: true })} className="text-[2.75rem]">\n  <BannerEmblem />\n  <BannerTitle>${quest}</BannerTitle>${
              rule ? "\n  <BannerRule />" : ""
            }\n</Banner>`
          : `<Banner${attrs({ variant, open, hidden }, { variant: "location", open: true })}>${
              subtitle
                ? `\n  <BannerSubtitle>${jsxText(subtitle)}</BannerSubtitle>`
                : ""
            }${rule ? "\n  <BannerRule />" : ""}\n  <BannerTitle>${jsxText(title)}</BannerTitle>\n</Banner>`
      }
    />
  )
}
