"use client"

import { GemIcon, ScrollTextIcon, ShoppingBagIcon } from "lucide-react"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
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
const PAGES = [...BAGS, "crystals", "currency"]

export default function InventoryPlayground() {
  return (
    <Playground
      states={{
        bag: {
          type: "select",
          prop: "value",
          of: "InventoryTabs",
          options: PAGES,
          default: "bag-1",
          note: "The open bag. Pick a tab and this follows.",
        },
        slot: {
          type: "text",
          prop: "value",
          of: "InventoryGrid",
          default: "slot-1",
          note: "The chosen slot of the first bag, in a glowing frame. Click another slot and this follows.",
        },
        hq: {
          type: "boolean",
          of: "InventorySlot",
          default: false,
          note: "Marks the items as high quality, with the golden light the game casts over the top of their art.",
        },
        gridDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "InventoryGrid",
          default: false,
          note: "Greys out every item and stops slots from being chosen.",
        },
        slotDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "InventorySlot",
          default: false,
          note: "Greys out the second item, for one you can't use here. The arrow keys skip it.",
        },
        tabDisabled: {
          type: "boolean",
          prop: "disabled",
          of: "InventoryTab",
          default: false,
          note: "Dims the crystals tab and keeps it from opening. The game never locks a bag.",
        },
        hidden: {
          ...hiddenState,
          note: "Takes the window off the screen. Its close cross sets this.",
        },
      }}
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
        closable: { type: "boolean", label: "Close button", default: true },
      }}
      stageClassName="min-h-[30rem]"
      render={(
        {
          bag: openBag,
          slot: chosen,
          gridDisabled,
          slotDisabled,
          tabDisabled,
          hidden,
          slots,
          columns,
          filled,
          count,
          hq,
          closable,
        },
        set
      ) => (
        <Inventory
          hidden={hidden}
          onClose={closable ? () => set("hidden", true) : undefined}
        >
          <InventoryTabs
            value={openBag}
            onValueChange={(next) => set("bag", next ?? "bag-1")}
          >
            <InventoryTabsList aria-label="Bags">
              {BAGS.map((bag, index) => (
                <InventoryTab key={bag} value={bag}>
                  {index + 1}
                </InventoryTab>
              ))}
              <InventoryTab
                value="crystals"
                aria-label="Crystals"
                disabled={tabDisabled}
              >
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
                  disabled={gridDisabled}
                  {...(bagIndex === 0
                    ? {
                        value: chosen || null,
                        onValueChange: (next: string | null) =>
                          set("slot", next ?? ""),
                      }
                    : {})}
                >
                  {Array.from({ length: slots }, (_, index) => {
                    const full = bagIndex === 0 && index < filled
                    return (
                      <InventorySlot
                        key={index}
                        value={`slot-${index + 1}`}
                        count={full ? count : undefined}
                        hq={full && hq}
                        disabled={slotDisabled && index === 1}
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
            {PAGES.slice(BAGS.length).map((page) => (
              <InventoryPanel
                key={page}
                value={page}
                className="px-2 py-3 text-[0.875rem] text-xiv-label xiv-outline"
              >
                The {page} page isn&apos;t part of this example.
              </InventoryPanel>
            ))}
          </InventoryTabs>
        </Inventory>
      )}
      code={({
        bag,
        slot: chosen,
        gridDisabled,
        slotDisabled,
        tabDisabled,
        hidden,
        slots,
        columns,
        filled,
        count,
        hq,
        closable,
      }) => {
        const slot = attrs({ count, hq }, { count: undefined, hq: false })
        return [
          stateLine("bag", bag, "string | null").trimEnd(),
          stateLine("slot", chosen || null, "string | null").trimEnd(),
          stateLine("hidden", hidden).trimEnd(),
          "",
          `<Inventory hidden={hidden}${closable ? " onClose={() => setHidden(true)}" : ""}>`,
          `  <InventoryTabs${attrs(controlled("value", "onValueChange", "bag"))}>`,
          '    <InventoryTabsList aria-label="Bags">',
          '      <InventoryTab value="bag-1">1</InventoryTab>',
          "      {/* bags 2–4 */}",
          `      <InventoryTab value="crystals" aria-label="Crystals"${attrs({ disabled: tabDisabled })}>`,
          "        <GemIcon />",
          "      </InventoryTab>",
          "      {/* currency */}",
          "    </InventoryTabsList>",
          '    <InventoryPanel value="bag-1">',
          `      <InventoryGrid aria-label="Bag 1"${attrs({ columns, ...controlled("value", "onValueChange", "slot"), disabled: gridDisabled }, { columns: 5 })}>`,
          `        {Array.from({ length: ${slots} }, (_, index) =>`,
          `          index < ${filled} ? (`,
          `            <InventorySlot key={index} value={\`slot-\${index + 1}\`}${slot}${slotDisabled ? " disabled={index === 1}" : ""}>`,
          "              <IconTile icon={<ScrollTextIcon />} />",
          "            </InventorySlot>",
          "          ) : (",
          `            <InventorySlot key={index} value={\`slot-\${index + 1}\`}${slotDisabled ? " disabled={index === 1}" : ""} />`,
          "          )",
          "        )}",
          "      </InventoryGrid>",
          "    </InventoryPanel>",
          "    {/* the other pages */}",
          "  </InventoryTabs>",
          "</Inventory>",
        ].join("\n")
      }}
    />
  )
}
