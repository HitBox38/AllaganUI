"use client"

import type * as React from "react"
import {
  BookOpenIcon,
  FunnelIcon,
  LayoutGridIcon,
  MountainSnowIcon,
  PanelBottomIcon,
  SwordsIcon,
  UserIcon,
} from "lucide-react"
import { cn } from "cn"

import { ActionSlot } from "@/registry/allagan/ui/action-slot"
import { Button } from "@/registry/allagan/ui/button"
import {
  CastBar,
  CastBarName,
  CastBarTime,
} from "@/registry/allagan/ui/cast-bar"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { DropdownMenu } from "@/registry/allagan/ui/dropdown-menu"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  MainMenu,
  MainMenuButton,
  MainMenuIcon,
  type MainMenuIconName,
} from "@/registry/allagan/ui/main-menu"
import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
} from "@/registry/allagan/ui/menubar"
import {
  Nameplate,
  NameplateName,
  NameplateRow,
} from "@/registry/allagan/ui/nameplates"
import { ScrollArea } from "@/registry/allagan/ui/scroll-area"
import { Separator } from "@/registry/allagan/ui/separator"
import {
  CharacterSelect,
  CharacterSelectAside,
  CharacterSelectBody,
  CharacterSelectCharacter,
  CharacterSelectCount,
  CharacterSelectHeader,
  CharacterSelectList,
  CharacterSelectWorld,
  TitleScreen,
  TitleScreenTitle,
} from "@/registry/allagan/ui/title-screen"
import { ToastContent } from "@/registry/allagan/ui/toast"
import { tooltipContentVariants } from "@/registry/allagan/ui/tooltip"
import {
  Window,
  WindowCloseIcon,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/*
 * Pictures for the components whose demo starts closed, or opens in the browser's top layer, where a
 * card can't hold it and an open list takes the next click on the page. They are drawn from the registry's own parts, with the text of each demo.
 */

function Framed({
  title,
  className,
  children,
}: {
  title?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Window className={className}>
      <WindowHeader>
        {title && <WindowTitle>{title}</WindowTitle>}
        <WindowCloseIcon className="ml-auto size-4" />
      </WindowHeader>
      <WindowContent className="pb-4">{children}</WindowContent>
    </Window>
  )
}

function MenuList({
  items,
  lit,
  className,
}: {
  items: string[]
  lit: string
  className?: string
}) {
  return (
    <div className={cn("w-max xiv-menu px-1 py-1.5", className)}>
      {items.map((item) => (
        <div
          key={item}
          data-highlighted={item === lit ? "" : undefined}
          className="xiv-menu-item flex items-center px-2.5 text-[0.9375rem] leading-[1.6rem]"
        >
          {item}
        </div>
      ))}
    </div>
  )
}

function AlertDialogPicture() {
  return (
    <Framed className="w-[25rem]">
      <p className="px-4 text-center text-[0.9375rem] leading-6 text-xiv-message">
        A ready check has been commenced.
        <br />
        Inform your comrades that you are ready?
      </p>
      <div className="flex justify-center gap-3 pt-2">
        {["Yes", "Hold", "No"].map((answer) => (
          <Button key={answer} className="min-w-24">
            {answer}
          </Button>
        ))}
      </div>
    </Framed>
  )
}

/* The demo plays a loop that leaves the stage empty between casts. */
function CastBarPicture() {
  return (
    <div className="flex flex-col items-center gap-12">
      <CastBar value={25} interruptible>
        <CastBarName>Thunder</CastBarName>
      </CastBar>
      <CastBar variant="player" value={50}>
        <CastBarName>Fire</CastBarName>
        <CastBarTime seconds={1.25} />
      </CastBar>
    </div>
  )
}

function ContextMenuPicture() {
  return (
    <div className="flex items-start gap-3">
      <Nameplate className="pt-6">
        <NameplateRow>
          <NameplateName>Square Enix</NameplateName>
        </NameplateRow>
      </Nameplate>
      <MenuList
        lit="Invite to Party"
        items={[
          "Examine",
          "View Adventurer Plate",
          "Send Tell",
          "Trade",
          "Invite to Party",
          "Send Friend Request",
          "Follow",
        ]}
      />
    </div>
  )
}

const BACKUP = [
  { icon: UserIcon, name: "Character", detail: "Character Configuration" },
  { icon: PanelBottomIcon, name: "HUD Layout", detail: "HUD Layout" },
  { icon: LayoutGridIcon, name: "Hotbars", detail: "Hotbars, Cross Hotbars" },
  { icon: BookOpenIcon, name: "Gear Sets", detail: "Gear Set List, Portraits" },
]

/* The lobby dialog's own colours, the same in every theme. */
function DialogPicture() {
  return (
    <div className="w-[26rem] rounded-[0.375rem] border border-[#2c4a70]/70 bg-[linear-gradient(to_bottom,#12304d,#0a1222_5.5rem,#070b16)] px-4 pt-2.5 pb-4 text-[#cde9fc] shadow-[0_0_0_1px_rgb(0_0_0/55%),0_10px_30px_rgb(0_0_0/60%)]">
      <p className="xiv-title text-xl text-white">Character Settings Backup</p>
      <ul className="mt-3 rounded-[0.5rem] border border-[#d6dee9] px-4 py-2 shadow-[0_0_7px_2px_rgb(30_70_150/45%),inset_0_0_7px_2px_rgb(30_70_150/40%)]">
        {BACKUP.map(({ icon: Icon, name, detail }) => (
          <li
            key={name}
            className="grid grid-cols-[1.75rem_7rem_1fr] items-center py-1 text-[0.8125rem] font-semibold"
          >
            <Icon className="size-4 text-white" />
            <span>{name}</span>
            <span>{detail}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-center gap-4">
        <Button variant="lobby" className="min-w-32">
          Save Settings
        </Button>
        <Button variant="lobby" className="min-w-32">
          Close
        </Button>
      </div>
    </div>
  )
}

const MENU_LABELS: Record<MainMenuIconName, string> = {
  character: "Character",
  duty: "Duty",
  logs: "Logs",
  travel: "Travel",
  party: "Party",
  social: "Social",
  system: "System",
}

function MenuButtons({ names }: { names: MainMenuIconName[] }) {
  return (
    <MainMenu>
      {names.map((name) => (
        <DropdownMenu key={name}>
          <MainMenuButton aria-label={MENU_LABELS[name]}>
            <MainMenuIcon name={name} />
          </MainMenuButton>
        </DropdownMenu>
      ))}
    </MainMenu>
  )
}

function DropdownMenuPicture() {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <MenuList
        lit="Map"
        items={["Aether Currents", "Shared FATE", "Map", "Teleport", "Return"]}
      />
      <MenuButtons names={["character", "duty", "logs", "travel"]} />
    </div>
  )
}

function MainMenuPicture() {
  return (
    <div className="flex flex-col items-end gap-2">
      <MenuList
        className="mr-2"
        lit="HUD Layout"
        items={[
          "Character Configuration",
          "System Configuration",
          "HUD Layout",
          "User Macros",
        ]}
      />
      <MenuButtons names={Object.keys(MENU_LABELS) as MainMenuIconName[]} />
    </div>
  )
}

function MenubarPicture() {
  return (
    <div className="w-[30rem] bg-[linear-gradient(to_bottom,rgb(0_0_0/55%),rgb(10_7_4/55%))] pb-4">
      <p className="py-3 text-center xiv-wide text-[0.95rem] text-white">
        Main Menu
      </p>
      <Menubar
        variant="gamepad"
        aria-label="Main menu"
        className="data-[variant=gamepad]:gap-2"
      >
        {["Character", "Duty", "Logs", "Travel"].map((label) => (
          <MenubarMenu key={label}>
            <MenubarTrigger>{label}</MenubarTrigger>
          </MenubarMenu>
        ))}
      </Menubar>
      <MenuList
        className="mt-3 ml-36"
        lit="Duty Finder"
        items={["Journal", "Duty Finder", "Duty Support", "Timers"]}
      />
    </div>
  )
}

const FILTERS = [
  "Display Only Recordable Recipes",
  "Hide Completed Recipes",
  "Display Only Recent Recipes",
]

function PopoverPicture() {
  return (
    <div className="flex flex-col items-start gap-1">
      <Button size="icon" aria-label="Filter Conditions">
        <FunnelIcon />
      </Button>
      <Framed title="Filter Conditions" className="w-[20rem]">
        {FILTERS.map((label, index) => (
          <span
            key={label}
            className={cn(
              "flex items-center gap-2 text-[0.9375rem] text-xiv-text-strong xiv-outline",
              index === 1 && "pl-5"
            )}
          >
            <Checkbox checked={index < 2} aria-label={label} />
            {label}
          </span>
        ))}
      </Framed>
    </div>
  )
}

function SheetPicture() {
  return (
    <Framed title="Portraits" className="w-[24rem]">
      <div className="grid grid-cols-[1fr_8rem] gap-4">
        <div className="flex flex-col gap-1 text-[0.9375rem]">
          {["Gladiator", "Conjurer", "Botanist"].map((job, index) => (
            <span
              key={job}
              className={cn(
                "flex h-6 items-center gap-3 rounded-[0.25rem] px-3 text-xiv-text xiv-outline",
                index === 0 && "bg-xiv-select text-xiv-selected-text"
              )}
            >
              {index + 1}
              <span>{job}</span>
            </span>
          ))}
          <Button className="mt-auto self-start px-8">Edit</Button>
        </div>
        <div className="grid h-40 items-end justify-center overflow-hidden rounded-[0.25rem] bg-[#333] shadow-[inset_0_1px_4px_rgb(0_0_0/55%)]">
          <svg viewBox="0 0 80 90" className="h-32 fill-[#6d6a65]">
            <circle cx="40" cy="28" r="17" />
            <path d="M4 90c2-26 15-38 36-38s34 12 36 38z" />
          </svg>
        </div>
      </div>
    </Framed>
  )
}

function TitleScreenPicture() {
  return (
    <TitleScreen className="min-h-[17.5rem] w-[30rem]">
      <TitleScreenTitle>Character Selection</TitleScreenTitle>
      <CharacterSelect className="mt-14 ml-5">
        <CharacterSelectHeader>
          <Button variant="lobby">World</Button>
          <Button variant="lobby">New Character</Button>
        </CharacterSelectHeader>
        <CharacterSelectWorld
          world="Aegis"
          region="Japanese Data Center"
          dataCenter="Elemental"
        />
        <CharacterSelectBody>
          <CharacterSelectList>
            <CharacterSelectCharacter selected>
              Final Fantasy-xiv
            </CharacterSelectCharacter>
          </CharacterSelectList>
          <CharacterSelectAside>
            <CharacterSelectCount>1/8</CharacterSelectCount>
          </CharacterSelectAside>
        </CharacterSelectBody>
      </CharacterSelect>
    </TitleScreen>
  )
}

function ToastPicture() {
  return (
    <div className="flex w-[25rem] flex-col items-center gap-6">
      <ToastContent className="h-auto py-1 text-center text-[0.9375rem] leading-6 text-balance text-[#f0e2c5] [text-shadow:0_0_1px_#2a1802,0_0_3px_#b07a14]">
        You sense a level 50 unspoiled rocky outcrop to the southwest.
      </ToastContent>
      <ActionSlot size="lg" keybind="1" aria-label="Truth of Mountains">
        <IconTile tone="earth" icon={<MountainSnowIcon />} />
      </ActionSlot>
    </div>
  )
}

function TooltipPicture() {
  return (
    <div className="flex flex-col items-start gap-2">
      <div
        className={cn(
          tooltipContentVariants({ variant: "panel" }),
          "w-[21rem]"
        )}
      >
        <div className="flex items-center gap-2 text-[0.984375rem]">
          <span className="size-9 shrink-0 overflow-hidden rounded-[0.375rem] border border-black/80">
            <IconTile tone="fire" icon={<SwordsIcon />} />
          </span>
          Limit Break
        </div>
        <Separator />
        <p>
          Spend energy stored in your party&apos;s limit gauge to execute a
          powerful battle technique. The technique executed is determined by the{" "}
          <span className="text-xiv-keyword">role</span> of the party member who
          initiates it.
        </p>
      </div>
      <ActionSlot size="lg" aria-label="Limit Break">
        <IconTile tone="fire" icon={<SwordsIcon />} />
      </ActionSlot>
    </div>
  )
}

const HUD_ELEMENTS = [
  ...Array.from({ length: 10 }, (_, index) => `Hotbar ${index + 1}`),
  "Cross Hotbar",
  "Pet Hotbar",
  "Duty Action",
  "Parameter Bar",
  "Limit Gauge",
]

function ScrollAreaPicture() {
  return (
    <Framed title="HUD Layout" className="w-[22rem]">
      <div className="px-4">
        <p className="text-[0.9375rem] text-xiv-label xiv-outline">
          Current UI Element
        </p>
        <div className="mt-1 overflow-hidden xiv-menu">
          <ScrollArea type="always" className="h-[10.5rem]">
            <div className="px-1 pt-1.5 pb-1">
              {HUD_ELEMENTS.map((element, index) => (
                <div
                  key={element}
                  className={cn(
                    "xiv-menu-item flex items-center px-3.5 text-[1.0625rem] leading-[1.6rem]",
                    index === 0 && "xiv-selected text-xiv-selected-text"
                  )}
                >
                  {element}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </Framed>
  )
}

const PICTURES: Record<string, () => React.ReactNode> = {
  "alert-dialog": AlertDialogPicture,
  "cast-bar": CastBarPicture,
  "context-menu": ContextMenuPicture,
  dialog: DialogPicture,
  "dropdown-menu": DropdownMenuPicture,
  "main-menu": MainMenuPicture,
  menubar: MenubarPicture,
  popover: PopoverPicture,
  "scroll-area": ScrollAreaPicture,
  sheet: SheetPicture,
  "title-screen": TitleScreenPicture,
  toast: ToastPicture,
  tooltip: TooltipPicture,
}

function Picture({ name }: { name: string }) {
  const Drawn = PICTURES[name]
  return Drawn ? <Drawn /> : null
}

export { Picture }
