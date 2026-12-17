"use client"

import { GemIcon, ScrollTextIcon, ShoppingBagIcon } from "lucide-react"

import { Playground, attrs } from "@/app/_components/playground"
import { IconTile } from "@/registry/allagan/ui/icon-tile"
import {
  Inventory,
  InventoryGrid,
  InventoryPanel,
  InventorySlot,
  InventoryTab,
  InventoryTabs,
  InventoryTabsList,
} from "@/registry/allagan/ui/inventory"

/* The orchestrion roll the reference holds two of, on its pale parchment art. */
const ROLL_NAME = "I Am the Sea Orchestrion Roll"
const ROLL = {
  background:
    "radial-gradient(circle at 45% 35%, #f6f4e2, #b9b89e 55%, #55564a)",
}
const BAGS = ["bag-1", "bag-2", "bag-3", "bag-4"]

export default function InventoryPlayground() {
  return (
    <Playground
      controls={{
        slots: { type: "number", min: 5, max: 35, step: 5, default: 35 },
        columns: { type: "number", min: 1, max: 10, default: 5 },
        filled: {
          type: "number",
          label: "Filled slots",
          min: 0,
          max: 35,
          default: 2,
        },
        count: {
          type: "number",
          label: "Stack size",
          min: 1,
          max: 999,
          default: 1,
        },
        hq: { type: "boolean", label: "High quality", default: false },
        closable: { type: "boolean", label: "Close button", default: true },
      }}
      stageClassName="min-h-[30rem]"
      render={({ slots, columns, filled, count, hq, closable }) => (
        <Inventory onClose={closable ? () => {} : undefined}>
          <InventoryTabs defaultValue="bag-1">
            <InventoryTabsList aria-label="Bags">
              {BAGS.map((bag, index) => (
                <InventoryTab key={bag} value={bag}>
                  {index + 1}
                </InventoryTab>
              ))}
              <InventoryTab value="crystals" aria-label="Crystals">
                <GemIcon />
              </InventoryTab>
              <InventoryTab
                value="currency"
                shape="rounded"
                aria-label="Currency"
              >
                <ShoppingBagIcon />
              </InventoryTab>
            </InventoryTabsList>
            {BAGS.map((bag, bagIndex) => (
              <InventoryPanel key={bag} value={bag}>
                <InventoryGrid
                  aria-label={`Bag ${bagIndex + 1}`}
                  columns={columns}
                  defaultValue={
                    bagIndex === 0 && filled > 0 ? "slot-1" : undefined
                  }
                >
                  {Array.from({ length: slots }, (_, index) => {
                    const full = bagIndex === 0 && index < filled
                    return (
                      <InventorySlot
                        key={index}
                        value={`slot-${index + 1}`}
                        count={full ? count : undefined}
                        hq={full && hq}
                        aria-label={
                          full
                            ? `${ROLL_NAME}, quantity ${count}, slot ${index + 1}`
                            : `Slot ${index + 1}, empty`
                        }
                      >
                        {full ? (
                          <IconTile icon={<ScrollTextIcon />} style={ROLL} />
                        ) : undefined}
                      </InventorySlot>
                    )
                  })}
                </InventoryGrid>
              </InventoryPanel>
            ))}
          </InventoryTabs>
        </Inventory>
      )}
      code={({ slots, columns, filled, count, hq, closable }) => {
        const slot = attrs({ count, hq }, { count: undefined, hq: false })
        return [
          `<Inventory${closable ? " onClose={() => setOpen(false)}" : ""}>`,
          '  <InventoryTabs defaultValue="bag-1">',
          '    <InventoryTabsList aria-label="Bags">',
          '      <InventoryTab value="bag-1">1</InventoryTab>',
          "      {/* bags 2–4, crystals, currency */}",
          "    </InventoryTabsList>",
          '    <InventoryPanel value="bag-1">',
          `      <InventoryGrid aria-label="Bag 1"${attrs({ columns }, { columns: 5 })}${
            filled > 0 ? ' defaultValue="slot-1"' : ""
          }>`,
          `        {Array.from({ length: ${slots} }, (_, index) =>`,
          `          index < ${filled} ? (`,
          `            <InventorySlot key={index} value={\`slot-\${index + 1}\`}${slot}>`,
          "              <IconTile icon={<ScrollTextIcon />} />",
          "            </InventorySlot>",
          "          ) : (",
          "            <InventorySlot key={index} value={`slot-${index + 1}`} />",
          "          )",
          "        )}",
          "      </InventoryGrid>",
          "    </InventoryPanel>",
          "  </InventoryTabs>",
          "</Inventory>",
        ].join("\n")
      }}
    />
  )
}
