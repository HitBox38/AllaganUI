"use client"

import { Playground, attrs } from "@/app/_components/playground"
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
      render={({ variant, title, subtitle, quest, rule }) =>
        variant === "quest" ? (
          <Banner variant="quest" className="text-[2.75rem]">
            <BannerEmblem />
            <BannerTitle>{quest}</BannerTitle>
            {rule ? <BannerRule /> : null}
          </Banner>
        ) : (
          <Banner variant="location">
            {subtitle ? <BannerSubtitle>{subtitle}</BannerSubtitle> : null}
            {rule ? <BannerRule /> : null}
            <BannerTitle>{title}</BannerTitle>
          </Banner>
        )
      }
      code={({ variant, title, subtitle, quest, rule }) =>
        variant === "quest"
          ? `<Banner variant="quest" className="text-[2.75rem]">\n  <BannerEmblem />\n  <BannerTitle>${quest}</BannerTitle>${
              rule ? "\n  <BannerRule />" : ""
            }\n</Banner>`
          : `<Banner${attrs({ variant }, { variant: "location" })}>${
              subtitle ? `\n  <BannerSubtitle>${subtitle}</BannerSubtitle>` : ""
            }${rule ? "\n  <BannerRule />" : ""}\n  <BannerTitle>${title}</BannerTitle>\n</Banner>`
      }
    />
  )
}
