import type { Metadata } from "next"
import {
  Cinzel,
  Geist_Mono,
  Krona_One,
  Michroma,
  Mulish,
  Pathway_Gothic_One,
} from "next/font/google"
import { cn } from "cn"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

const mulish = Mulish({ subsets: ["latin"], variable: "--font-mulish" })
const pathwayGothic = Pathway_Gothic_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pathway-gothic-one",
})
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel" })
const kronaOne = Krona_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-krona-one",
})
const michroma = Michroma({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-michroma",
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: {
    default: "AllaganUI",
    template: "%s · AllaganUI",
  },
  description:
    "A shadcn registry that recreates the Final Fantasy XIV interface on UI SDK.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        mulish.variable,
        pathwayGothic.variable,
        cinzel.variable,
        kronaOne.variable,
        michroma.variable,
        geistMono.variable
      )}
    >
      <body>
        <ThemeProvider defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
