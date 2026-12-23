"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  BookOpenIcon,
  Gamepad2Icon,
  GemIcon,
  ReplaceIcon,
  SlidersHorizontalIcon,
  SwordsIcon,
} from "lucide-react"
import { cn } from "cn"

import { nightPanel } from "@/app/_components/aetheryte/page-link"
import { completeObjective } from "@/app/_components/aetheryte/tour"
import { CopyButton } from "@/app/_components/home/copy-button"
import { installCommand, installNames } from "@/app/_components/install-command"
import type { RegistryEntry } from "@/app/_registry/entries"
import lake from "@/public/aetheryte/lake.webp"
import meadow from "@/public/aetheryte/meadow.webp"
import { Button } from "@/registry/allagan/ui/button"
import {
  DutyFinder,
  DutyFinderDetail,
  DutyFinderDetailBanner,
  DutyFinderDetailHeader,
  DutyFinderDetailHeading,
  DutyFinderDetailText,
  DutyFinderDuty,
  DutyFinderFooter,
  DutyFinderGroup,
  DutyFinderGroupLabel,
  DutyFinderList,
  DutyFinderSelection,
} from "@/registry/allagan/ui/duty-finder"
import { IconTile } from "@/registry/allagan/ui/icon-tile"

type Item = Pick<
  RegistryEntry,
  "name" | "title" | "description" | "group" | "shadcn" | "ffxiv"
>

const GROUPS = [
  {
    value: "hud",
    label: "HUD and windows",
    tone: "dps",
    icon: <SwordsIcon />,
    art: meadow,
  },
  {
    value: "controls",
    label: "Controls",
    tone: "water",
    icon: <SlidersHorizontalIcon />,
    art: lake,
  },
  {
    value: "foundation",
    label: "Foundation",
    tone: "gold",
    icon: <GemIcon />,
    art: lake,
  },
] as const

const START = ["hotbar", "party-list"]

/*
 * The Duty Finder as an installer: ticked rows become the command in the selection box, and the
 * parchment card follows the row last ticked, as it follows the cursor row in the game.
 */
function InstallFinder({ items }: { items: Item[] }) {
  const [selected, setSelected] = React.useState<string[]>(START)
  const [currentName, setCurrentName] = React.useState(START[0])
  const current = items.find((item) => item.name === currentName) ?? items[0]
  const group =
    GROUPS.find((entry) => entry.value === current.group) ?? GROUPS[0]
  const command = installCommand(selected)

  return (
    <div
      data-ui=""
      className={cn(
        nightPanel,
        "flex min-w-0 items-stretch gap-1.5 p-2 max-sm:border-0 max-sm:bg-transparent max-sm:p-0"
      )}
    >
      <DutyFinder title="Component Finder" className="w-full lg:w-[28.25rem]">
        <DutyFinderList
          aria-label="Components to install"
          value={selected}
          onValueChange={(value) => {
            const changed =
              value.find((name) => !selected.includes(name)) ??
              selected.find((name) => !value.includes(name))
            if (changed) setCurrentName(changed)
            setSelected(value)
          }}
          className="h-[22rem] lg:h-auto lg:min-h-[22rem] lg:flex-1 lg:basis-0"
        >
          {GROUPS.map((entry) => (
            <DutyFinderGroup key={entry.value}>
              <DutyFinderGroupLabel>{entry.label}</DutyFinderGroupLabel>
              {items
                .filter((item) => item.group === entry.value)
                .map((item) => (
                  <DutyFinderDuty
                    key={item.name}
                    value={item.name}
                    current={item.name === current.name}
                  >
                    {item.title}
                  </DutyFinderDuty>
                ))}
            </DutyFinderGroup>
          ))}
        </DutyFinderList>
        <DutyFinderSelection
          label={`${selected.length} Selected`}
          aria-label={`Install command, ${selected.length} selected`}
          className="mt-0"
        >
          <code
            translate="no"
            className="block min-h-[4.5rem] font-mono text-[0.8125rem] leading-[1.125rem] break-words"
          >
            {selected.length > 0 ? (
              <>
                npx shadcn@latest add
                {installNames(selected).map((name) => (
                  <React.Fragment key={name}>
                    {" "}
                    <span className="inline-block">{name}</span>
                  </React.Fragment>
                ))}
              </>
            ) : (
              "Tick at least one component to get a command"
            )}
          </code>
        </DutyFinderSelection>
        <DutyFinderFooter className="pt-1">
          <Button
            disabled={selected.length === 0}
            focusableWhenDisabled
            onClick={() => setSelected([])}
            className="h-9 flex-1"
          >
            Clear Selection
          </Button>
          <CopyButton
            onCopied={() => completeObjective("copy")}
            text={command}
            label="Copy Command"
            disabled={selected.length === 0}
            focusableWhenDisabled
            className="h-9 flex-1"
          />
        </DutyFinderFooter>
      </DutyFinder>
      <DutyFinderDetail
        aria-label={`${current.title} details`}
        className="min-h-[47rem] max-[89.99rem]:hidden"
      >
        <DutyFinderDetailHeader
          emblem={<IconTile tone={group.tone} icon={group.icon} />}
        >
          {current.title}
        </DutyFinderDetailHeader>
        <DutyFinderDetailBanner className="h-[13rem]">
          <Image
            src={group.art}
            alt=""
            fill
            sizes="24rem"
            className="object-cover object-[70%_62%]"
          />
        </DutyFinderDetailBanner>
        <DutyFinderDetailHeading icon={<Gamepad2Icon />} className="mt-4">
          In the game
        </DutyFinderDetailHeading>
        <DutyFinderDetailText>
          <p>{current.ffxiv}</p>
        </DutyFinderDetailText>
        <DutyFinderDetailHeading icon={<ReplaceIcon />} className="mt-4">
          In shadcn
        </DutyFinderDetailHeading>
        <DutyFinderDetailText>
          <p>
            {current.shadcn
              ? `Same parts as ${current.shadcn}`
              : "Nothing like it, so this one is new"}
          </p>
        </DutyFinderDetailText>
        <DutyFinderDetailHeading icon={<BookOpenIcon />} className="mt-4">
          Description
        </DutyFinderDetailHeading>
        <DutyFinderDetailText
          tabIndex={0}
          role="group"
          aria-label="Description"
          className="min-h-0 flex-1 basis-0 xiv-scrollbar overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-[#1d6fd6] focus-visible:outline-solid"
        >
          <p>{current.description}</p>
        </DutyFinderDetailText>
        <Link
          href={`/components/${current.name}`}
          className="mt-2 inline-flex min-h-8 items-center self-start rounded-sm text-[0.9375rem] font-bold underline underline-offset-4 outline-none hover:text-black focus-visible:outline-2 focus-visible:outline-[#1d6fd6] focus-visible:outline-solid"
        >
          Open the {current.title} docs
        </Link>
      </DutyFinderDetail>
    </div>
  )
}

export { InstallFinder }
