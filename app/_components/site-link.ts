/* Text links and focus rings on the site's own ground. */
const siteLink =
  "inline-flex min-h-10 items-center rounded-sm underline-offset-4 outline-none hover:underline hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-focus) focus-visible:outline-solid"

/* The game's menu and zone-title lettering. Cinzel's lowercase is drawn as small capitals. */
const siteHeading = "font-xiv-serif font-medium text-(--site-heading)"

/* One cut corner, like a window tab's angled end, marks the two stages. */
const stageShape =
  "[--cut:2.5rem] [clip-path:polygon(var(--cut)_0,100%_0,100%_100%,0_100%,0_var(--cut))] md:[--cut:4rem]"
const stage = `bg-(--site-stage) ${stageShape}`

export { siteHeading, siteLink, stage, stageShape }
