/* A link set on the hidden page's own ground, which stays dark in every theme. */
const pageLink =
  "inline-flex min-h-10 items-center rounded-sm underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] focus-visible:outline-solid"

/* A raised panel at night: near-black green with a thin gold edge, see-through enough for a scene behind it. */
const nightPanel =
  "rounded-xl border border-(--site-line) bg-[#111815]/85 shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/60%)]"

export { nightPanel, pageLink }
