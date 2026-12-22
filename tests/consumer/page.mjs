const pascal = (name) =>
  name.replace(/(?:^|-)(.)/g, (_, letter) => letter.toUpperCase())

/** A page that loads every component and shows the ones browser.mjs looks at. */
export const pageSource = (names) => `"use client"

${names.map((name) => `import * as ${pascal(name)} from "@/components/ui/${name}"`).join("\n")}

const modules = { ${names.map(pascal).join(", ")} }

export default function Page() {
  return (
    <main data-modules={Object.keys(modules).length}>
      <Window.Window>
        <Window.WindowHeader>
          <Window.WindowTitle>Character</Window.WindowTitle>
        </Window.WindowHeader>
        <Button.Button>Confirm</Button.Button>
        <Gauge.Gauge aria-label="HP" tone="hp" value={40} />
      </Window.Window>
      <Popover.Popover defaultOpen>
        <Popover.PopoverTrigger>Filter</Popover.PopoverTrigger>
        <Popover.PopoverContent>
          <Popover.PopoverTitle>Filter Conditions</Popover.PopoverTitle>
        </Popover.PopoverContent>
      </Popover.Popover>
    </main>
  )
}
`
