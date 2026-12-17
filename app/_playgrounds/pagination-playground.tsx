"use client"

import * as React from "react"

import { Playground, attrs } from "@/app/_components/playground"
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

type Size = (typeof SIZES)[number]

/* The Party Finder lists ten listings a page and counts them as "1-10". */
const PER_PAGE = 10

function range(page: number) {
  return `${(page - 1) * PER_PAGE + 1}-${page * PER_PAGE}`
}

/* A small component so the current page can change, and the count follow it. */
function Preview({
  pageCount,
  defaultPage,
  numbers,
  count,
  size,
  disabled,
}: {
  pageCount: number
  defaultPage: number
  numbers: boolean
  count: boolean
  size: Size
  disabled: boolean
}) {
  const [page, setPage] = React.useState(Math.min(defaultPage, pageCount))
  return (
    <Pagination
      pageCount={pageCount}
      page={page}
      onPageChange={setPage}
      disabled={disabled}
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
      {count ? <PaginationCount>{range(page)}</PaginationCount> : null}
    </Pagination>
  )
}

export default function PaginationPlayground() {
  return (
    <Playground
      controls={{
        pageCount: {
          type: "number",
          label: "Pages",
          min: 1,
          max: 20,
          default: 15,
        },
        defaultPage: {
          type: "number",
          label: "Starting page",
          min: 1,
          max: 20,
          default: 1,
        },
        numbers: { type: "boolean", label: "Page numbers", default: false },
        count: { type: "boolean", label: "Listing count", default: true },
        size: { type: "select", options: SIZES, default: "icon" },
        disabled: { type: "boolean", default: false },
      }}
      render={(values) => (
        <Preview
          key={`${values.pageCount}-${values.defaultPage}`}
          {...values}
        />
      )}
      code={({ pageCount, defaultPage, numbers, count, size, disabled }) => {
        const root = attrs(
          {
            pageCount,
            defaultPage: Math.min(defaultPage, pageCount),
            disabled,
          },
          { defaultPage: 1, disabled: false }
        )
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
          ? `\n  <PaginationCount>${range(Math.min(defaultPage, pageCount))}</PaginationCount>`
          : ""
        if (!numbers)
          return `<Pagination${root}>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious${sized} />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext${sized} />
    </PaginationItem>
  </PaginationContent>${tally}
</Pagination>`
        return `<Pagination${root}>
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
