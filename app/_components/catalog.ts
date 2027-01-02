import { registryEntries } from "@/app/_registry/entries"

/* Every item, with only what the site's lists show and search, so nothing else goes to the client. */
const catalog = registryEntries.map(
  ({ name, title, group, ffxiv, shadcn, description }) => ({
    name,
    title,
    group,
    ffxiv,
    shadcn,
    description,
  })
)

export { catalog }
