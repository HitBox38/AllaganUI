/*
 * What a command has to name to install some components. A theme that comes as a dependency only adds
 * the CSS variables an app lacks, so shadcn's own colors would stay; one that is named replaces them.
 */
function installNames(names: string[]) {
  return ["theme-allagan", ...names].map((name) => `@allagan/${name}`)
}

function installCommand(names: string[]) {
  return `npx shadcn@latest add ${installNames(names).join(" ")}`
}

export { installCommand, installNames }
