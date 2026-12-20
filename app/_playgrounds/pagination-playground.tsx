"use client"

import {
  Playground,
  attrs,
  controlled,
  hiddenState,
  stateLine,
} from "@/app/_components/playground"
import {
  Pagination,
  PaginationContent,
  PaginationCount,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/allagan/ui/pagination"

const SIZES = [
  "default",
  "xs",
  "sm",
  "lg",
  "icon",
  "icon-xs",
  "icon-sm",
  "icon-lg",
] as const

/* The Party Finder lists ten listings a page and counts them as "1-10". */
const PER_PAGE = 10

function range(page: number) {
  return `${(page - 1) * PER_PAGE + 1}-${page * PER_PAGE}`
}

export default function PaginationPlayground() {
  return (
    <Playground
      states={{
        page: {
          type: "number",
          min: 1,
          max: 20,
          default: 1,
          note: "The page you are on. The arrows and page numbers set it, and an arrow dims at its end.",
        },
        disabled: {
          type: "boolean",
          default: false,
          note: "Dims the arrows and page numbers and stops them paging.",
        },
        hidden: hiddenState,
      }}
      controls={{
        pageCount: {
          type: "number",
          label: "Pages",
          min: 1,
          max: 20,
          default: 15,
        },
        numbers: { type: "boolean", label: "Page numbers", default: false },
        count: { type: "boolean", label: "Listing count", default: true },
        size: { type: "select", options: SIZES, default: "icon" },
      }}
      render={(
        { page, disabled, hidden, pageCount, numbers, count, size },
        set
      ) => {
        const current = Math.min(page, pageCount)
        return (
          <Pagination
            pageCount={pageCount}
            page={current}
            onPageChange={(next) => set("page", next)}
            disabled={disabled}
            hidden={hidden}
            className="w-auto"
          >
            <PaginationContent>
              {({ items }) => (
                <>
                  <PaginationItem>
                    <PaginationPrevious size={size} />
                  </PaginationItem>
                  {numbers
                    ? items.map((item) => (
                        <PaginationItem key={item}>
                          {typeof item === "number" ? (
                            <PaginationLink page={item} size={size} />
                          ) : (
                            <PaginationEllipsis />
                          )}
                        </PaginationItem>
                      ))
                    : null}
                  <PaginationItem>
                    <PaginationNext size={size} />
                  </PaginationItem>
                </>
              )}
            </PaginationContent>
            {count ? <PaginationCount>{range(current)}</PaginationCount> : null}
          </Pagination>
        )
      }}
      code={({ page, disabled, hidden, pageCount, numbers, count, size }) => {
        const state = stateLine("page", Math.min(page, pageCount))
        const root = attrs({
          pageCount,
          ...controlled("page", "onPageChange"),
          disabled,
          hidden,
        })
        const sized = attrs({ size }, { size: "icon" })
        const pages = `
        {items.map((item) => (
          <PaginationItem key={item}>
            {typeof item === "number" ? (
              <PaginationLink page={item}${sized} />
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}`
        const tally = count
          ? `\n  <PaginationCount>\n    {(page - 1) * ${PER_PAGE} + 1}-{page * ${PER_PAGE}}\n  </PaginationCount>`
          : ""
        if (!numbers)
          return `${state}<Pagination${root}>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious${sized} />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext${sized} />
    </PaginationItem>
  </PaginationContent>${tally}
</Pagination>`
        return `${state}<Pagination${root}>
  <PaginationContent>
    {({ items }) => (
      <>
        <PaginationItem>
          <PaginationPrevious${sized} />
        </PaginationItem>${pages}
        <PaginationItem>
          <PaginationNext${sized} />
        </PaginationItem>
      </>
    )}
  </PaginationContent>${tally}
</Pagination>`
      }}
    />
  )
}
