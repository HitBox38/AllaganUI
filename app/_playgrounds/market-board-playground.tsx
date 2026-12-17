"use client"

import {
  FilterIcon,
  LassoIcon,
  NotebookTextIcon,
  ScaleIcon,
} from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import { Checkbox } from "@/registry/allagan/ui/checkbox"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import { HighQualityIcon } from "@/registry/allagan/ui/item-tooltip"
import {
  MarketBoard,
  MarketBoardContent,
  MarketBoardFooter,
  MarketBoardGil,
  MarketBoardHits,
  MarketBoardIconButton,
  MarketBoardItemHeader,
  MarketBoardPrice,
  MarketBoardQuantity,
  MarketBoardTable,
  MarketBoardTableBody,
  MarketBoardTableCell,
  MarketBoardTableHead,
  MarketBoardTableHeader,
  MarketBoardTableRow,
} from "@/registry/allagan/ui/market-board"

const gil = (amount: number) => amount.toLocaleString("en-US")

/* Listings run cheapest first: each one after the first asks a little more. */
const unitPrice = (price: number, index: number) =>
  Math.round(price * (1 + index * 0.08))

export default function MarketBoardPlayground() {
  return (
    <Playground
      controls={{
        item: { type: "text", default: "Bone Hora" },
        listings: { type: "number", min: 1, max: 8, default: 1 },
        price: {
          type: "number",
          label: "Lowest price",
          min: 1,
          max: 5000,
          default: 555,
        },
        quantity: { type: "number", min: 1, max: 99, default: 1 },
        hq: { type: "boolean", label: "HQ listings", default: false },
        wallet: {
          type: "number",
          label: "Your gil",
          min: 0,
          max: 99999,
          default: 708,
        },
      }}
      stageClassName="min-h-[30rem]"
      render={({ item, listings, price, quantity, hq, wallet }) => (
        <MarketBoard
          title="Search Results"
          actions={<MarketBoardGil>{gil(wallet)}</MarketBoardGil>}
          onClose={() => {}}
          className="h-[26rem] w-[46.5rem]"
        >
          <MarketBoardContent>
            <MarketBoardItemHeader
              icon={
                <IconTile
                  icon={<LassoIcon />}
                  className="text-[#dfe5bd] [&>svg]:size-[74%]"
                  style={{
                    background:
                      "linear-gradient(to bottom, #8c8c89, #5c5c55 50%, #3c3c37)",
                  }}
                />
              }
            >
              {item}
            </MarketBoardItemHeader>
            <MarketBoardTable className="table-fixed">
              <colgroup>
                <col className="w-10" />
                <col className="w-[6.5rem]" />
                <col className="w-[4.125rem]" />
                <col className="w-[6.5rem]" />
                <col className="w-[7.5625rem]" />
                <col />
                <col className="w-20" />
              </colgroup>
              <MarketBoardTableHeader>
                <MarketBoardTableRow>
                  <MarketBoardTableHead className="text-center">
                    HQ
                  </MarketBoardTableHead>
                  <MarketBoardTableHead>Materia</MarketBoardTableHead>
                  <MarketBoardTableHead className="text-right">
                    Price
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pl-[1.9375rem]">
                    Qty.
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="text-right">
                    Total
                  </MarketBoardTableHead>
                  <MarketBoardTableHead className="pl-[1.375rem]">
                    Retainer
                  </MarketBoardTableHead>
                  <MarketBoardTableHead>
                    <span className="flex justify-end gap-[0.5625rem]">
                      <MarketBoardIconButton aria-label="History">
                        <NotebookTextIcon />
                      </MarketBoardIconButton>
                      <MarketBoardIconButton aria-label="Filter">
                        <FilterIcon />
                      </MarketBoardIconButton>
                    </span>
                  </MarketBoardTableHead>
                </MarketBoardTableRow>
              </MarketBoardTableHeader>
              <MarketBoardTableBody>
                {Array.from({ length: listings }, (_, index) => {
                  const unit = unitPrice(price, index)
                  return (
                    <MarketBoardTableRow key={index}>
                      <MarketBoardTableCell className="text-center">
                        {hq ? <HighQualityIcon label="HQ" /> : null}
                      </MarketBoardTableCell>
                      <MarketBoardTableCell />
                      <MarketBoardTableCell className="text-right">
                        <MarketBoardPrice strong>{gil(unit)}</MarketBoardPrice>
                      </MarketBoardTableCell>
                      <MarketBoardTableCell className="pl-12">
                        <MarketBoardQuantity>{quantity}</MarketBoardQuantity>
                      </MarketBoardTableCell>
                      <MarketBoardTableCell className="text-right">
                        <MarketBoardPrice>
                          {gil(unit * quantity)}
                        </MarketBoardPrice>
                      </MarketBoardTableCell>
                      <MarketBoardTableCell className="pl-0 text-[1rem] tracking-[0.02em]">
                        <span className="-ml-0.5 flex items-center gap-[0.4375rem]">
                          {/* The retainer's city-state crest: Ul'dah's scales on a gold plate. */}
                          <IconTile
                            icon={<ScaleIcon />}
                            className="size-[1.0625rem] rounded-[0.15rem] text-[#fff4d0] shadow-[0_0_0_1px_rgb(0_0_0/70%)] [&>svg]:size-[80%]"
                            style={{
                              background:
                                "linear-gradient(to bottom, #f8c42d, #d99f12 45%, #cb9000)",
                            }}
                          />
                          Lyco
                        </span>
                      </MarketBoardTableCell>
                      <MarketBoardTableCell />
                    </MarketBoardTableRow>
                  )
                })}
              </MarketBoardTableBody>
            </MarketBoardTable>
          </MarketBoardContent>
          <MarketBoardFooter>
            <label className="flex items-center gap-2 text-[1rem] tracking-[0.02em] text-xiv-text xiv-outline">
              <Checkbox />
              Display price with fee included.
            </label>
            <MarketBoardHits>
              {listings} {listings === 1 ? "hit" : "hits"}
            </MarketBoardHits>
          </MarketBoardFooter>
        </MarketBoard>
      )}
      code={({ item, listings, price, quantity, hq, wallet }) => {
        const unit = unitPrice(price, 0)
        return [
          "<MarketBoard",
          '  title="Search Results"',
          `  actions={<MarketBoardGil>${gil(wallet)}</MarketBoardGil>}`,
          "  onClose={() => setOpen(false)}",
          ">",
          "  <MarketBoardContent>",
          `    <MarketBoardItemHeader icon={<IconTile icon={<LassoIcon />} />}>`,
          `      ${item}`,
          "    </MarketBoardItemHeader>",
          "    <MarketBoardTable>",
          "      <MarketBoardTableHeader>",
          "        <MarketBoardTableRow>",
          '          <MarketBoardTableHead className="text-center">HQ</MarketBoardTableHead>',
          "          <MarketBoardTableHead>Materia</MarketBoardTableHead>",
          "          {/* Price, Qty., Total, Retainer, History and Filter */}",
          "        </MarketBoardTableRow>",
          "      </MarketBoardTableHeader>",
          "      <MarketBoardTableBody>",
          "        <MarketBoardTableRow>",
          hq
            ? '          <MarketBoardTableCell className="text-center">\n            <HighQualityIcon label="HQ" />\n          </MarketBoardTableCell>'
            : "          <MarketBoardTableCell />",
          "          <MarketBoardTableCell />",
          '          <MarketBoardTableCell className="text-right">',
          `            <MarketBoardPrice${attrs({ strong: true })}>${gil(unit)}</MarketBoardPrice>`,
          "          </MarketBoardTableCell>",
          "          <MarketBoardTableCell>",
          `            <MarketBoardQuantity>${quantity}</MarketBoardQuantity>`,
          "          </MarketBoardTableCell>",
          '          <MarketBoardTableCell className="text-right">',
          `            <MarketBoardPrice>${gil(unit * quantity)}</MarketBoardPrice>`,
          "          </MarketBoardTableCell>",
          "          <MarketBoardTableCell>Lyco</MarketBoardTableCell>",
          "          <MarketBoardTableCell />",
          "        </MarketBoardTableRow>",
          listings > 1
            ? `        {/* …${listings - 1} more listings */}`
            : null,
          "      </MarketBoardTableBody>",
          "    </MarketBoardTable>",
          "  </MarketBoardContent>",
          "  <MarketBoardFooter>",
          "    <label>",
          "      <Checkbox />",
          "      Display price with fee included.",
          "    </label>",
          `    <MarketBoardHits>${listings} ${listings === 1 ? "hit" : "hits"}</MarketBoardHits>`,
          "  </MarketBoardFooter>",
          "</MarketBoard>",
        ]
          .filter((line) => line !== null)
          .join("\n")
      }}
    />
  )
}
