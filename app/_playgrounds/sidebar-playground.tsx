"use client"

import type * as React from "react"
import {
  ArrowUpIcon,
  CrownIcon,
  FlagIcon,
  FlameIcon,
  FootprintsIcon,
  GemIcon,
  MusicIcon,
  PersonArmsSpreadIcon,
  PlusIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  SwordIcon,
  SwordsIcon,
  UserIcon,
} from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import { IconTile, type IconTone } from "@/registry/allagan/ui/icon-tile"
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/allagan/ui/sidebar"
import { Window, WindowHeader, WindowTitle } from "@/registry/allagan/ui/window"

type Glyph = React.ComponentType<React.SVGProps<SVGSVGElement>>

/* Actions & Traits' categories. Icons stand in only for the folded column. */
const CATEGORIES: { label: string; icon: Glyph; iconName: string }[] = [
  { label: "Actions", icon: SwordsIcon, iconName: "SwordsIcon" },
  { label: "Role", icon: UserIcon, iconName: "UserIcon" },
  { label: "Traits", icon: SparklesIcon, iconName: "SparklesIcon" },
  { label: "Duties", icon: FlagIcon, iconName: "FlagIcon" },
  { label: "Performance", icon: MusicIcon, iconName: "MusicIcon" },
  { label: "General", icon: SettingsIcon, iconName: "SettingsIcon" },
  { label: "Extras", icon: PlusIcon, iconName: "PlusIcon" },
]

const LAST = CATEGORIES[CATEGORIES.length - 1].label

type Entry = { name: string; tone: IconTone; icon: Glyph }

/* The first entries of the Paladin's Actions page and the General page. */
const PAGES: Record<string, Entry[]> = {
  Actions: [
    { name: "Fast Blade", tone: "steel", icon: SwordIcon },
    { name: "Fight or Flight", tone: "fire", icon: FlameIcon },
    { name: "Riot Blade", tone: "steel", icon: SwordsIcon },
    { name: "Shield Bash", tone: "earth", icon: ShieldIcon },
    { name: "Iron Will", tone: "tank", icon: ShieldIcon },
    { name: "Royal Authority", tone: "gold", icon: CrownIcon },
  ],
  General: [
    { name: "Sprint", tone: "steel", icon: FootprintsIcon },
    { name: "Teleport", tone: "ice", icon: PersonArmsSpreadIcon },
    { name: "Return", tone: "lightning", icon: GemIcon },
    { name: "Limit Break", tone: "fire", icon: SwordsIcon },
    { name: "Jump", tone: "gold", icon: ArrowUpIcon },
  ],
}

export default function SidebarPlayground() {
  return (
    <Playground
      states={{
        open: {
          type: "boolean",
          of: "SidebarProvider",
          default: true,
          note: "Shows the column or folds it away; collapsible says how far. The trigger button sets it too.",
        },
        active: {
          type: "select",
          prop: "isActive",
          of: "SidebarMenuButton",
          options: CATEGORIES.map(({ label }) => label),
          default: "General",
          note: "Lights the entry of the page you are on. Click an entry and this follows.",
        },
        disabled: {
          type: "boolean",
          of: "SidebarMenuButton",
          default: false,
          note: "Fades the last entry and ignores the mouse and the keyboard.",
        },
        hidden: { ...hiddenState, of: "SidebarProvider" },
      }}
      controls={{
        variant: {
          type: "select",
          options: ["sidebar", "floating", "inset"],
          default: "sidebar",
        },
        collapsible: {
          type: "select",
          options: ["none", "offcanvas", "icon"],
          default: "offcanvas",
        },
        side: { type: "select", options: ["left", "right"], default: "left" },
        size: {
          type: "select",
          label: "Entry size",
          options: ["default", "sm", "lg"],
          default: "default",
        },
      }}
      stageClassName="min-h-[26rem]"
      render={(
        { open, active, disabled, hidden, variant, collapsible, side, size },
        set
      ) => {
        const icons = collapsible === "icon"
        const entries = PAGES[active] ?? []
        return (
          <Window className="h-[22rem] w-[40rem] has-[[data-slot=sidebar-wrapper][hidden]]:hidden">
            <WindowHeader>
              <WindowTitle>Actions &amp; Traits</WindowTitle>
            </WindowHeader>
            <SidebarProvider
              open={open}
              onOpenChange={(next) => set("open", next)}
              hidden={hidden}
              className="min-h-0 flex-1"
              style={{ "--sidebar-width": "11.0625rem" } as React.CSSProperties}
            >
              <Sidebar variant={variant} collapsible={collapsible} side={side}>
                <SidebarContent className="pt-1">
                  <SidebarMenu className="pl-1">
                    {CATEGORIES.map(({ label, icon: Icon }) => (
                      <SidebarMenuItem key={label}>
                        <SidebarMenuButton
                          size={size}
                          isActive={label === active}
                          disabled={disabled && label === LAST}
                          onClick={() => set("active", label)}
                          tooltip={icons ? label : undefined}
                        >
                          {icons ? <Icon /> : null}
                          <span>{label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarContent>
              </Sidebar>
              <SidebarInset className="gap-2 px-4 pb-3">
                {collapsible === "none" ? null : (
                  <SidebarTrigger className="self-start" />
                )}
                {entries.length > 0 ? (
                  <ul
                    aria-label={active}
                    className="grid grid-cols-2 gap-2.5 pt-1"
                  >
                    {entries.map(({ name, tone, icon: Icon }) => (
                      <li key={name} className="flex items-center gap-2.5">
                        <IconTile
                          tone={tone}
                          icon={<Icon aria-hidden="true" />}
                          className="size-[2.375rem] shrink-0 rounded-[0.25rem]"
                        />
                        <span className="text-[0.875rem] text-xiv-text xiv-outline">
                          {name}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="pt-2 text-[0.875rem] text-xiv-label xiv-outline">
                    The {active} page isn&apos;t part of this example.
                  </p>
                )}
              </SidebarInset>
            </SidebarProvider>
          </Window>
        )
      }}
      code={({
        open,
        active,
        disabled,
        hidden,
        variant,
        collapsible,
        side,
        size,
      }) => {
        const icons = collapsible === "icon"
        const provider = attrs({
          ...controlled("open", "onOpenChange"),
          hidden,
        })
        const sidebar = attrs(
          { variant, collapsible, side },
          { variant: "sidebar", collapsible: "offcanvas", side: "left" }
        )
        const button = [
          size === "default" ? null : `size="${size}"`,
          "isActive={category.label === active}",
          disabled
            ? `disabled={category.label === ${JSON.stringify(LAST)}}`
            : null,
          "onClick={() => setActive(category.label)}",
          icons ? "tooltip={category.label}" : null,
        ]
          .filter(Boolean)
          .join("\n              ")
        const rows = CATEGORIES.map(({ label, iconName }) =>
          icons
            ? `  { label: ${JSON.stringify(label)}, icon: ${iconName} },`
            : `  { label: ${JSON.stringify(label)} },`
        )
        return `const categories = [
${rows.join("\n")}
]

${stateLine("open", open).trimEnd()}
${stateLine("active", active)}<SidebarProvider${provider}>
  <Sidebar${sidebar}>
    <SidebarContent>
      <SidebarMenu>
        {categories.map((category) => (
          <SidebarMenuItem key={category.label}>
            <SidebarMenuButton
              ${button}
            >${icons ? "\n              <category.icon />" : ""}
              <span>{category.label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>${collapsible === "none" ? "" : "\n    <SidebarTrigger />"}
    {/* The page named by active */}
  </SidebarInset>
</SidebarProvider>`
      }}
    />
  )
}
