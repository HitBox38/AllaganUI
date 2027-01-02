/* What a project needs once, before its first install. */
const INIT_COMMAND = "npx shadcn@latest init --base ui-sdk"

const REGISTRY = `"registries": {
  "@allagan": "https://allagan-ui.vercel.app/r/{name}.json"
}`

export { INIT_COMMAND, REGISTRY }
