import type { Metadata } from "next"

import SiteLayout from "@/app/(site)/layout"
import NotFound from "@/app/(site)/not-found"

export const metadata: Metadata = { title: "Page not found" }

/* For addresses outside app/(site), so it brings the bar and footer. */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  )
}
