"use client"

import { Playground, attrs, hiddenState } from "@/app/_components/playground"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/allagan/ui/table"
import {
  Window,
  WindowContent,
  WindowHeader,
  WindowTitle,
} from "@/registry/allagan/ui/window"

/* The Party Finder's Trials page, as the wiki's screenshot lists it. */
const LISTINGS = [
  {
    duty: "Mount Ordeals (Extreme)",
    ilvl: "None",
    comment: "[Loot][Duty Complete] Kitty Farm",
  },
  {
    duty: "Storm's Crown (Extreme)",
    ilvl: "630",
    comment: "[Loot][Duty Complete] None",
  },
  {
    duty: "The Minstrel's Ballad: Hydaelyn's Call",
    ilvl: "None",
    comment: "[Loot][One Player per Job] Mount Farm",
  },
  {
    duty: "The Cloud Deck (Extreme)",
    ilvl: "None",
    comment: "[Loot] gwib? Have not cleared before please help!",
  },
  {
    duty: "The Crown of the Immaculate (Extreme)",
    ilvl: "640",
    comment: "gwib time",
  },
  {
    duty: "Hells' Kier (Extreme)",
    ilvl: "None",
    comment: "unsync farm for feathers and mounts",
  },
  {
    duty: "The Jade Stoa (Extreme)",
    ilvl: "None",
    comment: "[Loot] Dogo farming. Going at 4 members",
  },
  {
    duty: "Castrum Fluminis",
    ilvl: "None",
    comment: "BLU #104 Nightbloom / Join & switch",
  },
  {
    duty: "The Akh Afah Amphitheatre (Extreme)",
    ilvl: "None",
    comment:
      "[Duty Completion][One Player per Job] Completing Afk Akah ex synced",
  },
  { duty: "The Striking Tree (Extreme)", ilvl: "None", comment: "" },
]

/* The rows on screen at first, so picking one always shows. */
const SELECTABLE = [
  { value: "", label: "None" },
  ...LISTINGS.slice(0, 5).map(({ duty }) => ({ value: duty, label: duty })),
]

export default function TablePlayground() {
  return (
    <Playground
      states={{
        selected: {
          type: "select",
          of: "TableRow",
          options: SELECTABLE,
          default: "",
          note: "Lays the gold wash behind the row picked here and marks it as the current one.",
        },
        hidden: hiddenState,
      }}
      controls={{
        rows: { type: "number", min: 1, max: 10, default: 5 },
        striped: { type: "boolean", default: true },
        header: { type: "boolean", label: "Column headings", default: true },
      }}
      stageClassName="min-h-[26rem]"
      render={({ selected, hidden, rows, striped, header }) => (
        <Window className="w-[44rem] has-[[data-slot=table-container][hidden]]:hidden">
          <WindowHeader>
            <WindowTitle>Party Finder</WindowTitle>
          </WindowHeader>
          <WindowContent className="pb-3">
            <Table
              striped={striped}
              hidden={hidden}
              aria-label="Listings"
              className="table-fixed"
            >
              {header ? (
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[18rem]">Duty</TableHead>
                    <TableHead className="w-[7rem] text-center">
                      Avg. Item Lv.
                    </TableHead>
                    <TableHead>Comment</TableHead>
                  </TableRow>
                </TableHeader>
              ) : null}
              <TableBody>
                {LISTINGS.slice(0, rows).map((listing) => (
                  <TableRow
                    key={listing.duty}
                    selected={listing.duty === selected}
                  >
                    <TableCell className="truncate text-xiv-text-strong">
                      {listing.duty}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {listing.ilvl}
                    </TableCell>
                    <TableCell className="truncate text-[0.875rem]">
                      {listing.comment}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </WindowContent>
        </Window>
      )}
      code={({ selected, hidden, rows, striped, header }) => {
        const listings = LISTINGS.slice(0, rows).map(
          ({ duty, ilvl, comment }) =>
            `  { duty: ${JSON.stringify(duty)}, ilvl: ${JSON.stringify(ilvl)}, comment: ${JSON.stringify(comment)} },`
        )
        const head = header
          ? `
  <TableHeader>
    <TableRow>
      <TableHead>Duty</TableHead>
      <TableHead>Avg. Item Lv.</TableHead>
      <TableHead>Comment</TableHead>
    </TableRow>
  </TableHeader>`
          : ""
        const row = LISTINGS.slice(0, rows).some(
          ({ duty }) => duty === selected
        )
          ? `<TableRow
        key={listing.duty}
        selected={listing.duty === ${JSON.stringify(selected)}}
      >`
          : "<TableRow key={listing.duty}>"
        return `const listings = [
${listings.join("\n")}
]

<Table${attrs({ striped, hidden })} aria-label="Listings">${head}
  <TableBody>
    {listings.map((listing) => (
      ${row}
        <TableCell>{listing.duty}</TableCell>
        <TableCell>{listing.ilvl}</TableCell>
        <TableCell>{listing.comment}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`
      }}
    />
  )
}
