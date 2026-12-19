import { cn } from "cn"

import { CopyButton } from "@/app/_components/home/copy-button"
import { InstallFinder } from "@/app/_components/aetheryte/install-finder"
import { keepWhole } from "@/app/_components/home/keep-whole"
import { registryEntries } from "@/app/_registry/entries"
import { siteHeading } from "@/app/_components/site-link"

const REGISTRY = `"registries": {
  "@allagan": "https://allagan-ui.vercel.app/r/{name}.json"
}`

const STEPS = [
  {
    title: "Start from shadcn’s UI SDK base",
    code: "npx shadcn@latest init --base ui-sdk",
    label: "Copy the init command",
  },
  {
    title: "Add the registry to components.json",
    code: REGISTRY,
    label: "Copy the registry entry",
  },
]

function Install() {
  return (
    <section
      id="install"
      aria-labelledby="install-title"
      className="-scroll-mt-22 px-(--site-edge) pt-28 lg:-scroll-mt-34 lg:pt-40"
    >
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <h2
            id="install-title"
            className={cn(
              siteHeading,
              "text-[clamp(1.5rem,1rem+2.2vw,2.75rem)] leading-[1.16] text-balance"
            )}
          >
            Install the parts you need
          </h2>
          <ol className="mt-10 flex flex-col gap-9">
            {STEPS.map((step) => (
              <li key={step.title}>
                <h3 className={cn(siteHeading, "text-[1.3125rem] leading-7")}>
                  {step.title}
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-lg bg-[#151b18] p-5">
                  <pre className="min-w-0 flex-1 basis-72 font-mono text-[0.875rem] leading-6 break-words whitespace-pre-wrap text-[#e4e0d4] sm:text-[0.9375rem]">
                    <code translate="no">{keepWhole(step.code)}</code>
                  </pre>
                  <CopyButton
                    text={step.code}
                    label="Copy"
                    aria-label={step.label}
                    className="h-10 min-w-24 text-[0.9375rem]"
                  />
                </div>
              </li>
            ))}
            <li>
              <h3 className={cn(siteHeading, "text-[1.3125rem] leading-7")}>
                Tick what you need and copy the command
              </h3>
              <p className="mt-2 max-w-[34rem] text-[1.0625rem] leading-7">
                The theme, the fonts and any parts a component is built on come
                with it. The files land in your project, so you can edit them.
              </p>
            </li>
          </ol>
        </div>
        <InstallFinder
          items={registryEntries.map(
            ({ name, title, description, group, shadcn, ffxiv }) => ({
              name,
              title,
              description,
              group,
              shadcn,
              ffxiv,
            })
          )}
        />
      </div>
    </section>
  )
}

export { Install }
